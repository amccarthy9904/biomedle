import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

// Old /game URLs (shared results, bookmarks) moved to /biomedle; keep the query (?date=) and hash.
const LegacyRedirect = ({ to }) => {
  const { search, hash } = useLocation();
  return <Navigate to={{ pathname: to, search, hash }} replace />;
};

export default LegacyRedirect;
