import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import { loadAdSense } from './ads/loader';
import { loadCloudflareAnalytics } from './analytics/cloudflare';
import { watchForUpdates } from './update';

loadAdSense(); // no-op until ADSENSE_CLIENT is set in src/ads/config.js
loadCloudflareAnalytics(); // no-op until CF_BEACON_TOKEN is set in src/analytics/cloudflare.js
watchForUpdates(); // reload a long-open tab when a newer version is live

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

