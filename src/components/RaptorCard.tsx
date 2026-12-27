import React from 'react';
import {
  RAPTOR_BY_ID,
  RAPTOR_SHEET_BY_CATEGORY,
  type RaptorCategory,
  type RaptorFamily,
} from '../data/raptors';
import { getSpritePosition } from '../game/rules';

interface RaptorSpriteThumbProps {
  family: RaptorFamily;
  category?: RaptorCategory;
  className?: string;
}

export const RaptorSpriteThumb: React.FC<RaptorSpriteThumbProps> = ({
  family,
  category = 'body',
  className = 'h-12 w-12',
}) => {
  const sheet = RAPTOR_SHEET_BY_CATEGORY[category];
  return (
    <span
      className={`sprite-frame inline-block shrink-0 rounded-md border border-[#b59f75]/70 ${className}`}
      role="img"
      aria-label={`${family.name} ${sheet.label.toLowerCase()}`}
    >
      <span
        className="sprite-cell"
        style={{
          backgroundImage: `url(${sheet.src})`,
          backgroundPosition: getSpritePosition(family.col, family.row),
        }}
      />
    </span>
  );
};

interface RaptorCardProps {
  familyId: string;
  category: RaptorCategory;
  size: 'lg' | 'md' | 'sm';
  tilt?: -3 | 0 | 3;
  showFamilyName?: boolean;
  showCategoryLabel?: boolean;
  headerText?: string;
  footerText?: string;
  className?: string;
  statusOverlay?: React.ReactNode;
}

export const RaptorCard: React.FC<RaptorCardProps> = ({
  familyId,
  category,
  size,
  tilt = 0,
  showFamilyName = false,
  showCategoryLabel = true,
  headerText,
  footerText,
  className = '',
  statusOverlay,
}) => {
  const family = RAPTOR_BY_ID[familyId];
  const sheet = RAPTOR_SHEET_BY_CATEGORY[category];

  if (!family || !sheet) return null;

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
      data-testid={`raptor-card-${size}`}
      data-family-id={familyId}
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
            {headerText ? '✦' : sheet.roman}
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
              {headerText ?? sheet.label}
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
              backgroundPosition: getSpritePosition(family.col, family.row),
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
            {footerText ?? (showFamilyName ? family.name : 'Raptors')}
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
