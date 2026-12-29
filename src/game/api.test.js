import { ApiError, toCountryData, fetchCountryData, fetchCountryImage } from './api';

const okJson = (body) => ({ ok: true, status: 200, json: async () => body });
const item = (country = 'x') => ({ Item: { country, total_area: 5e12, eco_data: { forest: 0.5, desert: 0 } } });

let fetchMock;
beforeEach(() => {
  fetchMock = jest.fn();
  global.fetch = fetchMock;
});

describe('toCountryData', () => {
  test('converts m^2 to km^2 and drops zero shares', () => {
    expect(toCountryData({ country: 'peru', total_area: 1.285e12, eco_data: { forest: 0.6, desert: 0, coast: 0.4 } }))
      .toEqual({ key: 'peru', areaKm2: 1285000, biomes: { forest: 0.6, coast: 0.4 } });
  });
  test('throws ApiError on missing item or eco_data', () => {
    expect(() => toCountryData(undefined)).toThrow(ApiError);
    expect(() => toCountryData({ country: 'x', total_area: 1 })).toThrow(ApiError);
  });
});

describe('fetchCountryData', () => {
  test('success', async () => {
    fetchMock.mockResolvedValueOnce(okJson(item('ok1')));
    const d = await fetchCountryData('ok1');
    expect(d).toEqual({ key: 'ok1', areaKm2: 5000000, biomes: { forest: 0.5 } });
    expect(fetchMock.mock.calls[0][0]).toContain('countryName=ok1');
  });
  test('retries when body has errorType, then succeeds', async () => {
    fetchMock
      .mockResolvedValueOnce(okJson({ errorType: 'Task timed out' }))
      .mockResolvedValueOnce(okJson(item('retry1')));
    const d = await fetchCountryData('retry1');
    expect(d.key).toBe('retry1');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  test('retries on HTTP error and network failure', async () => {
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 502, json: async () => ({}) })
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(okJson(item('retry2')));
    await expect(fetchCountryData('retry2')).resolves.toMatchObject({ key: 'retry2' });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
  test('throws ApiError after retries exhausted, and does not cache failure', async () => {
    fetchMock.mockResolvedValue(okJson({ errorType: 'boom' }));
    await expect(fetchCountryData('fail1')).rejects.toBeInstanceOf(ApiError);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(okJson(item('fail1')));
    await expect(fetchCountryData('fail1')).resolves.toMatchObject({ key: 'fail1' });
  });
  test('wraps non-ApiError failures in ApiError', async () => {
    fetchMock.mockRejectedValue(new TypeError('offline'));
    await expect(fetchCountryData('fail2')).rejects.toBeInstanceOf(ApiError);
  });
  test('caches successful results by key', async () => {
    fetchMock.mockResolvedValue(okJson(item('cache1')));
    await fetchCountryData('cache1');
    await fetchCountryData('cache1');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  test('missing Item rejects with ApiError', async () => {
    fetchMock.mockResolvedValue(okJson({}));
    await expect(fetchCountryData('noitem')).rejects.toBeInstanceOf(ApiError);
  });
});

describe('fetchCountryImage', () => {
  test('jpeg', async () => {
    fetchMock.mockResolvedValueOnce(okJson({ image: '/9j/AAAA' }));
    await expect(fetchCountryImage('img1')).resolves.toBe('data:image/jpeg;base64,/9j/AAAA');
  });
  test('png', async () => {
    fetchMock.mockResolvedValueOnce(okJson({ image: 'iVBORw0K' }));
    await expect(fetchCountryImage('img2')).resolves.toBe('data:image/png;base64,iVBORw0K');
  });
  test('missing image throws ApiError', async () => {
    fetchMock.mockResolvedValue(okJson({}));
    await expect(fetchCountryImage('img3')).rejects.toBeInstanceOf(ApiError);
  });
});
