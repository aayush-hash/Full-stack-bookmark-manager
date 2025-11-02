// src/types/types.ts
export interface Bookmark {
      id: number;
      url: string;
      title: string;
      description?: string;
      created_at: Date;
      tags?: string[];
    }
    
    export interface CreateBookmarkRequest {
      url: string;
      title: string;
      description?: string;
      tags?: string[];
    }