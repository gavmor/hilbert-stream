import { analyzeSentiment } from './sentiment';
import type { CommentItem } from './types';

interface AlgoliaHit {
  objectID: string;
  author: string | null;
  comment_text: string | null;
  created_at_i: number;
  story_title: string | null;
}

interface AlgoliaResponse {
  hits: AlgoliaHit[];
}

const seenIds = new Set<string>();
export const itemQueue: CommentItem[] = [];

const statusText = document.getElementById('status-text') as HTMLSpanElement;
const statusIndicator = document.getElementById('status-indicator') as HTMLDivElement;

export async function pollRSS(): Promise<void> {
  try {
    statusText.innerText = 'Polling HN Algolia...';

    // hn.algolia.com sends permissive CORS headers natively, so no proxy is needed.
    const response = await fetch('https://hn.algolia.com/api/v1/search_by_date?tags=comment&hitsPerPage=25');
    const data: AlgoliaResponse = await response.json();

    let newCount = 0;

    // Reverse to process chronologically (oldest of the batch first)
    data.hits
      .slice()
      .reverse()
      .forEach((hit) => {
        const id = hit.objectID;
        const { comment_text } = hit;
        const isRealComment = comment_text && comment_text !== '[delayed]' && comment_text !== '[dead]';
        if (!id || seenIds.has(id) || !isRealComment) return;

        seenIds.add(id);
        newCount++;

        const author = hit.author || 'User';
        const story = hit.story_title || 'Story';
        const recency = hit.created_at_i * 1000; // seconds -> ms

        // Strip HTML for sentiment and length
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = comment_text;
        const textContent = tempDiv.textContent || tempDiv.innerText || '';

        const length = textContent.trim().split(/\s+/).filter((w) => w.length > 0).length;
        const sentiment = analyzeSentiment(textContent);

        itemQueue.push({
          id,
          author,
          story,
          snippet: textContent.substring(0, 150) + (textContent.length > 150 ? '...' : ''),
          recency, // true creation time
          length,
          sentiment,
          // arrival gets populated when it leaves the queue
        });
      });

    statusText.innerText = newCount > 0 ? `Found ${newCount} new items` : 'Waiting for new items...';
  } catch (err) {
    console.error('Algolia Fetch Error:', err);
    statusText.innerText = 'Connection error, retrying...';
    statusIndicator.classList.replace('bg-emerald-500', 'bg-red-500');
  }

  // Poll every 15 seconds
  setTimeout(pollRSS, 15000);
}

export function markStreamHealthy(): void {
  statusIndicator.classList.replace('bg-red-500', 'bg-emerald-500');
}
