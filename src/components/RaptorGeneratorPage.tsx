import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileJson,
  ImagePlus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ALL_RAPTOR_ASSET_SLOTS,
  RAPTOR_CARD_TYPES,
  RAPTOR_FAMILY_GROUPS,
  matchRaptorSlotByFilename,
  type RaptorAssetSlot,
  type RaptorFamilyGroupId,
} from '../data/raptorBatch';
import {
  clearAllRaptorAssets,
  deleteRaptorAsset,
  loadAllRaptorAssets,
  saveRaptorAsset,
  type StoredRaptorAsset,
} from '../utils/raptorAssetStore';

interface RaptorGeneratorPageProps {
  onBackToRaptors: () => void;
  onMainMenu: () => void;
}

type StatusFilter = 'all' | 'missing' | 'ready';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

function isAllowedImageFile(file: File): boolean {
  if (ALLOWED_IMAGE_TYPES.has(file.type)) return true;
  const lower = file.name.toLowerCase();
  return lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.webp');
}

export const RaptorGeneratorPage: React.FC<RaptorGeneratorPageProps> = ({
  onBackToRaptors,
  onMainMenu,
}) => {
  const [assets, setAssets] = useState<Record<string, StoredRaptorAsset>>({});
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});
  const [familyFilter, setFamilyFilter] = useState<RaptorFamilyGroupId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [skipExisting, setSkipExisting] = useState(true);
  const [activeSlot, setActiveSlot] = useState<RaptorAssetSlot | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const bulkInputRef = useRef<HTMLInputElement | null>(null);
  const slotInputRef = useRef<HTMLInputElement | null>(null);
  const targetSlotRef = useRef<RaptorAssetSlot | null>(null);
  const urlsRef = useRef<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    loadAllRaptorAssets().then((loaded) => {
      if (!active) return;
      const nextUrls: Record<string, string> = {};
      for (const [slotId, item] of Object.entries(loaded)) {
        nextUrls[slotId] = URL.createObjectURL(item.blob);
      }
      urlsRef.current = nextUrls;
      setAssets(loaded);
      setPreviewUrls(nextUrls);
    });
    return () => {
      active = false;
      for (const url of Object.values(urlsRef.current)) {
        URL.revokeObjectURL(url);
      }
      urlsRef.current = {};
    };
  }, []);

  const flashNotice = useCallback((tone: 'info' | 'error', text: string) => {
    setNotice({ tone, text });
  }, []);

  const flashCopied = useCallback((key: string) => {
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1800);
  }, []);

  const readyCount = Object.keys(assets).length;
  const totalCount = ALL_RAPTOR_ASSET_SLOTS.length;
  const progressPct = Math.round((readyCount / totalCount) * 100);

  const slotMapBySpecies = useMemo(() => {
    const map = new Map<string, RaptorAssetSlot[]>();
    for (const slot of ALL_RAPTOR_ASSET_SLOTS) {
      const list = map.get(slot.speciesSlug) ?? [];
      list.push(slot);
      map.set(slot.speciesSlug, list);
    }
    return map;
  }, []);

  const visibleFamilies = useMemo(() => {
    return RAPTOR_FAMILY_GROUPS.filter(
      (family) => familyFilter === 'all' || family.id === familyFilter,
    )
      .map((family) => ({
        ...family,
        species: family.species.filter((sp) => {
          if (statusFilter === 'all') return true;
          const slots = slotMapBySpecies.get(sp.slug) ?? [];
          if (statusFilter === 'missing') {
            return slots.some((s) => !assets[s.id]);
          }
          return slots.some((s) => Boolean(assets[s.id]));
        }),
      }))
      .filter((family) => family.species.length > 0);
  }, [assets, familyFilter, slotMapBySpecies, statusFilter]);

  const storeFileInSlot = useCallback(
    async (slot: RaptorAssetSlot, file: File) => {
      const entry: StoredRaptorAsset = {
        slotId: slot.id,
        filename: slot.filename,
        blob: file,
        mimeType: file.type || 'image/png',
        sizeBytes: file.size,
        updatedAt: Date.now(),
      };
      await saveRaptorAsset(entry);
      const nextUrl = URL.createObjectURL(file);
      setPreviewUrls((prev) => {
        const previousUrl = prev[slot.id];
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        const updated = { ...prev, [slot.id]: nextUrl };
        urlsRef.current = updated;
        return updated;
      });
      setAssets((prev) => ({ ...prev, [slot.id]: entry }));
    },
    [],
  );

  const handleBulkFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      let matched = 0;
      let skipped = 0;
      const unmatched: string[] = [];

      for (const file of files) {
        if (!isAllowedImageFile(file)) {
          unmatched.push(file.name);
          continue;
        }
        const slot = matchRaptorSlotByFilename(file.name);
        if (!slot) {
          unmatched.push(file.name);
          continue;
        }
        if (skipExisting && assets[slot.id]) {
          skipped += 1;
          continue;
        }
        await storeFileInSlot(slot, file);
        matched += 1;
      }

      if (matched === 0 && skipped === 0) {
        flashNotice(
          'error',
          `No files matched the expected raptor-{bird-name}-{card-type}.png naming (${unmatched.length} unmatched).`,
        );
        return;
      }
      const parts = [`Saved ${matched} image${matched === 1 ? '' : 's'}`];
      if (skipped > 0) parts.push(`skipped ${skipped} existing`);
      if (unmatched.length > 0) parts.push(`${unmatched.length} unmatched`);
      flashNotice('info', `${parts.join(', ')}.`);
    },
    [assets, flashNotice, skipExisting, storeFileInSlot],
  );

  const handleSingleSlotUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      const slot = targetSlotRef.current;
      e.target.value = '';
      if (!file || !slot) return;
      if (!isAllowedImageFile(file)) {
        flashNotice('error', 'Please choose a PNG, JPEG, or WebP image file.');
        return;
      }
      await storeFileInSlot(slot, file);
      flashNotice('info', `Saved ${slot.filename}.`);
    },
    [flashNotice, storeFileInSlot],
  );

  const openSingleUpload = useCallback((slot: RaptorAssetSlot) => {
    targetSlotRef.current = slot;
    slotInputRef.current?.click();
  }, []);

  const handleRemoveSlot = useCallback(
    async (slot: RaptorAssetSlot) => {
      await deleteRaptorAsset(slot.id);
      setPreviewUrls((prev) => {
        const previousUrl = prev[slot.id];
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        const updated = { ...prev };
        delete updated[slot.id];
        urlsRef.current = updated;
        return updated;
      });
      setAssets((prev) => {
        const updated = { ...prev };
        delete updated[slot.id];
        return updated;
      });
      flashNotice('info', `Removed ${slot.filename}.`);
    },
    [flashNotice],
  );

  const handleClearAll = useCallback(async () => {
    if (readyCount === 0) return;
    await clearAllRaptorAssets();
    for (const url of Object.values(urlsRef.current)) {
      URL.revokeObjectURL(url);
    }
    urlsRef.current = {};
    setPreviewUrls({});
    setAssets({});
    setActiveSlot(null);
    setConfirmClear(false);
    flashNotice('info', 'Cleared all saved images.');
  }, [flashNotice, readyCount]);

  const handleCopyPrompt = useCallback(
    async (slot: RaptorAssetSlot) => {
      try {
        await navigator.clipboard.writeText(slot.prompt);
        flashCopied(slot.id);
      } catch {
        flashNotice('error', 'Clipboard copy was blocked by the browser.');
      }
    },
    [flashCopied, flashNotice],
  );

  const handleCopyMissingPrompts = useCallback(async () => {
    const missing = ALL_RAPTOR_ASSET_SLOTS.filter((slot) => !assets[slot.id]);
    if (missing.length === 0) {
      flashNotice('info', 'All 90 image slots are already filled.');
      return;
    }
    const text = missing
      .map((slot) => `### ${slot.filename}\n${slot.prompt}`)
      .join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      flashCopied('all-missing');
      flashNotice(
        'info',
        `Copied ${missing.length} remaining prompt${missing.length === 1 ? '' : 's'} to clipboard.`,
      );
    } catch {
      flashNotice('error', 'Clipboard copy was blocked by the browser.');
    }
  }, [assets, flashCopied, flashNotice]);

  const handleDownloadManifestJson = useCallback(() => {
    const payload = {
      generatedAt: new Date().toISOString(),
      totalCards: totalCount,
      aspectRatio: '1:1',
      cards: ALL_RAPTOR_ASSET_SLOTS.map((slot) => ({
        filename: slot.filename,
        family: slot.familyName,
        species: slot.speciesName,
        scientificName: slot.scientificName,
        cardType: slot.cardType,
        prompt: slot.prompt,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'raptor-90-prompts.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }, [totalCount]);

  const handleDownloadZip = useCallback(async () => {
    if (isZipping) return;
    const savedSlots = ALL_RAPTOR_ASSET_SLOTS.filter((slot) => assets[slot.id]);
    if (savedSlots.length === 0) {
      flashNotice(
        'error',
        'Upload at least one raptor image first, or export the prompt manifest JSON.',
      );
      return;
    }
    setIsZipping(true);
    try {
      const zip = new JSZip();
      for (const slot of savedSlots) {
        zip.file(slot.filename, assets[slot.id].blob);
      }
      zip.file(
        'raptor-prompts.json',
        JSON.stringify(
          ALL_RAPTOR_ASSET_SLOTS.map((slot) => ({
            filename: slot.filename,
            family: slot.familyName,
            species: slot.speciesName,
            cardType: slot.cardType,
            included: Boolean(assets[slot.id]),
            prompt: slot.prompt,
          })),
          null,
          2,
        ),
      );
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'featherdeck-raptors-assets.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      flashNotice(
        'info',
        `Downloaded ZIP with ${savedSlots.length} image${savedSlots.length === 1 ? '' : 's'} and prompt manifest.`,
      );
    } catch {
      flashNotice('error', 'Failed to package the ZIP archive.');
    } finally {
      setIsZipping(false);
    }
  }, [assets, flashNotice, isZipping]);

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files?.length) {
        void handleBulkFiles(e.dataTransfer.files);
      }
    },
    [handleBulkFiles],
  );

  return (
    <section
      className="flex w-full flex-1 flex-col py-2 pb-12"
      data-testid="raptor-asset-manager"
    >
      <input
        ref={bulkInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) void handleBulkFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={slotInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleSingleSlotUpload}
      />

      {/* Top navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 pr-14">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToRaptors}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#c5e2e6] transition-colors hover:text-[#f6eedb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Raptors Menu
          </button>
          <span className="text-[#3e727c]" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={onMainMenu}
            className="inline-flex min-h-[40px] items-center text-sm font-medium text-[#9ec4ca] transition-colors hover:text-[#f6eedb]"
          >
            Main Menu
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="mt-2 flex flex-col gap-4 border-b border-[#255159] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#f6eedb]">
            UK Raptor Asset Manager
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#b8d8dd]">
            18 UK species across 6 families · 5 square card images each (90 exact{' '}
            <code className="whitespace-nowrap rounded bg-[#0d282e] px-1.5 py-0.5 text-xs text-[#e8d9b5]">
              raptor-{'{bird-name}'}-{'{card-type}'}.png
            </code>{' '}
            files).
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => bulkInputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#3a757f] bg-[#143d45] px-3.5 text-sm font-semibold text-[#f6eedb] transition-colors hover:bg-[#1b4e57]"
          >
            <Upload className="h-4 w-4" />
            Import Images
          </button>
          <button
            type="button"
            onClick={handleDownloadManifestJson}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#346871] bg-[#0e2e35] px-3.5 text-sm font-semibold text-[#d3eaee] transition-colors hover:bg-[#16414a]"
          >
            <FileJson className="h-4 w-4" />
            Export Prompts
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isZipping || readyCount === 0}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#d9a03b] px-4 text-sm font-bold text-[#1a160e] transition-colors hover:bg-[#e5ae49] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" />
            {isZipping ? 'Zipping…' : `Download ZIP (${readyCount})`}
          </button>
        </div>
      </div>

      {/* Clear notice about declined paid API key setup */}
      <div className="mt-4 rounded-xl border border-[#336069] bg-[#0c262c]/85 px-4 py-3 text-sm leading-relaxed text-[#cfe7eb]">
        Automatic AI image generation is paused because paid API key setup was declined. Use the
        copyable photography prompts below to generate cards wherever you prefer, drop finished PNGs
        here to auto-match by filename, track progress across all 90 slots, and download a clean ZIP
        archive.
      </div>

      {notice && (
        <div
          role="status"
          className={`mt-3 flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm ${
            notice.tone === 'error'
              ? 'border-[#9c4c3a] bg-[#3b1c15]/90 text-[#f9ddd4]'
              : 'border-[#3e7d63] bg-[#113128]/90 text-[#d3f2e3]'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notice"
            className="rounded p-1 opacity-80 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Progress & drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`mt-4 rounded-xl border border-dashed p-4 transition-colors ${
          isDragging
            ? 'border-[#d9a03b] bg-[#173f46]'
            : 'border-[#2f6069] bg-[#0a2126]/80'
        }`}
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <span className="font-semibold text-[#f6eedb] tabular-nums">
                {readyCount} / {totalCount} cards ready
              </span>
              <span className="text-xs text-[#9ec4ca] tabular-nums">
                {progressPct}% complete · Drag &amp; drop PNG files here to auto-slot
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#12333a]">
              <div
                className="h-full rounded-full bg-[#d9a03b] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#c5e2e6]">
              <input
                type="checkbox"
                checked={skipExisting}
                onChange={(e) => setSkipExisting(e.target.checked)}
                className="h-4 w-4 rounded border-[#3a757f] accent-[#d9a03b]"
              />
              Skip existing on import
            </label>
            <button
              type="button"
              onClick={handleCopyMissingPrompts}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#32656f] bg-[#103038] px-3 text-xs font-semibold text-[#d3eaee] hover:bg-[#17434d]"
            >
              {copiedKey === 'all-missing' ? (
                <Check className="h-3.5 w-3.5 text-[#5fd19d]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              Copy Missing Prompts
            </button>
            {readyCount > 0 && !confirmClear && (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#6a3a30] px-2.5 text-xs font-medium text-[#f0c5bc] hover:bg-[#3a1f19]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
            {readyCount > 0 && confirmClear && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleClearAll()}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#b64835] px-2.5 text-xs font-semibold text-[#fdf2ee] hover:bg-[#cb5540]"
                >
                  Confirm Clear ({readyCount})
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex min-h-[34px] items-center rounded-md border border-[#3a6b73] px-2 text-xs text-[#cbe5e9] hover:bg-[#17414a]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFamilyFilter('all')}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              familyFilter === 'all'
                ? 'bg-[#f6eedb] text-[#15282c]'
                : 'bg-[#0e2e35] text-[#b2d4d9] hover:bg-[#17414a]'
            }`}
          >
            All Families
          </button>
          {RAPTOR_FAMILY_GROUPS.map((family) => (
            <button
              key={family.id}
              type="button"
              onClick={() => setFamilyFilter(family.id)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                familyFilter === family.id
                  ? 'bg-[#f6eedb] text-[#15282c]'
                  : 'bg-[#0e2e35] text-[#b2d4d9] hover:bg-[#17414a]'
              }`}
            >
              {family.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {(['all', 'missing', 'ready'] as StatusFilter[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setStatusFilter(mode)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
                statusFilter === mode
                  ? 'bg-[#d9a03b] text-[#1b160c]'
                  : 'bg-[#0e2e35] text-[#b2d4d9] hover:bg-[#17414a]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Column legend (desktop) */}
      <div className="mt-5 hidden grid-cols-[200px_repeat(5,minmax(0,1fr))] gap-3 px-3.5 text-xs font-semibold text-[#9ec4ca] md:grid">
        <div>Species</div>
        {RAPTOR_CARD_TYPES.map((cardMeta) => (
          <div key={cardMeta.id} className="truncate">
            {cardMeta.label}
          </div>
        ))}
      </div>

      {/* Family-grouped progress grid */}
      <div className="mt-3 flex flex-col gap-7">
        {visibleFamilies.length === 0 ? (
          <div className="rounded-xl border border-[#255159] bg-[#0a2026]/70 px-6 py-10 text-center text-sm text-[#b2d4d9]">
            No species match the current filter.
          </div>
        ) : (
          visibleFamilies.map((family) => {
            const familySlots = family.species.flatMap(
              (sp) => slotMapBySpecies.get(sp.slug) ?? [],
            );
            const familyReady = familySlots.filter((slot) => assets[slot.id]).length;
            return (
              <div key={family.id} className="flex flex-col gap-3">
                <div className="flex items-baseline justify-between border-b border-[#255159] pb-1.5">
                  <h2 className="font-display text-xl font-bold text-[#f6eedb]">
                    {family.name}
                  </h2>
                  <span className="text-xs font-medium text-[#9ec4ca] tabular-nums">
                    {familyReady} / {familySlots.length} ready
                  </span>
                </div>

                {family.species.map((species) => {
                  const slots = slotMapBySpecies.get(species.slug) ?? [];
                  const spReady = slots.filter((s) => assets[s.id]).length;
                  return (
                    <div
                      key={species.slug}
                      className="grid grid-cols-1 gap-3 rounded-xl border border-[#1f4951] bg-[#0b2329]/75 p-3 md:grid-cols-[200px_repeat(5,minmax(0,1fr))] md:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2 md:block">
                          <h3 className="truncate font-display text-base font-bold text-[#f6eedb]">
                            {species.name}
                          </h3>
                          <span className="text-xs text-[#9ec4ca] tabular-nums">
                            {spReady}/5
                          </span>
                        </div>
                        <p className="truncate text-xs italic text-[#8ab4bb]">
                          {species.scientificName}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:contents">
                        {slots.map((slot) => {
                          const preview = previewUrls[slot.id];
                          const isCopied = copiedKey === slot.id;
                          return (
                            <div
                              key={slot.id}
                              className="group flex flex-col overflow-hidden rounded-lg border border-[#2a5861] bg-[#081a1f]"
                            >
                              <button
                                type="button"
                                onClick={() => setActiveSlot(slot)}
                                className="relative aspect-square w-full overflow-hidden bg-[#102b32] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#d9a03b]"
                                title={`Inspect ${slot.filename}`}
                              >
                                {preview ? (
                                  <img
                                    src={preview}
                                    alt={`${slot.speciesName} ${slot.cardLabel}`}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full flex-col items-center justify-center gap-1 p-2 text-center text-[#7ea7ae]">
                                    <ImagePlus className="h-5 w-5 opacity-70" />
                                    <span className="text-[10px] font-medium leading-tight">
                                      {slot.cardType}
                                    </span>
                                  </div>
                                )}
                                {preview && (
                                  <span
                                    aria-label="Ready"
                                    className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#247a52] text-[#f6eedb] shadow"
                                  >
                                    <Check className="h-3 w-3" strokeWidth={3} />
                                  </span>
                                )}
                              </button>

                              <div className="flex items-center justify-between gap-1 border-t border-[#1e434b] px-1.5 py-1">
                                <button
                                  type="button"
                                  onClick={() => openSingleUpload(slot)}
                                  className="inline-flex min-h-[26px] flex-1 items-center justify-center gap-1 rounded text-[11px] font-medium text-[#cbe5e9] transition-colors hover:bg-[#17414a]"
                                  title={`Upload ${slot.filename}`}
                                >
                                  <Upload className="h-3 w-3" />
                                  {preview ? 'Swap' : 'Add'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCopyPrompt(slot)}
                                  className="inline-flex h-[26px] w-[26px] items-center justify-center rounded text-[#a9ced4] transition-colors hover:bg-[#17414a] hover:text-[#f6eedb]"
                                  title={`Copy prompt for ${slot.filename}`}
                                  aria-label={`Copy prompt for ${slot.filename}`}
                                >
                                  {isCopied ? (
                                    <Check className="h-3 w-3 text-[#5fd19d]" />
                                  ) : (
                                    <Copy className="h-3 w-3" />
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })
        )}
      </div>

      {/* Slot Detail / Prompt Modal */}
      {activeSlot && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeSlot.filename}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setActiveSlot(null)}
        >
          <div
            className="parchment-card relative flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl p-5 text-[#1f241f]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#c2ae85] pb-3">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-bold text-[#1e2420]">
                  {activeSlot.speciesName} — {activeSlot.cardLabel}
                </h2>
                <p className="mt-0.5 truncate font-mono text-xs text-[#5d4f38]">
                  {activeSlot.filename}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSlot(null)}
                aria-label="Close detail"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#b59f75] text-[#3a3326] hover:bg-[#e5d9bd]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 overflow-y-auto sm:grid-cols-[200px_1fr]">
              <div className="aspect-square w-full overflow-hidden rounded-xl border border-[#b59f75] bg-[#e9e0ca]">
                {previewUrls[activeSlot.id] ? (
                  <img
                    src={previewUrls[activeSlot.id]}
                    alt={`${activeSlot.speciesName} ${activeSlot.cardLabel}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-[#6e5e44]">
                    <ImagePlus className="h-7 w-7 opacity-70" />
                    <span className="text-xs font-medium">1:1 square card slot</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-[#6b5a3c]">
                    Photography Prompt
                  </p>
                  <p className="mt-1.5 rounded-xl border border-[#c8b791] bg-[#faf5e7] p-3 text-sm leading-relaxed text-[#252a24]">
                    {activeSlot.prompt}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleCopyPrompt(activeSlot)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1d4c54] px-3.5 text-sm font-semibold text-[#f6eedb] hover:bg-[#25606a]"
                  >
                    {copiedKey === activeSlot.id ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    {copiedKey === activeSlot.id ? 'Copied' : 'Copy Prompt'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openSingleUpload(activeSlot)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#8e7a54] bg-[#efe6d0] px-3.5 text-sm font-semibold text-[#2a2419] hover:bg-[#e5d9bc]"
                  >
                    <Upload className="h-4 w-4" />
                    {assets[activeSlot.id] ? 'Replace Image' : 'Upload Image'}
                  </button>
                  {assets[activeSlot.id] && (
                    <button
                      type="button"
                      onClick={() => void handleRemoveSlot(activeSlot)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#b05d4d] px-3 text-sm font-medium text-[#7e2d1e] hover:bg-[#f6dfd9]"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
