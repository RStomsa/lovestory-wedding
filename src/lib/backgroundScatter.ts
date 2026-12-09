export interface ScatterMotifPlacement {
  id: string;
  x: number; // px from left
  y: number; // px from top
  size: number; // px width/height box
  rotate: number; // deg 0..359
  flipX: 1 | -1;
  flipY: 1 | -1;
  opacityFactor: number; // 0.75..1.0
}

/**
 * Deterministic Mulberry32 PRNG so scatter backgrounds render identically
 * across SSR, Studio canvas, Preview Modal, and Public Viewer without Math.random.
 */
function createSeededRng(seed: number): () => number {
  let state = (Math.floor(seed) || 1) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates an organic staggered floral/leaf scatter layout across the canvas
 * with varied rotation angles, independent horizontal/vertical flips, size variance,
 * and a hard 72-node cap for lightweight DOM and GPU memory usage.
 */
export function generateScatterMotifs(params: {
  canvasWidth: number;
  canvasHeight: number;
  seed?: number;
  scale?: number; // 50..180, default 100
}): ScatterMotifPlacement[] {
  const width = Math.max(240, Math.round(params.canvasWidth || 420));
  const height = Math.max(320, Math.round(params.canvasHeight || 2400));
  const clampedScale = Math.max(50, Math.min(180, params.scale ?? 100));
  const seed = params.seed ?? 1;
  const rng = createSeededRng(seed * 7919 + 17);

  const baseSize = Math.round(135 * (clampedScale / 100));
  const cellX = Math.max(96, baseSize * 1.35);
  let cellY = Math.max(104, baseSize * 1.45);

  const cols = Math.max(2, Math.round(width / cellX) + 1);
  let rows = Math.max(3, Math.ceil(height / cellY) + 1);

  const MAX_NODES = 72;
  if (cols * rows > MAX_NODES) {
    rows = Math.max(2, Math.floor(MAX_NODES / cols));
    cellY = height / Math.max(1, rows - 1);
  }

  const placements: ScatterMotifPlacement[] = [];
  const stepX = width / Math.max(1, cols - 1);

  for (let row = 0; row < rows; row++) {
    const isOddRow = row % 2 === 1;
    const rowShiftX = isOddRow ? stepX * 0.45 : 0;

    for (let col = 0; col < cols; col++) {
      if (placements.length >= MAX_NODES) break;

      const jitterX = (rng() - 0.5) * 0.64 * stepX;
      const jitterY = (rng() - 0.5) * 0.64 * cellY;
      const x = Math.round(col * stepX + rowShiftX - stepX * 0.15 + jitterX);
      const y = Math.round(row * cellY + cellY * 0.28 + jitterY);

      const sizeRatio = 0.72 + rng() * 0.53; // 0.72 .. 1.25
      const size = Math.max(42, Math.round(baseSize * sizeRatio));
      const rotate = Math.floor(rng() * 360);
      const flipX: 1 | -1 = rng() < 0.5 ? -1 : 1;
      const flipY: 1 | -1 = rng() < 0.35 ? -1 : 1;
      const opacityFactor = Number((0.75 + rng() * 0.25).toFixed(2));

      placements.push({
        id: `scatter-${seed}-${row}-${col}`,
        x,
        y,
        size,
        rotate,
        flipX,
        flipY,
        opacityFactor,
      });
    }
  }

  return placements;
}
