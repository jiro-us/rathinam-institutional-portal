import dotenv from 'dotenv';
import pkg from 'pg';
import express from 'express';

dotenv.config();
const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function verifyBackend() {
  console.log("🔍 Verifying backend connection...");
  
  try {
    // Test database connection
    const dbResult = await pool.query('SELECT NOW() as current_time');
    console.log("✅ Database connected:", dbResult.rows[0].current_time);
    
    // Test if tables exist
    const tablesResult = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log("📋 Tables found:", tablesResult.rows.length);
    
    // Test Express server setup
    const app = express();
    const server = app.listen(3001, () => {
      console.log("✅ Express server can start on port 3001");
      server.close();
    });
    
    console.log("🎉 Backend verification complete!");
    
  } catch (error) {
    console.error("❌ Backend verification failed:", error.message);
  } finally {
    await pool.end();
  }
}

verifyBackend();