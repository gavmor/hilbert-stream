export type SortDimension = 'recency' | 'length' | 'sentiment';

export interface Coord {
  x: number;
  y: number;
}

export interface CommentItem {
  id: string;
  author: string;
  story: string;
  snippet: string;
  recency: number;
  length: number;
  sentiment: number;
  /** Timestamp set when the item leaves the queue and is drawn for the first time. */
  arrival?: number;
}
