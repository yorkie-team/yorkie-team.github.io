// Shared by the blog's comments and view counter and the landing hero's
// presence strip: one production project, one script, one set of element types.

// Inlined at build time. Without an API key the widgets stay off: no element
// and no script, so each page renders exactly as it does without them.
export const widgetsApiKey = process.env.NEXT_PUBLIC_YORKIE_COMMENTS_API_KEY || '';
export const widgetsRpcAddr = process.env.NEXT_PUBLIC_YORKIE_COMMENTS_RPC_ADDR || undefined;
export const widgetsEnabled = widgetsApiKey !== '';

// The widgets ship with the JS SDK, so they share its version. Pin the exact
// version and the full dist path: the entry loads its SDK chunk from next to
// itself, and a range URL can pair an entry and a chunk from two releases.
const widgetsSrc =
  process.env.NEXT_PUBLIC_YORKIE_WIDGETS_SRC ||
  `https://cdn.jsdelivr.net/npm/@yorkie-js/widgets@${process.env.NEXT_PUBLIC_YORKIE_JS_VERSION}/dist/yorkie-js-widgets.js`;

const SCRIPT_ID = 'yorkie-js-widgets';

/**
 * Adds the widget script once, whichever widget mounts first. Call it from an
 * effect: the elements are only HTML until the script defines them, so nothing
 * touches `customElements` during the static export.
 */
export function loadYorkieWidgets() {
  if (!widgetsEnabled || document.getElementById(SCRIPT_ID)) return;
  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.type = 'module';
  script.src = widgetsSrc;
  document.head.appendChild(script);
}

/**
 * Keys a post's documents by slug rather than URL, so they survive a change of
 * path or domain. Document keys take 4-120 characters from `a-z A-Z 0-9 - . _ ~`.
 */
function blogKey(prefix: string, slug: string): string {
  return `${prefix}-${slug}`.replace(/[^a-zA-Z0-9\-._~]/g, '-').slice(0, 120);
}

/** The comment thread's document key. */
export function blogDocumentKey(slug: string): string {
  return blogKey('yorkie-blog', slug);
}

/** The view counter's document key, never the comments' one. */
export function blogViewsKey(slug: string): string {
  return blogKey('yorkie-blog-views', slug);
}

type YorkieWidgetAttributes = {
  'api-key'?: string;
  'rpc-addr'?: string;
  'document-key'?: string;
  theme?: 'light' | 'dark' | 'auto';
  class?: string;
};

type YorkieWidgetElement = React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> &
  YorkieWidgetAttributes;

// `cursors` and `ink` are boolean attributes: pass '' to set them.
type YorkiePresenceElement = YorkieWidgetElement & {
  cursors?: '';
  ink?: '';
  area?: string;
};

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'yorkie-comments': YorkieWidgetElement;
      'yorkie-counter': YorkieWidgetElement;
      'yorkie-presence': YorkiePresenceElement;
    }
  }
}
