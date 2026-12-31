// Layout variants for review only: on the dev server, ?<name>=<value> in the address picks a variant so the owner
// can compare options in the review lab. Production builds always get the fallback.
export const devVariant = (name, fallback) => {
  if (!import.meta.env.DEV || typeof window === 'undefined') return fallback;
  return new URLSearchParams(window.location.search).get(name) || fallback;
};
