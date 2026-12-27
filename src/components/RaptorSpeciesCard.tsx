import React from 'react';
import {
  getRaptorSpeciesSheetSrc,
  RAPTOR_SPECIES_BY_ID,
  RAPTOR_SPECIES_SHEET_BY_CATEGORY,
  type RaptorSpecies,
  type RaptorSpeciesCategory,
} from '../data/raptorSpecies';
import { getSpritePosition } from '../game/rules';

interface RaptorSpeciesThumbProps {
  species: RaptorSpecies;
  category?: RaptorSpeciesCategory;
  className?: string;
}

/**
 * Thumbnail sliced from the 1344x756 (4x2, cell ratio 8:9) species sheets
 * with zero white divider pixels and zero aspect distortion.
 */
export const RaptorSpeciesThumb: React.FC<RaptorSpeciesThumbProps> = ({
  species,
  category = 'perch',
  className = 'w-11 aspect-[8/9]',
}) => {
  const sheetMeta = RAPTOR_SPECIES_SHEET_BY_CATEGORY[category];
  const src = getRaptorSpeciesSheetSrc(species, category);
  return (
    <span
      className={`sprite-frame inline-block shrink-0 rounded-md border border-[#b59f75]/80 ${className}`}
      role="img"
      aria-label={`${species.name} ${sheetMeta.label.toLowerCase()}`}
    >
      <span
        className="sprite-cell"
        style={{
          backgroundImage: `url(${src})`,
          backgroundPosition: getSpritePosition(species.col, species.row),
        }}
      />
    </span>
  );
};

interface RaptorSpeciesCardProps {
  speciesId: string;
  category: RaptorSpeciesCategory;
  size: 'lg' | 'md' | 'sm';
  tilt?: -3 | 0 | 3;
  showSpeciesName?: boolean;
  showCategoryLabel?: boolean;
  headerText?: string;
  footerText?: string;
  className?: string;
  statusOverlay?: React.ReactNode;
}

export const RaptorSpeciesCard: React.FC<RaptorSpeciesCardProps> = ({
  speciesId,
  category,
  size,
  tilt = 0,
  showSpeciesName = false,
  showCategoryLabel = true,
  headerText,
  footerText,
  className = '',
  statusOverlay,
}) => {
  const species = RAPTOR_SPECIES_BY_ID[speciesId];
  const sheetMeta = RAPTOR_SPECIES_SHEET_BY_CATEGORY[category];

  if (!species || !sheetMeta) return null;

  const src = getRaptorSpeciesSheetSrc(species, category);
  const isLarge = size === 'lg' || size === 'md';
  const sizeClass =
    size === 'lg'
      ? 'aspect-[5/6.8] w-full max-w-[292px] rounded-[18px] p-3'
      : size === 'md'
        ? 'aspect-[5/6.6] w-full max-w-[218px] rounded-[16px] p-2.5'
        : 'parchment-card-sm aspect-[5/6.9] w-full rounded-[13px] p-2';
  const tiltClass =
    tilt === -3 ? '-rotate-[3deg]' : tilt === 3 ? 'rotate-[3deg]' : 'rotate-0';

  return (
    <div
      className={`parchment-card relative select-none overflow-hidden transition-transform duration-200 ${sizeClass} ${tiltClass} ${className}`}
      style={{ '--card-tilt': `${tilt}deg` } as React.CSSProperties}
      data-testid={`raptor-species-card-${size}`}
      data-species-id={speciesId}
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
            {headerText ? '✦' : sheetMeta.roman}
          </span>
          {(headerText || showCategoryLabel) && (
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
              {headerText ?? sheetMeta.label}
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

        {/* Exact 8:9 sprite cell frame matching 1344x756 / (4x2) */}
        <div
          className={`sprite-frame my-auto aspect-[8/9] w-full border border-[#a9936a]/70 shadow-inner ${
            isLarge ? 'rounded-md' : 'rounded-[4px]'
          }`}
          role="img"
          aria-label={`${sheetMeta.promptLabel} card`}
        >
          <div
            className="sprite-cell"
            style={{
              backgroundImage: `url(${src})`,
              backgroundPosition: getSpritePosition(species.col, species.row),
            }}
          />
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
            {footerText ?? (showSpeciesName ? species.name : 'Bird of Prey')}
          </span>
          <span
            className={`rotate-180 font-display font-bold tracking-tight ${
              isLarge ? 'text-base' : 'text-[11px]'
            }`}
            aria-hidden="true"
          >
            {sheetMeta.roman}
          </span>
        </div>

        {statusOverlay}
      </div>
    </div>
  );
};
