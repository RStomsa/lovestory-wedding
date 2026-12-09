import { describe, expect, it } from 'bun:test';
import { generateScatterMotifs } from '../src/lib/backgroundScatter';

describe('generateScatterMotifs', () => {
  it('produces deterministic placements for the same seed', () => {
    const first = generateScatterMotifs({
      canvasWidth: 420,
      canvasHeight: 1600,
      seed: 7,
      scale: 100,
    });
    const second = generateScatterMotifs({
      canvasWidth: 420,
      canvasHeight: 1600,
      seed: 7,
      scale: 100,
    });

    expect(first).toEqual(second);
    expect(first.length).toBeGreaterThan(0);
  });

  it('produces different layouts when seed changes', () => {
    const seedOne = generateScatterMotifs({
      canvasWidth: 420,
      canvasHeight: 1600,
      seed: 1,
      scale: 100,
    });
    const seedTwo = generateScatterMotifs({
      canvasWidth: 420,
      canvasHeight: 1600,
      seed: 2,
      scale: 100,
    });

    expect(seedOne).not.toEqual(seedTwo);
  });

  it('varies rotation angles and both flipX orientations instead of rigid alignment', () => {
    const items = generateScatterMotifs({
      canvasWidth: 420,
      canvasHeight: 2400,
      seed: 3,
      scale: 100,
    });

    const uniqueRotations = new Set(items.map((i) => i.rotate));
    const hasFlipLeft = items.some((i) => i.flipX === -1);
    const hasFlipNormal = items.some((i) => i.flipX === 1);

    expect(uniqueRotations.size).toBeGreaterThan(5);
    expect(hasFlipLeft).toBe(true);
    expect(hasFlipNormal).toBe(true);
  });

  it('caps total DOM motifs at 72 even on very tall canvases', () => {
    const tallCanvasItems = generateScatterMotifs({
      canvasWidth: 420,
      canvasHeight: 6000,
      seed: 1,
      scale: 80,
    });

    expect(tallCanvasItems.length).toBeLessThanOrEqual(72);
    expect(tallCanvasItems.length).toBeGreaterThan(10);
  });

  it('scales motif dimensions cleanly with scale parameter', () => {
    const small = generateScatterMotifs({
      canvasWidth: 420,
      canvasHeight: 1200,
      seed: 5,
      scale: 60,
    });
    const large = generateScatterMotifs({
      canvasWidth: 420,
      canvasHeight: 1200,
      seed: 5,
      scale: 150,
    });

    const avgSmall = small.reduce((acc, item) => acc + item.size, 0) / small.length;
    const avgLarge = large.reduce((acc, item) => acc + item.size, 0) / large.length;

    expect(avgLarge).toBeGreaterThan(avgSmall);
  });
});
