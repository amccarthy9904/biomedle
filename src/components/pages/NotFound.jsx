import React from 'react';
import { Link } from 'react-router-dom';
import PageLayout from './PageLayout';
import usePageTitle from './usePageTitle';

export const NOT_FOUND_TITLE = 'Page not found | Biomedle';

/** Any address that isn't a page. Amplify serves it with status 404 (build/404.html, hosting/amplify-rules.json). */
const NotFound = () => {
  usePageTitle(NOT_FOUND_TITLE);
  return (
    <PageLayout title="Page not found">
      <p>There is no page at this address. The link may be old or mistyped.</p>
      <p>
        <Link to="/biomedle">Play today’s puzzle</Link> · <Link to="/biomedle/archive">Previous puzzles</Link> ·{' '}
        <Link to="/biomes">Biomes</Link>
      </p>
    </PageLayout>
  );
};

export default NotFound;
