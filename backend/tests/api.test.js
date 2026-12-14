import { before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import http from 'node:http';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { clearDevMemoryStore } from '../src/services/applicationService.js';
import { clearDevUserStore } from '../src/services/authService.js';
import { Application } from '../src/models/Application.js';
import { User } from '../src/models/User.js';

let app;

const requestJson = (path, { method = 'GET', body = null, token = '', headers = {} } = {}) =>
  new Promise((resolve, reject) => {
    const rawBody =
      body !== null && body !== undefined
        ? typeof body === 'string'
          ? body
          : JSON.stringify(body)
        : '';

    const mockSocket = new PassThrough();
    const req = new http.IncomingMessage(mockSocket);
    req.method = method;
    req.url = path;
    req.headers = {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(rawBody ? { 'content-length': String(Buffer.byteLength(rawBody)) } : {}),
      ...headers,
    };

    const chunks = [];
    const res = new http.ServerResponse(req);
    res.assignSocket(new PassThrough());
    res.write = (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      return true;
    };
    res.end = (chunk) => {
      if (chunk) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      const headerSplit = raw.indexOf('\r\n\r\n');
      const jsonText = headerSplit !== -1 ? raw.slice(headerSplit + 4) : raw;
      try {
        resolve({
          status: res.statusCode,
          body: jsonText ? JSON.parse(jsonText) : null,
        });
      } catch (err) {
        reject(new Error(`Failed to parse JSON response (${res.statusCode}): ${raw} — ${err.message}`));
      }
    };

    app(req, res, (err) => {
      if (err) reject(err);
    });

    process.nextTick(() => {
      if (rawBody) {
        req.push(rawBody);
      }
      req.push(null);
    });
  });

const registerAndGetToken = async (
  name = 'Test Candidate',
  email = 'candidate@example.com',
  password = 'password123'
) => {
  const res = await requestJson('/api/auth/register', {
    method: 'POST',
    body: { name, email, password },
  });
  return res;
};

describe('JobTrack Auth, REST API & Validation Suite', () => {
  before(async () => {
    process.env.DEV_FALLBACK = 'true';
    process.env.NODE_ENV = 'test';
    delete process.env.MONGO_URI;

    await connectDB();
    app = createApp();
  });

  beforeEach(() => {
    clearDevMemoryStore();
    clearDevUserStore();
  });

  it('GET /api/health returns 200 and operational status without auth', async () => {
    const { status, body } = await requestJson('/api/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'ok');
    assert.equal(body.data.database.mode, 'dev_memory');
  });

  it('Auth endpoints handle register, duplicate email, login, wrong password, and /me', async () => {
    const invalidReg = await requestJson('/api/auth/register', {
      method: 'POST',
      body: { name: 'A', email: 'bad-email', password: '123' },
    });
    assert.equal(invalidReg.status, 400);
    assert.equal(invalidReg.body.success, false);

    const registered = await registerAndGetToken('Krishnan', 'krishnan@example.com', 'secret123');
    assert.equal(registered.status, 201);
    assert.ok(registered.body.data.token);
    assert.equal(registered.body.data.user.email, 'krishnan@example.com');
    assert.equal(registered.body.data.user.password, undefined);

    const duplicate = await registerAndGetToken('Krishnan', 'krishnan@example.com', 'secret123');
    assert.equal(duplicate.status, 409);

    const badLogin = await requestJson('/api/auth/login', {
      method: 'POST',
      body: { email: 'krishnan@example.com', password: 'wrongpassword' },
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await requestJson('/api/auth/login', {
      method: 'POST',
      body: { email: 'krishnan@example.com', password: 'secret123' },
    });
    assert.equal(goodLogin.status, 200);
    assert.ok(goodLogin.body.data.token);

    const me = await requestJson('/api/auth/me', {
      token: goodLogin.body.data.token,
    });
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.name, 'Krishnan');
  });

  it('Protected /api/applications routes reject missing or invalid tokens with 401', async () => {
    const noToken = await requestJson('/api/applications');
    assert.equal(noToken.status, 401);

    const badToken = await requestJson('/api/applications/stats', {
      token: 'invalid.jwt.token',
    });
    assert.equal(badToken.status, 401);
  });

  it('POST /api/applications creates a valid application and isolates records per user', async () => {
    const userA = await registerAndGetToken('User A', 'usera@example.com', 'password123');
    const userB = await registerAndGetToken('User B', 'userb@example.com', 'password123');
    const tokenA = userA.body.data.token;
    const tokenB = userB.body.data.token;

    const created = await requestJson('/api/applications', {
      method: 'POST',
      token: tokenA,
      body: {
        companyName: 'Frigga Cloud Labs',
        jobRole: 'Software Developer Intern',
        location: 'Remote',
        jobType: 'Internship',
        applicationDate: '2026-12-10',
        status: 'Applied',
        salary: '$1,500/mo',
        description: 'MERN stack engineering internship',
        applicationUrl: 'https://friggacloudlabs.example.com/careers',
        notes: 'Submitted portfolio and GitHub links',
      },
    });

    assert.equal(created.status, 201);
    assert.equal(created.body.data.companyName, 'Frigga Cloud Labs');

    const fetchedA = await requestJson(`/api/applications/${created.body.data._id}`, {
      token: tokenA,
    });
    assert.equal(fetchedA.status, 200);

    // User B cannot see or mutate User A's records
    const listB = await requestJson('/api/applications', { token: tokenB });
    assert.equal(listB.status, 200);
    assert.equal(listB.body.data.length, 0);

    const fetchedByB = await requestJson(`/api/applications/${created.body.data._id}`, {
      token: tokenB,
    });
    assert.equal(fetchedByB.status, 404);
  });

  it('POST /api/applications rejects invalid payloads (missing fields, bad URL, bad status)', async () => {
    const auth = await registerAndGetToken();
    const invalid = await requestJson('/api/applications', {
      method: 'POST',
      token: auth.body.data.token,
      body: {
        companyName: '',
        jobRole: 'A',
        applicationUrl: 'not-a-url',
        status: 'HiredForever',
      },
    });

    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.success, false);
    assert.ok(Array.isArray(invalid.body.errors));
    assert.ok(invalid.body.errors.length >= 4);
  });

  it('GET /api/applications supports search, status filter, jobType filter, sorting, and pagination', async () => {
    const auth = await registerAndGetToken();
    const token = auth.body.data.token;

    const samples = [
      {
        companyName: 'Alpha Cloud',
        jobRole: 'Backend Engineer',
        jobType: 'Full-time',
        status: 'Applied',
        applicationDate: '2026-12-01',
      },
      {
        companyName: 'Beta Systems',
        jobRole: 'Frontend Intern',
        jobType: 'Internship',
        status: 'Interview',
        applicationDate: '2026-12-05',
        interviewDate: '2026-12-20T10:30:00.000Z',
      },
      {
        companyName: 'Gamma Labs',
        jobRole: 'Full Stack Developer',
        jobType: 'Full-time',
        status: 'Selected',
        applicationDate: '2026-12-08',
      },
    ];

    for (const item of samples) {
      await requestJson('/api/applications', {
        method: 'POST',
        token,
        body: item,
      });
    }

    const bySearch = await requestJson('/api/applications?search=Beta', { token });
    assert.equal(bySearch.status, 200);
    assert.equal(bySearch.body.data.length, 1);
    assert.equal(bySearch.body.data[0].companyName, 'Beta Systems');

    const byRoleSearch = await requestJson('/api/applications?search=Full%20Stack', { token });
    assert.equal(byRoleSearch.body.data.length, 1);
    assert.equal(byRoleSearch.body.data[0].companyName, 'Gamma Labs');

    const byStatus = await requestJson('/api/applications?status=Interview', { token });
    assert.equal(byStatus.body.data.length, 1);

    const byJobType = await requestJson('/api/applications?jobType=Full-time&sort=oldest', { token });
    assert.equal(byJobType.body.data.length, 2);
    assert.equal(byJobType.body.data[0].companyName, 'Alpha Cloud');

    const paginated = await requestJson('/api/applications?page=1&limit=2', { token });
    assert.equal(paginated.body.data.length, 2);
    assert.equal(paginated.body.pagination.total, 3);
    assert.equal(paginated.body.pagination.totalPages, 2);
  });

  it('PUT and DELETE /api/applications/:id update, schedule interview, and delete records', async () => {
    const auth = await registerAndGetToken();
    const token = auth.body.data.token;

    const created = await requestJson('/api/applications', {
      method: 'POST',
      token,
      body: {
        companyName: 'Delta Tech',
        jobRole: 'Junior MERN Developer',
        status: 'Assessment',
      },
    });

    const id = created.body.data._id;
    const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();

    const updated = await requestJson(`/api/applications/${id}`, {
      method: 'PUT',
      token,
      body: {
        status: 'Interview',
        interviewDate: futureDate,
        interviewNotes: 'Technical round with engineering lead',
        interviewPrep: 'Review REST APIs, React hooks, MongoDB indexing',
      },
    });

    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.status, 'Interview');
    assert.equal(updated.body.data.interviewNotes, 'Technical round with engineering lead');

    const stats = await requestJson('/api/applications/stats', { token });
    assert.equal(stats.status, 200);
    assert.equal(stats.body.data.totalApplications, 1);
    assert.equal(stats.body.data.statusCounts.Interview, 1);
    assert.equal(stats.body.data.upcomingInterviews.length, 1);
    assert.equal(stats.body.data.rates.interviewConversionRate, 100);

    const removed = await requestJson(`/api/applications/${id}`, {
      method: 'DELETE',
      token,
    });
    assert.equal(removed.status, 200);

    const afterDelete = await requestJson(`/api/applications/${id}`, { token });
    assert.equal(afterDelete.status, 404);
  });

  it('Handles invalid ObjectId and unknown routes properly', async () => {
    const auth = await registerAndGetToken();
    const invalidId = await requestJson('/api/applications/not-a-valid-id', {
      token: auth.body.data.token,
    });
    assert.equal(invalidId.status, 400);
    assert.equal(invalidId.body.success, false);

    const unknownRoute = await requestJson('/api/nonexistent');
    assert.equal(unknownRoute.status, 404);
    assert.equal(unknownRoute.body.success, false);
  });

  it('Mongoose Application and User schemas enforce required fields and validation', () => {
    const invalidApp = new Application({
      user: new mongoose.Types.ObjectId(),
      companyName: '',
      jobRole: 'Engineer',
      applicationUrl: 'ftp://invalid-protocol.com',
    });
    const appError = invalidApp.validateSync();
    assert.ok(appError);
    assert.ok(appError.errors.companyName);
    assert.ok(appError.errors.applicationUrl);

    const invalidUser = new User({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    const userError = invalidUser.validateSync();
    assert.ok(userError);
    assert.ok(userError.errors.name);
    assert.ok(userError.errors.email);
    assert.ok(userError.errors.password);
  });
});
