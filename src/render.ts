import { GRID_SIZE, NUM_ITEMS, hilbertMapping } from './hilbert';
import { state } from './state';
import type { SortDimension } from './types';

const canvas = document.getElementById('hilbert-canvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const container = document.getElementById('canvas-container') as HTMLDivElement;
const dimSelect = document.getElementById('dim-select') as HTMLSelectElement;
const streamCounter = document.getElementById('stream-counter') as HTMLSpanElement;
const legendMin = document.getElementById('legend-min') as HTMLSpanElement;
const legendMax = document.getElementById('legend-max') as HTMLSpanElement;

const formatNumber = (num: number) => new Intl.NumberFormat('en-US').format(num);
const formatTime = (ts: number) => {
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
};

export function getSentimentEmoji(score: number): string {
  if (score <= -0.5) return '😡';
  if (score <= -0.1) return '🙁';
  if (score < 0.1) return '😐';
  if (score < 0.5) return '🙂';
  return '🤩';
}

function getBaseHue(value: number, min: number, max: number): number {
  if (min === max) return 120;
  const normalized = (value - min) / (max - min);
  return (1 - normalized) * 240;
}

export function updateDataSort(): void {
  if (state.rawData.length === 0) return;

  state.currentSort = dimSelect.value as SortDimension;
  state.sortedData = [...state.rawData].sort((a, b) => a[state.currentSort] - b[state.currentSort]);

  state.minVal = state.sortedData[0][state.currentSort];
  state.maxVal = state.sortedData[state.sortedData.length - 1][state.currentSort];

  let minStr: string;
  let maxStr: string;
  if (state.currentSort === 'recency') {
    minStr = formatTime(state.minVal);
    maxStr = formatTime(state.maxVal);
  } else if (state.currentSort === 'sentiment') {
    minStr = '-1.0 (Neg)';
    maxStr = '+1.0 (Pos)';
  } else {
    minStr = formatNumber(state.minVal) + ' words';
    maxStr = formatNumber(state.maxVal) + ' words';
  }
  legendMin.innerText = minStr;
  legendMax.innerText = maxStr;
  streamCounter.innerText = `${state.rawData.length} / ${NUM_ITEMS}`;
}

export function resizeCanvas(): void {
  const rect = container.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;

  state.cellW = rect.width / GRID_SIZE;
  state.cellH = rect.height / GRID_SIZE;
}

export function animationLoop(): void {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const currentLength = state.sortedData.length;
  if (currentLength > 0) {
    const now = Date.now();
    const FADE_DURATION = 3500;

    const points: { cx: number; cy: number }[] = [];

    for (let i = 0; i < currentLength; i++) {
      const data = state.sortedData[i];
      const coord = hilbertMapping[i];

      const rx = coord.x * state.cellW;
      const ry = coord.y * state.cellH;

      points.push({ cx: rx + state.cellW / 2, cy: ry + state.cellH / 2 });

      const hue = getBaseHue(data[state.currentSort], state.minVal, state.maxVal);
      // Fade is based on visual arrival, not API pubDate
      const age = now - (data.arrival ?? now);

      let lightness = 40;
      let saturation = 75;

      if (age < FADE_DURATION) {
        const progress = age / FADE_DURATION;
        const flashIntensity = Math.pow(1 - progress, 4);
        lightness = 40 + 55 * flashIntensity;
        saturation = 75 + 25 * flashIntensity;
      }

      ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      ctx.fillRect(Math.floor(rx), Math.floor(ry), Math.ceil(state.cellW) + 0.5, Math.ceil(state.cellH) + 0.5);
    }

    if (currentLength > 1) {
      ctx.beginPath();
      ctx.moveTo(points[0].cx, points[0].cy);
      for (let i = 1; i < currentLength; i++) {
        ctx.lineTo(points[i].cx, points[i].cy);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    if (state.activeD !== null && state.activeD >= 0 && state.activeD < currentLength) {
      const coord = hilbertMapping[state.activeD];
      const rx = coord.x * state.cellW;
      const ry = coord.y * state.cellH;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(rx, ry, state.cellW, state.cellH);

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.strokeRect(rx + 1, ry + 1, state.cellW - 2, state.cellH - 2);

      ctx.strokeStyle = 'rgba(0,0,0,0.8)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx + 3, ry + 3, state.cellW - 6, state.cellH - 6);
    }
  }

  requestAnimationFrame(animationLoop);
}

export { canvas, container, dimSelect };
