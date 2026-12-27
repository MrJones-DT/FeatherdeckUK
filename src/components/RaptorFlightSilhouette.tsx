import React, { useEffect, useState } from 'react';
import {
  getRaptorSpeciesSheetSrc,
  type RaptorSpecies,
} from '../data/raptorSpecies';

const SILHOUETTE_CACHE = new Map<string, string>();

const SKY_OUT_R = 228;
const SKY_OUT_G = 236;
const SKY_OUT_B = 240;

const BIRD_OUT_R = 17;
const BIRD_OUT_G = 23;
const BIRD_OUT_B = 26;

/**
 * Generates a crisp black-on-overcast-sky flight silhouette for an individual
 * species by running an edge-seeded flood fill across its flight sprite cell.
 */
function buildSilhouetteDataUrl(
  img: HTMLImageElement,
  col: number,
  row: number,
): string {
  const cols = 4;
  const rows = 2;
  const rawCellW = img.naturalWidth / cols;
  const rawCellH = img.naturalHeight / rows;
  // Crop inset ~4% per side to strip white dividing borders completely
  const insetX = Math.round(rawCellW * 0.042);
  const insetY = Math.round(rawCellH * 0.042);
  const sx = col * rawCellW + insetX;
  const sy = row * rawCellH + insetY;
  const sw = rawCellW - insetX * 2;
  const sh = rawCellH - insetY * 2;

  const outW = 300;
  const outH = Math.round((outW * sh) / sw);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH);
  const imageData = ctx.getImageData(0, 0, outW, outH);
  const data = imageData.data;

  // Estimate sky color from top/bottom corner patches (always clean overcast sky)
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let samples = 0;
  const sampleCoords = [
    [6, 6],
    [outW - 7, 6],
    [6, outH - 7],
    [outW - 7, outH - 7],
    [Math.floor(outW * 0.5), 6],
    [Math.floor(outW * 0.5), outH - 7],
  ];
  for (const [x, y] of sampleCoords) {
    const idx = (y * outW + x) * 4;
    sumR += data[idx];
    sumG += data[idx + 1];
    sumB += data[idx + 2];
    samples += 1;
  }
  const skyR = sumR / samples;
  const skyG = sumG / samples;
  const skyB = sumB / samples;
  const skyLuma = 0.299 * skyR + 0.587 * skyG + 0.114 * skyB;

  const total = outW * outH;
  const isSky = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isSkyCandidate = (pIdx: number): boolean => {
    const o = pIdx * 4;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    const dr = r - skyR;
    const dg = g - skyG;
    const db = b - skyB;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    // Warm cream/buff feathers (Barn Owl, Kestrel, Red Kite) are not cool overcast sky
    const warmth = r - b;
    return dist < 38 && luma >= skyLuma - 34 && warmth <= 11;
  };

  const trySeed = (x: number, y: number) => {
    const pIdx = y * outW + x;
    if (isSky[pIdx]) return;
    if (isSkyCandidate(pIdx)) {
      isSky[pIdx] = 1;
      queue[tail++] = pIdx;
    }
  };

  // Seed along all 4 outer edges
  for (let x = 0; x < outW; x += 1) {
    trySeed(x, 0);
    trySeed(x, outH - 1);
  }
  for (let y = 1; y < outH - 1; y += 1) {
    trySeed(0, y);
    trySeed(outW - 1, y);
  }

  // Iterative 4-connected BFS flood fill through sky pixels
  while (head < tail) {
    const p = queue[head++];
    const x = p % outW;
    const y = (p - x) / outW;

    if (x > 0) {
      const n = p - 1;
      if (!isSky[n] && isSkyCandidate(n)) {
        isSky[n] = 1;
        queue[tail++] = n;
      }
    }
    if (x + 1 < outW) {
      const n = p + 1;
      if (!isSky[n] && isSkyCandidate(n)) {
        isSky[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = p - outW;
      if (!isSky[n] && isSkyCandidate(n)) {
        isSky[n] = 1;
        queue[tail++] = n;
      }
    }
    if (y + 1 < outH) {
      const n = p + outW;
      if (!isSky[n] && isSkyCandidate(n)) {
        isSky[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  // Paint crisp silhouette with subtle 1-pixel edge smoothing
  for (let y = 0; y < outH; y += 1) {
    for (let x = 0; x < outW; x += 1) {
      const p = y * outW + x;
      const o = p * 4;
      if (isSky[p]) {
        // Gentle radial vignette feel for overcast sky
        data[o] = SKY_OUT_R;
        data[o + 1] = SKY_OUT_G;
        data[o + 2] = SKY_OUT_B;
        data[o + 3] = 255;
      } else {
        // Smooth outer edge feather touching sky
        let skyNeighbors = 0;
        if (x > 0 && isSky[p - 1]) skyNeighbors += 1;
        if (x + 1 < outW && isSky[p + 1]) skyNeighbors += 1;
        if (y > 0 && isSky[p - outW]) skyNeighbors += 1;
        if (y + 1 < outH && isSky[p + outW]) skyNeighbors += 1;

        if (skyNeighbors > 0) {
          const blend = 0.72;
          data[o] = Math.round(BIRD_OUT_R * blend + SKY_OUT_R * (1 - blend));
          data[o + 1] = Math.round(BIRD_OUT_G * blend + SKY_OUT_G * (1 - blend));
          data[o + 2] = Math.round(BIRD_OUT_B * blend + SKY_OUT_B * (1 - blend));
          data[o + 3] = 255;
        } else {
          data[o] = BIRD_OUT_R;
          data[o + 1] = BIRD_OUT_G;
          data[o + 2] = BIRD_OUT_B;
          data[o + 3] = 255;
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

interface RaptorFlightSilhouetteProps {
  species: RaptorSpecies;
  className?: string;
}

export const RaptorFlightSilhouette: React.FC<RaptorFlightSilhouetteProps> = ({
  species,
  className = '',
}) => {
  const [dataUrl, setDataUrl] = useState<string | null>(
    () => SILHOUETTE_CACHE.get(species.id) ?? null,
  );

  useEffect(() => {
    const cached = SILHOUETTE_CACHE.get(species.id);
    if (cached) {
      setDataUrl(cached);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const url = buildSilhouetteDataUrl(img, species.col, species.row);
        if (url) {
          SILHOUETTE_CACHE.set(species.id, url);
          setDataUrl(url);
        }
      } catch {
        // Fallback handled silently
      }
    };
    img.src = getRaptorSpeciesSheetSrc(species, 'flight');

    return () => {
      cancelled = true;
    };
  }, [species]);

  if (!dataUrl) {
    return (
      <div
        className={`flex aspect-[8/9] w-full items-center justify-center rounded-md bg-[#e4ecf0] ${className}`}
        aria-label="Flight silhouette loading"
      />
    );
  }

  return (
    <img
      src={dataUrl}
      alt="Raptor flight silhouette"
      className={`aspect-[8/9] w-full rounded-md object-cover ${className}`}
      draggable={false}
    />
  );
};
