import { existsSync } from 'fs';
import { resolve } from 'path';
import { BIOME_COLORS } from './biomes';
import { IMAGE_BASE } from './api';
import { BIOME_INFO, PHOTO_WIDTHS, biomeImage, biomeImageSet } from './biomeInfo';

// The file in photos/ that is uploaded to S3 for a photo URL.
const photoFile = (url) => {
  expect(url.startsWith(`${IMAGE_BASE}/biomes/`), url).toBe(true);
  return resolve(__dirname, '../../photos', url.slice(IMAGE_BASE.length + 1));
};

describe('biome info', () => {
  it('has a blurb, credit and an image file for every biome', () => {
    for (const name of Object.keys(BIOME_COLORS)) {
      const info = BIOME_INFO[name];
      expect(info, name).toBeTruthy();
      expect(info.blurb.length).toBeGreaterThan(20);
      expect(info.credit && info.source && info.license).toBeTruthy();
      expect(['CC0', 'Public domain']).toContain(info.license);
      expect(existsSync(photoFile(biomeImage(name))), name).toBe(true);
    }
  });

  it('has every photo in every srcset size', () => {
    for (const name of Object.keys(BIOME_INFO)) {
      const urls = biomeImageSet(name).split(', ').map((x) => x.split(' ')[0]);
      expect(urls).toHaveLength(PHOTO_WIDTHS.length);
      for (const u of urls) expect(existsSync(photoFile(u)), u).toBe(true);
    }
  });

  it('returns null for an unknown biome', () => {
    expect(biomeImage('Nope')).toBeNull();
  });
});
