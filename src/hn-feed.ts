import { analyzeSentiment } from './sentiment';
import type { CommentItem } from './types';

const seenGuids = new Set<string>();
export const itemQueue: CommentItem[] = [];

const statusText = document.getElementById('status-text') as HTMLSpanElement;
const statusIndicator = document.getElementById('status-indicator') as HTMLDivElement;

export async function pollRSS(): Promise<void> {
  try {
    statusText.innerText = 'Polling hn/newcomments...';

    // Using AllOrigins CORS proxy as hnrss.org does not set permissive CORS headers.
    const rssUrl = `https://hnrss.org/newcomments?t=${Date.now()}`;
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(rssUrl)}`;

    const response = await fetch(proxyUrl);
    const data = await response.json();

    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(data.contents, 'text/xml');
    const items = xmlDoc.querySelectorAll('item');

    let newCount = 0;

    // Reverse to process chronologically (oldest of the batch first)
    Array.from(items)
      .reverse()
      .forEach((node) => {
        const guid = node.querySelector('guid')?.textContent;
        if (guid && !seenGuids.has(guid)) {
          seenGuids.add(guid);
          newCount++;

          const title = node.querySelector('title')?.textContent || '';
          const pubDateStr = node.querySelector('pubDate')?.textContent;
          const pubDate = new Date(pubDateStr || Date.now()).getTime();

          // Strip HTML for sentiment and length
          const htmlDesc = node.querySelector('description')?.textContent || '';
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = htmlDesc;
          const textContent = tempDiv.textContent || tempDiv.innerText || '';

          const length = textContent.trim().split(/\s+/).filter((w) => w.length > 0).length;
          const sentiment = analyzeSentiment(textContent);

          // Parse "Comment by [author] on [story]"
          let author = 'User';
          let story = 'Story';
          const match = title.match(/Comment by (.*?) on (.*)/);
          if (match) {
            author = match[1];
            story = match[2];
          } else {
            story = title; // fallback
          }

          itemQueue.push({
            id: guid,
            author,
            story,
            snippet: textContent.substring(0, 150) + (textContent.length > 150 ? '...' : ''),
            recency: pubDate, // true creation time
            length,
            sentiment,
            // arrival gets populated when it leaves the queue
          });
        }
      });

    statusText.innerText = newCount > 0 ? `Found ${newCount} new items` : 'Waiting for new items...';
  } catch (err) {
    console.error('RSS Fetch Error:', err);
    statusText.innerText = 'Connection error, retrying...';
    statusIndicator.classList.replace('bg-emerald-500', 'bg-red-500');
  }

  // Poll every 15 seconds
  setTimeout(pollRSS, 15000);
}

export function markStreamHealthy(): void {
  statusIndicator.classList.replace('bg-red-500', 'bg-emerald-500');
}
