import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ALL_RAPTOR_ASSET_SLOTS,
  RAPTOR_CARD_TYPES,
  RAPTOR_FAMILY_GROUPS,
  buildRaptorPrompt,
  getRaptorAssetFilename,
  matchRaptorSlotByFilename,
} from './raptorBatch';

describe('raptorBatch manifest', () => {
  it('contains all 6 families, 18 species, and exactly 90 unique card slots', () => {
    assert.equal(RAPTOR_FAMILY_GROUPS.length, 6);
    const totalSpecies = RAPTOR_FAMILY_GROUPS.reduce(
      (sum, family) => sum + family.species.length,
      0,
    );
    assert.equal(totalSpecies, 18);
    assert.equal(RAPTOR_CARD_TYPES.length, 5);
    assert.equal(ALL_RAPTOR_ASSET_SLOTS.length, 90);

    const uniqueFilenames = new Set(ALL_RAPTOR_ASSET_SLOTS.map((s) => s.filename));
    assert.equal(uniqueFilenames.size, 90);
  });

  it('matches exact lowercase kebab-case naming convention raptor-{bird}-{type}.png', () => {
    const filenamePattern = /^raptor-[a-z-]+-(silhouette|colouration|perch|head|feet)\.png$/;
    for (const slot of ALL_RAPTOR_ASSET_SLOTS) {
      assert.match(slot.filename, filenamePattern);
      assert.equal(
        slot.filename,
        getRaptorAssetFilename(slot.speciesSlug, slot.cardType),
      );
    }
  });

  it('includes required UK photography accuracy and framing constraints in every prompt', () => {
    for (const slot of ALL_RAPTOR_ASSET_SLOTS) {
      assert.match(slot.prompt, /1:1 square/i);
      assert.match(slot.prompt, /zero text/i);
      assert.match(slot.prompt, /zero watermarks/i);
      assert.match(slot.prompt, /overcast/i);
      if (slot.cardType === 'silhouette' || slot.cardType === 'colouration') {
        assert.match(slot.prompt, /upward/i);
        assert.match(slot.prompt, /wingspan/i);
      }
    }
  });

  it('matches filenames case-insensitively and strips directory prefixes', () => {
    const hit = matchRaptorSlotByFilename('exports/RAPTOR-PEREGRINE-FALCON-HEAD.PNG');
    assert.ok(hit);
    assert.equal(hit.filename, 'raptor-peregrine-falcon-head.png');
    assert.equal(matchRaptorSlotByFilename('random-image.png'), null);
    assert.equal(matchRaptorSlotByFilename('../../etc/passwd'), null);
  });

  it('builds consistent prompts with species scientific names', () => {
    const osprey = RAPTOR_FAMILY_GROUPS.flatMap((g) => g.species).find(
      (s) => s.slug === 'osprey',
    );
    assert.ok(osprey);
    const prompt = buildRaptorPrompt(osprey, 'feet');
    assert.match(prompt, /Pandion haliaetus/);
    assert.match(prompt, /reversible outer toe/i);
  });
});
