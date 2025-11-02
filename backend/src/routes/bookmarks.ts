// src/routes/bookmarks.ts
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import sql from '../db/connection';
import type { Bookmark, CreateBookmarkRequest } from '../types/types';

const app = new Hono();

// Validation schemas
const createBookmarkSchema = z.object({
  url: z.string().url(),
  title: z.string().min(1).max(200),
  description: z.string().max(500).optional(),
  tags: z.array(z.string()).optional(),
});

const updateBookmarkSchema = createBookmarkSchema.partial();

// GET all bookmarks with optional tag filter
app.get('/', async (c) => {
  try {
    const tagFilter = c.req.query('tag');
    
    let bookmarks;
    if (tagFilter) {
      bookmarks = await sql`
        SELECT b.*, array_agg(t.name) as tags
        FROM bookmarks b
        LEFT JOIN bookmark_tags bt ON b.id = bt.bookmark_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        WHERE t.name = ${tagFilter}
        GROUP BY b.id
        ORDER BY b.created_at DESC
      `;
    } else {
      bookmarks = await sql`
        SELECT b.*, array_agg(t.name) as tags
        FROM bookmarks b
        LEFT JOIN bookmark_tags bt ON b.id = bt.bookmark_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        GROUP BY b.id
        ORDER BY b.created_at DESC
      `;
    }
    
    return c.json(bookmarks);
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    return c.json({ error: 'Failed to fetch bookmarks' }, 500);
  }
});

// GET bookmark by ID
app.get('/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  try {
    const [bookmark] = await sql`
      SELECT b.*, array_agg(t.name) as tags
      FROM bookmarks b
      LEFT JOIN bookmark_tags bt ON b.id = bt.bookmark_id
      LEFT JOIN tags t ON bt.tag_id = t.id
      WHERE b.id = ${id}
      GROUP BY b.id
    `;
    
    if (!bookmark) {
      return c.json({ error: 'Bookmark not found' }, 404);
    }
    
    return c.json(bookmark);
  } catch (error) {
    console.error('Error fetching bookmark:', error);
    return c.json({ error: 'Failed to fetch bookmark' }, 500);
  }
});

// POST create new bookmark
app.post('/', zValidator('json', createBookmarkSchema), async (c) => {
  const data = c.req.valid('json');
  
  try {
    // Start transaction
    const [bookmark] = await sql.begin(async (sql) => {
      // Insert bookmark
      const [newBookmark] = await sql`
        INSERT INTO bookmarks (url, title, description)
        VALUES (${data.url}, ${data.title}, ${data.description || null})
        RETURNING *
      `;
      
      // Handle tags
      if (data.tags && data.tags.length > 0) {
        for (const tagName of data.tags) {
          // Insert tag if it doesn't exist
          const [tag] = await sql`
            INSERT INTO tags (name) 
            VALUES (${tagName})
            ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
            RETURNING id
          `;
          
          // Link tag to bookmark
          await sql`
            INSERT INTO bookmark_tags (bookmark_id, tag_id)
            VALUES (${newBookmark.id}, ${tag.id})
          `;
        }
      }
      
      // Return bookmark with tags
      const [result] = await sql`
        SELECT b.*, array_agg(t.name) as tags
        FROM bookmarks b
        LEFT JOIN bookmark_tags bt ON b.id = bt.bookmark_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        WHERE b.id = ${newBookmark.id}
        GROUP BY b.id
      `;
      
      return [result];
    });
    
    return c.json(bookmark, 201);
  } catch (error) {
    console.error('Error creating bookmark:', error);
    return c.json({ error: 'Failed to create bookmark' }, 500);
  }
});

// PUT update bookmark
app.put('/:id', zValidator('json', updateBookmarkSchema), async (c) => {
  const id = parseInt(c.req.param('id'));
  const data = c.req.valid('json');
  
  try {
    const [bookmark] = await sql.begin(async (sql) => {
      // Update bookmark
      if (data.url || data.title || data.description) {
        await sql`
          UPDATE bookmarks 
          SET 
            url = COALESCE(${data.url}, url),
            title = COALESCE(${data.title}, title),
            description = COALESCE(${data.description}, description)
          WHERE id = ${id}
        `;
      }
      
      // Update tags if provided
      if (data.tags) {
        // Remove existing tags
        await sql`DELETE FROM bookmark_tags WHERE bookmark_id = ${id}`;
        
        // Add new tags
        for (const tagName of data.tags) {
          const [tag] = await sql`
            INSERT INTO tags (name) 
            VALUES (${tagName})
            ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
            RETURNING id
          `;
          
          await sql`
            INSERT INTO bookmark_tags (bookmark_id, tag_id)
            VALUES (${id}, ${tag.id})
          `;
        }
      }
      
      // Return updated bookmark
      const [result] = await sql`
        SELECT b.*, array_agg(t.name) as tags
        FROM bookmarks b
        LEFT JOIN bookmark_tags bt ON b.id = bt.bookmark_id
        LEFT JOIN tags t ON bt.tag_id = t.id
        WHERE b.id = ${id}
        GROUP BY b.id
      `;
      
      return [result];
    });
    
    if (!bookmark) {
      return c.json({ error: 'Bookmark not found' }, 404);
    }
    
    return c.json(bookmark);
  } catch (error) {
    console.error('Error updating bookmark:', error);
    return c.json({ error: 'Failed to update bookmark' }, 500);
  }
});

// DELETE bookmark
app.delete('/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  
  try {
    const result = await sql`DELETE FROM bookmarks WHERE id = ${id}`;
    
    if (result.count === 0) {
      return c.json({ error: 'Bookmark not found' }, 404);
    }
    
    return c.json({ message: 'Bookmark deleted successfully' });
  } catch (error) {
    console.error('Error deleting bookmark:', error);
    return c.json({ error: 'Failed to delete bookmark' }, 500);
  }
});

// GET all tags
app.get('/tags/all', async (c) => {
  try {
    const tags = await sql`SELECT * FROM tags ORDER BY name`;
    return c.json(tags);
  } catch (error) {
    console.error('Error fetching tags:', error);
    return c.json({ error: 'Failed to fetch tags' }, 500);
  }
});

export default app;