import type { CommentItem, SortDimension } from './types';

export const state = {
  rawData: [] as CommentItem[],
  sortedData: [] as CommentItem[],
  currentSort: 'recency' as SortDimension,
  activeD: null as number | null,
  minVal: 0,
  maxVal: 0,
  cellW: 0,
  cellH: 0,
};
