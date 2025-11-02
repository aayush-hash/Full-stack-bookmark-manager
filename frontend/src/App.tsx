import { useState, useEffect } from 'react';
import { Layout } from './components/Layout/Layout';
import { BookmarkForm } from './components/BookmarkForm';
import { BookmarkList } from './components/BookmarkList';
import { TagFilter } from './components/TagFilter';
import { bookmarkAPI } from './services/api';
import { Bookmark, CreateBookmark } from './types/types';

function App() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
  const [loading, setLoading] = useState(true);

  // Load bookmarks and tags
  useEffect(() => {
    loadBookmarks();
    loadTags();
  }, [selectedTag]);

  const loadBookmarks = async () => {
    try {
      setLoading(true);
      const data = await bookmarkAPI.getBookmarks(selectedTag || undefined);
      setBookmarks(data);
    } catch (error) {
      console.error('Error loading bookmarks:', error);
      alert('Failed to load bookmarks');
    } finally {
      setLoading(false);
    }
  };

  const loadTags = async () => {
    try {
      const data = await bookmarkAPI.getTags();
      setTags(data.map(tag => tag.name));
    } catch (error) {
      console.error('Error loading tags:', error);
    }
  };

  const handleCreateBookmark = async (bookmarkData: CreateBookmark) => {
    try {
      if (editingBookmark) {
        await bookmarkAPI.updateBookmark(editingBookmark.id, bookmarkData);
        setEditingBookmark(null);
      } else {
        await bookmarkAPI.createBookmark(bookmarkData);
      }
      await loadBookmarks();
      await loadTags();
    } catch (error) {
      console.error('Error saving bookmark:', error);
      alert('Failed to save bookmark');
    }
  };

  const handleEditBookmark = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
  };

  const handleDeleteBookmark = async (id: number) => {
    if (confirm('Are you sure you want to delete this bookmark?')) {
      try {
        await bookmarkAPI.deleteBookmark(id);
        await loadBookmarks();
        await loadTags();
      } catch (error) {
        console.error('Error deleting bookmark:', error);
        alert('Failed to delete bookmark');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingBookmark(null);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <BookmarkForm
          onSubmit={handleCreateBookmark}
          editingBookmark={editingBookmark}
          onCancel={handleCancelEdit}
        />

        <TagFilter
          tags={tags}
          selectedTag={selectedTag}
          onTagSelect={setSelectedTag}
        />

        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading bookmarks...</p>
          </div>
        ) : (
          <BookmarkList
            bookmarks={bookmarks}
            onEdit={handleEditBookmark}
            onDelete={handleDeleteBookmark}
          />
        )}
      </div>
    </Layout>
  );
}

export default App;