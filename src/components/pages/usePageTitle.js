import { useEffect } from 'react';

export const DEFAULT_TITLE = 'Biomedle: guess the country from its biomes';

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
