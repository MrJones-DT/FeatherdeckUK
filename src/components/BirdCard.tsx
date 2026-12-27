import React from 'react';
import {
  BIRD_BY_ID,
  SHEET_BY_CATEGORY,
  type BirdSpecies,
  type CardCategory,
} from '../data/corvids';
import { getSpritePosition } from '../game/rules';

interface BirdSpriteThumbProps {
  bird: BirdSpecies;
  category?: CardCategory;
  className?: string;
}

export const BirdSpriteThumb: React.FC<BirdSpriteThumbProps> = ({
  bird,
  category = 'body',
  className = 'h-12 w-12',
}) => {
  const sheet = SHEET_BY_CATEGORY[category];
  return (
    <span
      className={`sprite-frame inline-block shrink-0 rounded-md border border-[#b59f75]/70 ${className}`}
      role="img"
      aria-label={`${bird.name} ${sheet.label.toLowerCase()}`}
    >
      <span
        className="sprite-cell"
        style={{
          backgroundImage: `url(${sheet.src})`,
          backgroundPosition: getSpritePosition(bird.col, bird.row),
        }}
      />
    </span>
  );
};

interface BirdCardProps {
  birdId: string;
  category: CardCategory;
  size: 'lg' | 'md' | 'sm';
  tilt?: -3 | 0 | 3;
  showBirdName?: boolean;
  showCategoryLabel?: boolean;
  footerText?: string;
  className?: string;
  statusOverlay?: React.ReactNode;
}

export const BirdCard: React.FC<BirdCardProps> = ({
  birdId,
  category,
  size,
  tilt = 0,
  showBirdName = false,
  showCategoryLabel = true,
  footerText,
  className = '',
  statusOverlay,
}) => {
  const bird = BIRD_BY_ID[birdId];
  const sheet = SHEET_BY_CATEGORY[category];

  if (!bird || !sheet) return null;

  const isLarge = size === 'lg' || size === 'md';
  const sizeClass =
    size === 'lg'
      ? 'aspect-[5/6.8] w-full max-w-[292px] rounded-[18px] p-3'
      : size === 'md'
        ? 'aspect-[5/6.6] w-full max-w-[218px] rounded-[16px] p-2.5'
        : 'parchment-card-sm aspect-[5/6.8] w-full rounded-[13px] p-2';
  const tiltClass =
    tilt === -3 ? '-rotate-[3deg]' : tilt === 3 ? 'rotate-[3deg]' : 'rotate-0';

  return (
    <div
      className={`parchment-card relative select-none overflow-hidden transition-transform duration-200 ${sizeClass} ${tiltClass} ${className}`}
      style={{ '--card-tilt': `${tilt}deg` } as React.CSSProperties}
      data-testid={`bird-card-${size}`}
      data-bird-id={birdId}
      data-category={category}
    >
      {/* Inner vintage hairline frame */}
      <div
        className={`relative flex h-full w-full flex-col justify-between border border-[#b59f75]/75 ${
          isLarge ? 'rounded-[11px] p-2.5' : 'rounded-[8px] p-1.5'
        }`}
      >
        {/* Top corner index & category */}
        <div className="flex items-baseline justify-between gap-1 leading-none text-[#3d3424]">
          <span
            className={`font-display font-bold tracking-tight ${
              isLarge ? 'text-base' : 'text-[11px]'
            }`}
          >
            {sheet.roman}
          </span>
          {showCategoryLabel && (
            <span
              className={`font-medium tracking-wide text-[#5a4e39] ${
                isLarge ? 'text-xs' : 'text-[10px]'
              }`}
            >
              {sheet.label}
            </span>
          )}
          <span
            className={`font-display font-bold tracking-tight opacity-60 ${
              isLarge ? 'text-xs' : 'text-[10px]'
            }`}
            aria-hidden="true"
          >
            ✦
          </span>
        </div>

        {/* Centered 1:1 sprite image viewport (no white borders) */}
        <div
          className={`sprite-frame my-auto aspect-square w-full border border-[#a9936a]/70 shadow-inner ${
            isLarge ? 'rounded-md' : 'rounded-[4px]'
          }`}
          role="img"
          aria-label={`${sheet.promptLabel} card`}
        >
          <div
            className="sprite-cell"
            style={{
              backgroundImage: `url(${sheet.src})`,
              backgroundPosition: getSpritePosition(bird.col, bird.row),
            }}
          />
          {/* Very subtle vintage paper-print vignette inside frame */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 10px rgba(45, 34, 18, 0.14)',
            }}
          />
        </div>

        {/* Bottom label strip */}
        <div className="flex items-baseline justify-between gap-1 leading-none text-[#3d3424]">
          <span
            className={`font-display font-bold tracking-tight opacity-60 ${
              isLarge ? 'text-xs' : 'text-[10px]'
            }`}
            aria-hidden="true"
          >
            ✦
          </span>
          <span
            className={`truncate text-center font-display font-semibold text-[#1e2420] ${
              isLarge ? 'text-sm' : 'text-[10px]'
            }`}
          >
            {footerText ?? (showBirdName ? bird.name : 'Corvidae')}
          </span>
          <span
            className={`rotate-180 font-display font-bold tracking-tight ${
              isLarge ? 'text-base' : 'text-[11px]'
            }`}
            aria-hidden="true"
          >
            {sheet.roman}
          </span>
        </div>

        {statusOverlay}
      </div>
    </div>
  );
};

interface FolkloreCardProps {
  bird: BirdSpecies;
  tilt?: -3 | 0 | 3;
}

export const FolkloreCard: React.FC<FolkloreCardProps> = ({ bird, tilt = 3 }) => {
  const sheet = SHEET_BY_CATEGORY.silhouette;
  const tiltClass =
    tilt === -3 ? '-rotate-[3deg]' : tilt === 3 ? 'rotate-[3deg]' : 'rotate-0';

  return (
    <div
      className={`parchment-card relative aspect-[5/6.6] w-full max-w-[218px] select-none overflow-hidden rounded-[16px] p-2.5 ${tiltClass}`}
      style={{ '--card-tilt': `${tilt}deg` } as React.CSSProperties}
      data-testid="folklore-card"
    >
      <div className="folklore-panel relative flex h-full w-full flex-col justify-between rounded-[10px] border border-[#9e8453] p-3 text-center">
        <div className="flex items-baseline justify-between text-[#4c3e26]">
          <span className="font-display text-sm font-bold">VI</span>
          <span className="text-[11px] font-medium tracking-wide text-[#5a4e39]">
            Myth &amp; Legend
          </span>
          <span className="font-display text-[11px] opacity-60" aria-hidden="true">
            ✦
          </span>
        </div>

        <div className="my-auto flex flex-col items-center gap-2 px-0.5">
          <div className="sprite-frame h-18 w-18 rounded-full border-2 border-[#9e8453] shadow-sm">
            <div
              className="sprite-cell"
              style={{
                backgroundImage: `url(${sheet.src})`,
                backgroundPosition: getSpritePosition(bird.col, bird.row),
                filter: 'sepia(0.45) contrast(1.08)',
              }}
            />
          </div>
          <div className="space-y-0.5">
            <p className="text-[10px] font-medium text-[#6c5a3b]">
              {bird.folklore.origin}
            </p>
            <h3 className="font-display text-base leading-snug font-bold text-[#1e2420] text-balance">
              {bird.folklore.title}
            </h3>
          </div>
        </div>

        <div className="flex items-baseline justify-between text-[#4c3e26]">
          <span className="font-display text-xs opacity-60" aria-hidden="true">
            ✦
          </span>
          <span className="font-display text-sm font-semibold text-[#1e2420]">
            {bird.name}
          </span>
          <span className="rotate-180 font-display text-base font-bold" aria-hidden="true">
            VI
          </span>
        </div>
      </div>
    </div>
  );
};
