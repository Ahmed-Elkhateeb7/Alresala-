export interface StoryItem {
  id: string;
  title: string;
  category: string;
  icon: string;
  url: string;
  description?: string;
  isFavorite?: boolean;
  addedAt?: string;
}

export type ContentType = 'video' | 'playlist' | 'invalid';

export interface ParsedYouTube {
  type: ContentType;
  id: string;
  embedUrl: string;
  thumbnailUrl: string;
  rawUrl: string;
}
