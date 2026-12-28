'use client';

import { useEffect, useState } from 'react';
import { offerActive, offerWords } from '@/lib/offer';

// The offer badge over the packages. The server decides the first render; the
// browser checks again on load and every half minute, so a cached page or a
// tab left open drops the badge (or shows it) when the Cairo date turns.
export default function OfferBadge({ offer, active, lang }) {
  const [on, setOn] = useState(active);
  useEffect(() => {
    const check = () => setOn(offerActive(offer));
    const first = setTimeout(check, 0);
    const id = setInterval(check, 30000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [offer]);

  if (!on) return null;
  const { text, until } = offerWords(offer, lang);
  return (
    <div className="pr-offer-row">
      <p className="pr-offer"><span aria-hidden="true">%</span>{text}</p>
      {until ? <span className="pr-until">{until}</span> : null}
    </div>
  );
}
