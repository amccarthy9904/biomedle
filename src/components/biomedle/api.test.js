import { ApiError, fetchCountryData, fetchCountryImage } from './api';

const ok = (body) => jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => body });

test('fetchCountryData returns the item and encodes the name', async () => {
  const f = ok({ Item: { country: "côte d'ivoire" } });
  expect(await fetchCountryData("côte d'ivoire", f)).toEqual({ country: "côte d'ivoire" });
  expect(f.mock.calls[0][0]).toContain(`countryName=${encodeURIComponent("côte d'ivoire")}`);
});

test('fetchCountryData returns null when there is no item', async () => {
  expect(await fetchCountryData('nowhere', ok({}))).toBeNull();
});

test('an error status throws instead of returning fake data', async () => {
  const f = jest.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({}) });
  await expect(fetchCountryData('peru', f)).rejects.toEqual(expect.any(ApiError));
  await expect(fetchCountryData('peru', f)).rejects.toHaveProperty('status', 401);
});

test('a network failure throws', async () => {
  const f = jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));
  await expect(fetchCountryImage('peru', f)).rejects.toHaveProperty('status', 0);
});

test('fetchCountryImage builds a data URL', async () => {
  expect(await fetchCountryImage('peru', ok({ image: 'AAA' }))).toBe('data:image/png;base64,AAA');
  expect(await fetchCountryImage('peru', ok({}))).toBeNull();
});
