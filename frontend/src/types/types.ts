export interface Bookmark {
      id: number;
      url: string;
      title: string;
      description?: string;
      created_at: string;
      tags?: string[];
    }
    
    export interface CreateBookmark {
      url: string;
      title: string;
      description?: string;
      tags?: string[];
    }