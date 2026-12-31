import React from 'react';
import { Link } from 'react-router-dom';
import PageLayout from './PageLayout';
import { CONTACT_EMAIL } from '../../ads/config';

const Privacy = () => (
  <PageLayout title="Privacy policy">
    <p className="muted small">Last updated: December 2026.</p>
    <p>
      This policy explains what Biomedle (www.9904.io/biomedle) stores on your device, how it counts visits, and what
      third parties may collect when ads are shown.
    </p>

    <h2>What Biomedle stores in your browser</h2>
    <p>
      Biomedle has no accounts and does not send your guesses or results to its own server. To remember your game, it
      uses your browser’s local storage: today’s and past puzzles’ guesses, your statistics (games played, wins,
      streaks), achievement progress, your settings and whether you have seen the help screen. This data never leaves your device through Biomedle. You can remove it at any time
      by clearing site data for this website in your browser settings.
    </p>

    <h2>Visitor statistics</h2>
    <p>
      Biomedle counts visits with Cloudflare Web Analytics to learn how many people play and which pages they open. It
      sets no cookies and uses no local storage, and it does not track you across other websites or build a profile
      of you. When a page loads, a small script sends Cloudflare the page address, the referring site, your browser
      and device type, and timing data about how fast the page loaded. Cloudflare processes your IP address to deliver
      this but does not use it to identify you. See{' '}
      <a href="https://www.cloudflare.com/web-analytics/" target="_blank" rel="noopener noreferrer">
        cloudflare.com/web-analytics
      </a>{' '}
      and{' '}
      <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">
        Cloudflare’s privacy policy
      </a>
      .
    </p>

    <h2>Advertising</h2>
    <p>
      Biomedle may show ads served by Google AdSense. Google and its partners may use cookies and similar
      technologies, and may collect information such as your IP address, browser and device details, and the pages
      you view, to deliver and measure ads, to prevent fraud, and, where you allow it, to personalise ads based on
      your interests. Ads are shown only when the site has been enabled for AdSense.
    </p>
    <p>
      Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or
      other websites. Google’s use of advertising cookies enables it and its partners to serve ads to you based on
      your visit to this site and/or other sites on the Internet.
    </p>
    <p>
      Learn how Google uses information from sites that use its services:{' '}
      <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">
        policies.google.com/technologies/partner-sites
      </a>
      .
    </p>

    <h2>Visitors in the EEA, UK and Switzerland</h2>
    <p>
      If you are in the European Economic Area, the United Kingdom or Switzerland, ad-related storage and
      personalisation are off by default (Google Consent Mode). A consent message, provided through Google’s
      certified consent management platform, asks for your choice, and you can change it later using the privacy
      settings option that Google provides on the site, where available. Without your consent, only non-personalised
      ads may be shown.
    </p>

    <h2>Your choices and how to opt out</h2>
    <ul>
      <li>
        Manage personalised advertising from Google at{' '}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
          adssettings.google.com
        </a>
        .
      </li>
      <li>
        Opt out of personalised ads from many other providers at{' '}
        <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
          aboutads.info/choices
        </a>{' '}
        (US) or{' '}
        <a href="https://www.youronlinechoices.com/" target="_blank" rel="noopener noreferrer">
          youronlinechoices.com
        </a>{' '}
        (EU).
      </li>
      <li>Block or delete cookies and local storage in your browser settings.</li>
    </ul>

    <h2>Children</h2>
    <p>Biomedle is a general-audience game and is not directed at children under 13.</p>

    <h2>Changes</h2>
    <p>If this policy changes, the date above will be updated.</p>

    <h2>Contact</h2>
    {CONTACT_EMAIL ? (
      <p>
        Questions about this policy: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>, or see the{' '}
        <Link to="/contact">contact page</Link>.
      </p>
    ) : (
      <p>
        See the <Link to="/contact">contact page</Link>.
      </p>
    )}
  </PageLayout>
);

export default Privacy;
