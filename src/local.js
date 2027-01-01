// Development and test machines: localhost (and names under it), or a bare IP address (the review server opened from
// a phone). The live site is always reached by name. Ads and analytics stay off on these hosts.
export const isLocalHost = (host) =>
  host === 'localhost' || host.endsWith('.localhost') || host.startsWith('[') || /^\d+(\.\d+){3}$/.test(host);
