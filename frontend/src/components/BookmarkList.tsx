import { Bookmark } from '../types/types';

interface Props {
  bookmarks: Bookmark[];
  onEdit: (bookmark: Bookmark) => void;
  onDelete: (id: number) => void;
}

export const BookmarkList = ({ bookmarks, onEdit, onDelete }: Props) => {  // Added 'export' here
  if (bookmarks.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No bookmarks found. Add your first bookmark above!
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {bookmarks.map((bookmark) => (
        <div key={bookmark.id} className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg text-gray-800 truncate">
              {bookmark.title}
            </h3>
            <div className="flex gap-1">
              <button
                onClick={() => onEdit(bookmark)}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(bookmark.id)}
                className="text-red-600 hover:text-red-800 text-sm"
              >
                Delete
              </button>
            </div>
          </div>
          
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:text-blue-700 text-sm break-all block mb-2"
          >
            {bookmark.url}
          </a>
          
          {bookmark.description && (
            <p className="text-gray-600 text-sm mb-3">
              {bookmark.description}
            </p>
          )}
          
          <div className="flex flex-wrap gap-1">
            {bookmark.tags?.map((tag) => (
              <span
                key={tag}
                className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded"
              >
                {tag}
              </span>
            ))}
          </div>
          
          <div className="text-xs text-gray-400 mt-2">
            Added: {new Date(bookmark.created_at).toLocaleDateString()}
          </div>
        </div>
      ))}
    </div>
  );
};