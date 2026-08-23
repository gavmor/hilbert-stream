import './style.css';
import { pollRSS } from './hn-feed';
import { consumeQueue } from './queue-consumer';
import { animationLoop, container, dimSelect, resizeCanvas, updateDataSort } from './render';
import { handlePointerEvent, updateCardUI } from './ui';
import { state } from './state';

window.addEventListener('resize', resizeCanvas);
dimSelect.addEventListener('change', updateDataSort);

container.addEventListener('mousemove', handlePointerEvent);
container.addEventListener(
  'touchmove',
  (e) => {
    e.preventDefault();
    handlePointerEvent(e);
  },
  { passive: false },
);

container.addEventListener('touchstart', handlePointerEvent, { passive: true });

container.addEventListener('mouseleave', () => {
  state.activeD = null;
  updateCardUI();
});

// Initialize App
resizeCanvas();
requestAnimationFrame(animationLoop);

// Start Pipeline
pollRSS(); // Kick off network fetch
setTimeout(consumeQueue, 1000); // Start processing queue
