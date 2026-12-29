import { formatArea, biomeLabel } from './biomes';

describe('formatArea', () => {
  test('rounds to 3 significant figures', () => {
    expect(formatArea(9824608)).toBe('9,820,000 km²');
    expect(formatArea(85441.3)).toBe('85,400 km²');
    expect(formatArea(1025)).toBe('1,030 km²');
    expect(formatArea(642)).toBe('642 km²');
  });
  test('keeps decimals for tiny countries', () => {
    expect(formatArea(21.8)).toBe('21.8 km²');
    expect(formatArea(15.83)).toBe('15.8 km²');
    expect(formatArea(0.44)).toBe('0.44 km²');
  });
});

describe('biomeLabel', () => {
  test("shows RESOLVE's 'N/A' (Rock and Ice) as Rock and Ice", () => {
    expect(biomeLabel('N/A')).toBe('Rock and Ice');
  });
  test('leaves other biome names as they are', () => {
    expect(biomeLabel('Tundra')).toBe('Tundra');
  });
});
