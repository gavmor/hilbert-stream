import { markStreamHealthy, itemQueue } from './hn-feed';
import { NUM_ITEMS } from './hilbert';
import { updateDataSort } from './render';
import { state } from './state';
import { updateCardUI } from './ui';

export function consumeQueue(): void {
  const nextItem = itemQueue.shift();
  if (nextItem) {
    nextItem.arrival = Date.now(); // Mark when it actually hits the screen

    if (state.rawData.length >= NUM_ITEMS) {
      state.rawData.shift();
    }
    state.rawData.push(nextItem);
    updateDataSort();

    if (state.activeD !== null) updateCardUI();
    markStreamHealthy();
  }

  // Stochastic pop from queue (between 100ms and 600ms) to make batch updates feel streaming
  const randomDelay = Math.random() * 500 + 100;
  setTimeout(consumeQueue, randomDelay);
}
