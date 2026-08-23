import { GRID_SIZE, xy2d } from './hilbert';
import { getSentimentEmoji } from './render';
import { state } from './state';

const detailCard = document.getElementById('detail-card') as HTMLDivElement;
const canvas = document.getElementById('hilbert-canvas') as HTMLCanvasElement;

const formatTime = (ts: number) => {
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
};

export function updateCardUI(): void {
  if (state.activeD === null || state.activeD >= state.sortedData.length) {
    detailCard.classList.remove('card-visible');
    detailCard.classList.add('card-hidden');
    return;
  }

  const item = state.sortedData[state.activeD];
  (document.getElementById('card-author') as HTMLSpanElement).innerText = item.author;
  (document.getElementById('card-story') as HTMLSpanElement).innerText = item.story;
  (document.getElementById('card-snippet') as HTMLParagraphElement).innerText = `"${item.snippet}"`;

  (document.getElementById('card-length') as HTMLDivElement).innerText = `${item.length}w`;
  (document.getElementById('card-recency') as HTMLDivElement).innerText = formatTime(item.recency);

  const sentimentStr = item.sentiment > 0 ? `+${item.sentiment.toFixed(2)}` : item.sentiment.toFixed(2);
  (document.getElementById('card-sentiment-val') as HTMLDivElement).innerText = sentimentStr;
  (document.getElementById('card-sentiment-emoji') as HTMLDivElement).innerText = getSentimentEmoji(item.sentiment);

  detailCard.classList.remove('card-hidden');
  detailCard.classList.add('card-visible');
}

export function handlePointerEvent(e: MouseEvent | TouchEvent): void {
  const rect = canvas.getBoundingClientRect();

  let clientX: number;
  let clientY: number;
  if ('touches' in e && e.touches.length > 0) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else {
    clientX = (e as MouseEvent).clientX;
    clientY = (e as MouseEvent).clientY;
  }

  const x = clientX - rect.left;
  const y = clientY - rect.top;

  const gridX = Math.floor(x / state.cellW);
  const gridY = Math.floor(y / state.cellH);

  if (gridX >= 0 && gridX < GRID_SIZE && gridY >= 0 && gridY < GRID_SIZE) {
    const d = xy2d(GRID_SIZE, gridX, gridY);
    if (d < state.sortedData.length && d !== state.activeD) {
      state.activeD = d;
      updateCardUI();
    } else if (d >= state.sortedData.length && state.activeD !== null) {
      state.activeD = null;
      updateCardUI();
    }
  } else if (state.activeD !== null) {
    state.activeD = null;
    updateCardUI();
  }
}
