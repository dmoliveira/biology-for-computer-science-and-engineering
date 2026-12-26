// Native keys survive Back/Forward without a write on every route change.
// Older browsers may limit history writes. Rendering must still proceed.
let serial = 0;
export function visitKey() {
  const key = window.navigation?.currentEntry?.key;
  if (key) return key;
  const saved = history.state?.lifeStackVisit;
  if (Number.isSafeInteger(saved) && saved > 0) {
    serial = Math.max(serial, saved);
    return saved;
  }
  const value = ++serial;
  try {
    history.replaceState({ ...history.state, lifeStackVisit: value }, "");
  } catch (error) {
    if (error.name !== "SecurityError") throw error;
  }
  return value;
}

// Coalesce bursts of keyboard or pointer input across all interactive views.
// Do not change the address after the user has left the originating screen.
// Allow short bursts immediately. After that, refill one write every
// 180 ms, leaving headroom for other history calls in the same document.
const burst = 28,
  interval = 180;
let pending,
  available = burst,
  last = 0;
export function setFragment(host, target) {
  clearTimeout(pending);
  const prior = location.hash;
  if (prior === target) return;
  const write = () => {
    if (!host.isConnected || location.hash !== prior) return;
    const now = performance.now();
    available = Math.min(burst, available + (now - last) / interval);
    last = now;
    if (available < 1) {
      pending = setTimeout(write, Math.ceil((1 - available) * interval));
      return;
    }
    try {
      history.replaceState(history.state, "", target);
      available -= 1;
    } catch (error) {
      if (error.name !== "SecurityError") throw error;
    }
  };
  write();
}
