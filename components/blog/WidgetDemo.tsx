import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import Link from 'next/link';

type Widget = 'comments' | 'counter' | 'presence';

const widgetsVersion = process.env.NEXT_PUBLIC_YORKIE_JS_VERSION || '';

// The tallest a pane grows before it scrolls inside: a long comment thread
// should not push the rest of the post away.
const MAX_PANE_HEIGHT = 560;

/**
 * The same host page and daily document key as /examples/widgets-<widget>, so
 * the post and the example share one demo room. The key is the examples
 * project's, never the blog comments' one.
 */
function demoURL(widget: Widget): string {
  const day = new Date().toISOString().substring(0, 10).replace(/-/g, '');
  const params = new URLSearchParams({ v: widgetsVersion, doc: `widgets-${widget}-${day}` });
  const rpcAddr = process.env.NEXT_PUBLIC_API_ADDR;
  if (rpcAddr) params.set('rpc', rpcAddr);
  const apiKey = process.env.NEXT_PUBLIC_EXAMPLES_API_KEY;
  if (apiKey) params.set('key', apiKey);
  return `/widgets-demo/${widget}.html?${params.toString()}`;
}

/**
 * One pane, sized to its page. The host page is on this origin, so its height
 * can be read and followed as the widget fills in.
 */
function Pane({ src, label, minHeight }: { src: string; label: string; minHeight: number }): ReactElement {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(minHeight);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    let observer: ResizeObserver | undefined;
    const follow = () => {
      observer?.disconnect();
      const root = frame.contentDocument?.documentElement;
      if (!root) return;
      const fit = () => setHeight(Math.min(Math.max(root.scrollHeight, minHeight), MAX_PANE_HEIGHT));
      observer = new ResizeObserver(fit);
      observer.observe(frame.contentDocument!.body);
      fit();
    };
    frame.addEventListener('load', follow);
    return () => {
      frame.removeEventListener('load', follow);
      observer?.disconnect();
    };
  }, [minHeight]);

  return (
    <div className="blog_widget_demo_pane">
      <span className="blog_widget_demo_label">{label}</span>
      <iframe ref={ref} src={src} title={label} loading="lazy" style={{ height }} />
    </div>
  );
}

/**
 * A live widget in the post: two panes of one page, so a reader can act in
 * one and watch the other follow. Without a widget version (a local build
 * with no env) it shows only the link to the example.
 */
export function WidgetDemo({
  n,
  widget,
  caption,
  panes = ['Reader A', 'Reader B'],
  minHeight = 240,
}: {
  n: number;
  widget: Widget;
  caption: ReactNode;
  panes?: [string, string];
  minHeight?: number;
}): ReactElement {
  // The daily key comes from the visitor's clock, not the build.
  const [src, setSrc] = useState('');
  useEffect(() => setSrc(demoURL(widget)), [widget]);

  return (
    <figure className="blog_figure blog_widget_demo">
      <div className="blog_widget_demo_panes" style={{ minHeight: minHeight + 28 }}>
        {src &&
          widgetsVersion &&
          panes.map((label) => <Pane key={label} src={src} label={label} minHeight={minHeight} />)}
      </div>
      <figcaption className="blog_figure_caption">
        <span className="blog_figure_number">Figure {n}.</span> {caption}{' '}
        <Link href={`/examples/widgets-${widget}`}>Open the full example</Link>
      </figcaption>
    </figure>
  );
}
