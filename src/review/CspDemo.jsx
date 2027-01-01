// Review lab scenario "csp": try what the enforced Content-Security-Policy (customHttp.yml) forbids, and list what the
// browser blocked. The review server sends the same policy as the live site.
import React, { useEffect, useState } from 'react';
import GameTemplate from '../components/biomedle/GameTemplate';

const CspDemo = () => {
  const [blocked, setBlocked] = useState([]);
  useEffect(() => {
    const on = (e) => {
      if (e.disposition === 'enforce') setBlocked((b) => [...new Set([...b, e.effectiveDirective])]);
    };
    document.addEventListener('securitypolicyviolation', on);
    const base = document.createElement('base');
    base.href = 'https://example.com/';
    const object = document.createElement('object');
    object.data = `${window.location.origin}/favicon.svg`;
    document.head.append(base);
    document.body.append(object);
    return () => {
      document.removeEventListener('securitypolicyviolation', on);
      base.remove();
      object.remove();
    };
  }, []);
  const row = (directive, what) => (
    <li>{what}: <strong data-testid={`csp-${directive}`}>{blocked.includes(directive) ? 'blocked' : 'not blocked'}</strong></li>
  );
  return (
    <GameTemplate>
      <section className="card">
        <h2>Content security policy</h2>
        <ul>
          {row('base-uri', 'A <base> tag sending links to example.com')}
          {row('object-src', 'A plugin (<object>)')}
        </ul>
        <p className="muted small">Links on this page still resolve to: <span data-testid="csp-base">{document.baseURI}</span></p>
      </section>
    </GameTemplate>
  );
};

export default CspDemo;
