import { existsSync } from 'fs';
import { resolve } from 'path';
import { BIOME_COLORS } from './biomes';
import { BIOME_INFO, biomeImage, biomeImageSet } from './biomeInfo';

describe('biome info', () => {
  it('has a blurb, credit and an image file for every biome', () => {
    for (const name of Object.keys(BIOME_COLORS)) {
      const info = BIOME_INFO[name];
      expect(info, name).toBeTruthy();
      expect(info.blurb.length).toBeGreaterThan(20);
      expect(info.credit && info.source && info.license).toBeTruthy();
      expect(['CC0', 'Public domain']).toContain(info.license);
      expect(existsSync(resolve(__dirname, '../../public', `.${biomeImage(name)}`)), name).toBe(true);
    }
  });

  it('has every photo in both srcset sizes', () => {
    for (const name of Object.keys(BIOME_INFO)) {
      const urls = biomeImageSet(name).split(', ').map((x) => x.split(' ')[0]);
      expect(urls).toHaveLength(2);
      for (const u of urls) expect(existsSync(resolve(__dirname, '../../public', `.${u}`)), u).toBe(true);
    }
  });

  it('returns null for an unknown biome', () => {
    expect(biomeImage('Nope')).toBeNull();
  });
});
