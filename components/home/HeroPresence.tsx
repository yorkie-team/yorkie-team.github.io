import { useEffect, useRef, useState } from 'react';
import { loadYorkieWidgets, widgetsApiKey, widgetsEnabled, widgetsRpcAddr } from '@/components/blog/yorkieWidgets';

// The landing hero's live presence: the same project and script as the blog
// widgets. Without an API key the hero stays the scripted version.
export const heroPresenceEnabled = widgetsEnabled;

// One fixed key, so everyone on the landing page shares one room.
const HOME_PRESENCE_KEY = 'yorkie-home-presence';

// Cursors and ink are drawn over the window body, not the full-bleed section:
// the window is centered with a max width, so a fraction of its box lands on
// the same word at any desktop width. The title bar stays outside, so the
// strip's Draw toggle is never under the ink layer.
const HERO_PRESENCE_AREA = '.main_page .hero_window_body';

/**
 * The live strip in the hero's title bar: who is here, with cursors and ink
 * over the window body. Reports the count through `onCount`, 0 while it is
 * not known, so the hero treats "not connected yet" the same as "alone".
 */
export function HeroPresenceStrip({ onCount }: { onCount: (count: number) => void }) {
  const ref = useRef<HTMLElement>(null);

  // The element is only HTML until the script defines it, so nothing touches
  // `customElements` during the static export.
  useEffect(loadYorkieWidgets, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onChange = (e: Event) => onCount((e as CustomEvent<{ count: number }>).detail.count);
    el.addEventListener('presencechange', onChange);
    return () => el.removeEventListener('presencechange', onChange);
  }, [onCount]);

  if (!heroPresenceEnabled) return null;

  return (
    <yorkie-presence
      ref={ref}
      class="hero_presence"
      api-key={widgetsApiKey}
      document-key={HOME_PRESENCE_KEY}
      rpc-addr={widgetsRpcAddr}
      cursors=""
      ink=""
      area={HERO_PRESENCE_AREA}
    />
  );
}

/**
 * One quiet line under the hero window that says what the cursors are and
 * how to see a live one. Phones see others' cursors but never send their own.
 */
export function HeroPresenceNote({ count }: { count: number }) {
  const [coarse, setCoarse] = useState(false);

  useEffect(() => {
    setCoarse(!!window.matchMedia?.('(pointer: coarse)').matches);
  }, []);

  if (!heroPresenceEnabled) return null;

  const others = count - 1;
  let note: string;
  if (others < 1) {
    note = coarse
      ? 'The cursors above are a replay until someone opens this page on a computer.'
      : 'The cursors above are a replay until someone else opens this page. Try it in a second window.';
  } else {
    const company = `You and ${others} ${others === 1 ? 'other' : 'others'} are here now.`;
    note = coarse ? `${company} Their cursors show up above.` : `${company} Pick up the pen in the bar to draw.`;
  }

  return <p className="hero_presence_note">{note}</p>;
}
