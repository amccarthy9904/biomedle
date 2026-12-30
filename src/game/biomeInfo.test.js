import { existsSync } from 'fs';
import { resolve } from 'path';
import { BIOME_COLORS } from './biomes';
import { BIOME_INFO, biomeImage } from './biomeInfo';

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

  it('returns null for an unknown biome', () => {
    expect(biomeImage('Nope')).toBeNull();
  });
});
