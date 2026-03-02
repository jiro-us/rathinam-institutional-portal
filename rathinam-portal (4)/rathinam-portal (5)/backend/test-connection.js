import dotenv from 'dotenv';
import pkg from 'pg';

dotenv.config();
const { Client } = pkg;

const client = new Client({
  connectionString: process.env.DATABASE_URL,
});

async function testConnection() {
  console.log("🟡 Testing backend database connection...");
  try {
    await client.connect();
    console.log("✅ Backend connected to PostgreSQL successfully!");
    
    // Test a simple query
    const result = await client.query('SELECT NOW()');
    console.log("✅ Database query successful:", result.rows[0].now);
    
  } catch (err) {
    console.error("❌ Backend connection failed:", err.message);
  } finally {
    await client.end();
    console.log("🔒 Connection closed.");
  }
}

testConnection();