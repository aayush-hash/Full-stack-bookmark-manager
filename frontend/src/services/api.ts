import { Bookmark, CreateBookmark } from '../types/types';

const API_BASE = 'http://localhost:3001/api';

export const bookmarkAPI = {
  // Get all bookmarks
  getBookmarks: async (tag?: string): Promise<Bookmark[]> => {
    const url = tag ? `${API_BASE}/bookmarks?tag=${tag}` : `${API_BASE}/bookmarks`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch bookmarks');
    return response.json();
  },

  // Create bookmark
  createBookmark: async (bookmark: CreateBookmark): Promise<Bookmark> => {
    const response = await fetch(`${API_BASE}/bookmarks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookmark),
    });
    if (!response.ok) throw new Error('Failed to create bookmark');
    return response.json();
  },

  // Update bookmark
  updateBookmark: async (id: number, bookmark: CreateBookmark): Promise<Bookmark> => {
    const response = await fetch(`${API_BASE}/bookmarks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookmark),
    });
    if (!response.ok) throw new Error('Failed to update bookmark');
    return response.json();
  },

  // Delete bookmark
  deleteBookmark: async (id: number): Promise<void> => {
    const response = await fetch(`${API_BASE}/bookmarks/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete bookmark');
  },

  // Get all tags
  getTags: async (): Promise<{id: number, name: string}[]> => {
    const response = await fetch(`${API_BASE}/bookmarks/tags/all`);
    if (!response.ok) throw new Error('Failed to fetch tags');
    return response.json();
  },
};