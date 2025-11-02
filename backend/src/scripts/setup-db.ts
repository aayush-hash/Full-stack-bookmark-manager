// src/scripts/setup-db.ts
import sql, { testConnection } from '../db/connection';

async function waitForDatabase(retries = 15, delay = 2000) {
  console.log('🔄 Waiting for database on port 55432...');
  
  for (let i = 1; i <= retries; i++) {
    console.log(`🔌 Connection attempt ${i}/${retries}...`);
    
    const connected = await testConnection();
    if (connected) {
      console.log('✅ Database is ready!');
      return true;
    }
    
    if (i < retries) {
      console.log(`⏳ Waiting ${delay/1000} seconds...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  console.log('❌ Could not connect to database after multiple attempts');
  console.log('💡 Check if Docker is running and port 55432 is available');
  return false;
}

async function setupDatabase() {
  console.log('🔧 Setting up database on port 55432...');
  
  const connected = await waitForDatabase();
  if (!connected) {
    process.exit(1);
  }

  try {
    console.log('📊 Creating tables...');
    
    // Create bookmarks table
    await sql`
      CREATE TABLE IF NOT EXISTS bookmarks (
        id SERIAL PRIMARY KEY,
        url VARCHAR(500) NOT NULL,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `;
    console.log('✅ bookmarks table created');
    
    // Create tags table
    await sql`
      CREATE TABLE IF NOT EXISTS tags (
        id SERIAL PRIMARY KEY,
        name VARCHAR(50) UNIQUE NOT NULL
      )
    `;
    console.log('✅ tags table created');
    
    // Create bookmark_tags junction table
    await sql`
      CREATE TABLE IF NOT EXISTS bookmark_tags (
        bookmark_id INTEGER REFERENCES bookmarks(id) ON DELETE CASCADE,
        tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
        PRIMARY KEY (bookmark_id, tag_id)
      )
    `;
    console.log('✅ bookmark_tags table created');
    
    // Add sample data
    console.log('📝 Adding sample data...');
    
    const [sampleBookmark] = await sql`
      INSERT INTO bookmarks (url, title, description)
      VALUES ('https://example.com', 'Example Website', 'A great example site')
      RETURNING id
    `;
    
    await sql`
      INSERT INTO tags (name) VALUES 
      ('web'), ('example'), ('demo'), ('programming'), ('tutorial')
      ON CONFLICT (name) DO NOTHING
    `;
    
    await sql`
      INSERT INTO bookmark_tags (bookmark_id, tag_id)
      SELECT ${sampleBookmark.id}, id FROM tags WHERE name IN ('web', 'example')
    `;
    
    console.log('🎉 Database setup complete!');
    console.log('\n📋 Next steps:');
    console.log('   bun run dev    - Start the server');
    console.log('   http://localhost:3001 - Test the API');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error);
  } finally {
    await sql.end();
  }
}

setupDatabase();