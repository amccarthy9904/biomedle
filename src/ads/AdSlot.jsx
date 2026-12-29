import React, { useEffect, useRef } from 'react';
import { ADSENSE_CLIENT, AD_SLOTS, adsEnabled } from './config';

// Responsive display ad. Renders nothing unless ads are enabled and the named slot has an ID.
// Space (min-height) is reserved only when rendered, so there is no layout shift.
const AdSlot = ({ name, client = ADSENSE_CLIENT, slots = AD_SLOTS }) => {
  const slotId = slots[name];
  const enabled = adsEnabled(client) && !!slotId;
  const pushed = useRef(false);

  useEffect(() => {
    if (!enabled || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      /* ad blockers / script not loaded: ignore */
    }
  }, [enabled]);

  if (!enabled) return null;
  return (
    <aside className="ad-slot" aria-label="Advertisement" data-testid={`ad-${name}`}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', minHeight: 250 }}
        data-ad-client={client}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
};

export default AdSlot;
