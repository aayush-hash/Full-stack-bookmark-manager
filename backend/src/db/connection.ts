// src/db/connection.ts
import postgres from 'postgres';

const sql = postgres({
  host: 'localhost',
  port: 55432,
  database: 'bookmark_db',
  username: 'postgres',
  password: 'password',
  connect_timeout: 10,
  onnotice: () => {}, // Suppress notice messages
});

// Test connection with better logging
export async function testConnection() {
  try {
    const startTime = Date.now();
    await sql`SELECT 1 as test`;
    const endTime = Date.now();
    
    console.log(` Database connected in ${endTime - startTime}ms`);
    console.log(`    Host: localhost:55432`);
    console.log(`    Database: bookmark_db`);
    return true;
  } catch (error: any) {
    console.log(` Database connection failed`);
    console.log(`    Attempted: localhost:55432/bookmark_db`);
    console.log(`    Error: ${error.message}`);
    return false;
  }
}

export default sql;