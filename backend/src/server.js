import dotenv from 'dotenv';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

dotenv.config();

const PORT = Number.parseInt(process.env.PORT, 10) || 5000;

const startServer = async () => {
  try {
    const dbStatus = await connectDB();
    const app = createApp();

    app.listen(PORT, () => {
      console.log(`[Server] JobTrack API running on http://localhost:${PORT} (DB mode: ${dbStatus.mode})`);
    });
  } catch (error) {
    console.error(`[Startup Error] Failed to start JobTrack backend: ${error.message}`);
    process.exit(1);
  }
};

startServer();
