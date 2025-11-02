interface Props {
      tags: string[];
      selectedTag: string | null;
      onTagSelect: (tag: string | null) => void;
    }
    
    export const TagFilter = ({ tags, selectedTag, onTagSelect }: Props) => {
      return (
        <div className="mb-6">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-gray-700">Filter by tag:</span>
            
            <button
              onClick={() => onTagSelect(null)}
              className={`px-3 py-1 text-sm rounded-full ${
                selectedTag === null
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              All
            </button>
            
            {tags.map(tag => (
              <button
                key={tag}
                onClick={() => onTagSelect(tag)}
                className={`px-3 py-1 text-sm rounded-full ${
                  selectedTag === tag
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      );
    };