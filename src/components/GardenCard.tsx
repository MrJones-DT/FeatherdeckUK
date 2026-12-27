import React from 'react';
import {
  GARDEN_BIRD_BY_ID,
  GARDEN_CATEGORY_META,
  getGardenSheetSrc,
  type GardenBird,
  type GardenCardCategory,
} from '../data/gardenBirds';
import { getSpritePosition } from '../game/rules';

interface GardenSpriteThumbProps {
  bird: GardenBird;
  category?: GardenCardCategory;
  className?: string;
}

export const GardenSpriteThumb: React.FC<GardenSpriteThumbProps> = ({
  bird,
  category = 'body',
  className = 'w-11 aspect-[8/9]',
}) => {
  const src = getGardenSheetSrc(bird, category);
  const meta = GARDEN_CATEGORY_META[category];
  return (
    <span
      className={`sprite-frame inline-block shrink-0 rounded-md border border-[#b59f75]/70 ${className}`}
      role="img"
      aria-label={`${bird.name} ${meta.label.toLowerCase()}`}
    >
      <span
        className="sprite-cell"
        style={{
          backgroundImage: `url(${src})`,
          backgroundPosition: getSpritePosition(bird.col, bird.row),
        }}
      />
    </span>
  );
};

interface GardenCardProps {
  birdId: string;
  category: GardenCardCategory;
  size: 'lg' | 'md' | 'sm';
  tilt?: -3 | 0 | 3;
  headerText?: string;
  footerText?: string;
  /** When true on egg cards, covers the printed bird name in the top-left corner of the sprite. */
  hideEggLabel?: boolean;
  className?: string;
  statusOverlay?: React.ReactNode;
}

export const GardenCard: React.FC<GardenCardProps> = ({
  birdId,
  category,
  size,
  tilt = 0,
  headerText,
  footerText,
  hideEggLabel = false,
  className = '',
  statusOverlay,
}) => {
  const bird = GARDEN_BIRD_BY_ID[birdId];
  const meta = GARDEN_CATEGORY_META[category];
  if (!bird || !meta) return null;

  const src = getGardenSheetSrc(bird, category);
  const isLarge = size === 'lg' || size === 'md';
  const sizeClass =
    size === 'lg'
      ? 'aspect-[5/6.8] w-full max-w-[292px] rounded-[18px] p-3'
      : size === 'md'
        ? 'aspect-[5/6.6] w-full max-w-[224px] rounded-[16px] p-2.5'
        : 'parchment-card-sm aspect-[5/6.8] w-full rounded-[13px] p-2';
  const tiltClass =
    tilt === -3 ? '-rotate-[3deg]' : tilt === 3 ? 'rotate-[3deg]' : 'rotate-0';

  return (
    <div
      className={`parchment-card relative select-none overflow-hidden transition-transform duration-200 ${sizeClass} ${tiltClass} ${className}`}
      style={{ '--card-tilt': `${tilt}deg` } as React.CSSProperties}
      data-testid={`garden-card-${size}`}
      data-bird-id={birdId}
      data-category={category}
    >
      <div
        className={`relative flex h-full w-full flex-col justify-between border border-[#b59f75]/75 ${
          isLarge ? 'rounded-[11px] p-2.5' : 'rounded-[8px] p-1.5'
        }`}
      >
        <div className="flex items-baseline justify-between gap-1 leading-none text-[#3d3424]">
          <span
            className={`font-display font-bold tracking-tight ${
              isLarge ? 'text-base' : 'text-[11px]'
            }`}
          >
            {headerText ? '✦' : meta.roman}
          </span>
          <span
            className={`truncate tracking-wide ${
              headerText
                ? isLarge
                  ? 'font-display text-sm font-bold text-[#1e2420]'
                  : 'font-display text-[11px] font-bold text-[#1e2420]'
                : isLarge
                  ? 'text-xs font-medium text-[#5a4e39]'
                  : 'text-[10px] font-medium text-[#5a4e39]'
            }`}
          >
            {headerText ?? meta.label}
          </span>
          <span
            className={`font-display font-bold tracking-tight opacity-60 ${
              isLarge ? 'text-xs' : 'text-[10px]'
            }`}
            aria-hidden="true"
          >
            ✦
          </span>
        </div>

        {/* Exact 8:9 sprite cell frame matching 1344x756 / (4x2) */}
        <div
          className={`sprite-frame my-auto aspect-[8/9] w-full border border-[#a9936a]/70 shadow-inner ${
            isLarge ? 'rounded-md' : 'rounded-[4px]'
          }`}
          role="img"
          aria-label={`${meta.promptLabel} card`}
        >
          <div
            className="sprite-cell"
            style={{
              backgroundImage: `url(${src})`,
              backgroundPosition: getSpritePosition(bird.col, bird.row),
            }}
          />

          {/* Hide printed species title in top-left corner of Egg quiz cards */}
          {category === 'egg' && hideEggLabel && (
            <div
              className="pointer-events-none absolute top-0 left-0 z-10 flex items-center gap-1 rounded-br-md border-r border-b border-[#c8bca3]/80 bg-[#f6f4ef] px-2.5 py-1.5 shadow-sm"
              style={{ width: '70%', height: '15.5%' }}
              data-testid="egg-name-mask"
            >
              <span className="font-display text-xs font-bold tracking-wide text-[#6b5a3c]">
                ? Mystery Egg
              </span>
            </div>
          )}

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 10px rgba(45, 34, 18, 0.14)',
            }}
          />
        </div>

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
            {footerText ?? 'Garden Bird'}
          </span>
          <span
            className={`rotate-180 font-display font-bold tracking-tight ${
              isLarge ? 'text-base' : 'text-[11px]'
            }`}
            aria-hidden="true"
          >
            {meta.roman}
          </span>
        </div>

        {statusOverlay}
      </div>
    </div>
  );
};
