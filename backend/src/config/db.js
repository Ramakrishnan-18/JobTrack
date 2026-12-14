import mongoose from 'mongoose';

let dbState = {
  mode: 'uninitialized', // 'atlas' | 'dev_memory' | 'disconnected'
  connected: false,
  host: null,
  database: null,
  error: null,
};

/**
 * Connects to MongoDB Atlas via process.env.MONGO_URI.
 * If MONGO_URI is not configured and DEV_FALLBACK=true, starts in explicit development memory mode.
 */
export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI?.trim();
  const allowDevFallback = process.env.DEV_FALLBACK === 'true';

  if (
    !mongoUri ||
    mongoUri.includes('<username>') ||
    mongoUri.includes('<password>') ||
    mongoUri.includes('<db_password>')
  ) {
    if (allowDevFallback) {
      dbState = {
        mode: 'dev_memory',
        connected: false,
        host: 'in-memory',
        database: 'jobtrack-dev-memory',
        error: 'MONGO_URI is not configured. Running in separated development memory mode (non-persistent).',
      };
      console.warn('[DB] MONGO_URI not configured. Running in DEV_FALLBACK memory mode (data is not persisted).');
      return dbState;
    }

    const message =
      'MONGO_URI is missing or still uses placeholder credentials. Configure backend/.env with your MongoDB Atlas URI or set DEV_FALLBACK=true for temporary non-persistent testing.';
    dbState = {
      mode: 'disconnected',
      connected: false,
      host: null,
      database: null,
      error: message,
    };
    throw new Error(message);
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });

    dbState = {
      mode: 'atlas',
      connected: true,
      host: conn.connection.host,
      database: conn.connection.name,
      error: null,
    };

    console.log(`[DB] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
    return dbState;
  } catch (error) {
    if (allowDevFallback) {
      dbState = {
        mode: 'dev_memory',
        connected: false,
        host: 'in-memory',
        database: 'jobtrack-dev-memory',
        error: `MongoDB connection failed (${error.message}). Running in separated development memory mode.`,
      };
      console.warn(`[DB] Connection failed (${error.message}). Falling back to DEV_FALLBACK memory mode.`);
      return dbState;
    }

    dbState = {
      mode: 'disconnected',
      connected: false,
      host: null,
      database: null,
      error: error.message,
    };
    throw error;
  }
};

export const getDatabaseStatus = () => {
  const readyState = mongoose.connection.readyState;
  const isMongooseConnected = readyState === 1;

  return {
    mode: isMongooseConnected ? 'atlas' : dbState.mode,
    connected: isMongooseConnected,
    readyState,
    host: isMongooseConnected ? mongoose.connection.host : dbState.host,
    database: isMongooseConnected ? mongoose.connection.name : dbState.database,
    warning: dbState.mode === 'dev_memory' ? dbState.error : null,
  };
};
