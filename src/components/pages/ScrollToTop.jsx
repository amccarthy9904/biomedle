import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Opens each new page at the top: the router changes the page without a page load, so the browser would keep
 * the previous page's scroll position. Back and Forward (POP) are left alone, so they return to where you were.
 */
export default function ScrollToTop() {
  const { pathname, search } = useLocation();
  const type = useNavigationType();
  useLayoutEffect(() => {
    if (type !== 'POP') window.scrollTo(0, 0);
  }, [pathname, search, type]);
  return null;
}
