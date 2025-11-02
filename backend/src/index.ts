// src/index.ts
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import bookmarksRouter from './routes/bookmarks';
import { testConnection } from './db/connection';

const app = new Hono();

// CORS middleware
app.use('*', cors());

// Logging
app.use('*', async (c, next) => {
  console.log(`${c.req.method} ${c.req.url}`);
  await next();
});

// Routes
app.route('/api/bookmarks', bookmarksRouter);

// Health check
app.get('/', (c) => {
  return c.json({ 
    message: 'Bookmark API is running!',
    timestamp: new Date().toISOString()
  });
});

// Test endpoint
app.get('/test', (c) => {
  return c.json({ status: 'OK', message: 'Server is working!' });
});

// Start server
console.log(' Starting Bookmark Manager API...');

// Test database connection
testConnection().then(connected => {
  if (connected) {
    console.log(' Database connected successfully!');
  } else {
    console.log(' Database connection failed');
  }
});

const port = 3001;

// Export the server properly for Bun
export default {
  port,
  fetch: app.fetch,
};

console.log(`Server running on http://localhost:${port}`);
console.log('Test in browser: http://localhost:3001/');