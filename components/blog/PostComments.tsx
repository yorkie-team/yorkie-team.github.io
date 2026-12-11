import { useEffect } from 'react';
import Link from 'next/link';

// Inlined at build time. Without an API key the comments stay off: no element
// and no script, so the post page renders exactly as it does without them.
const apiKey = process.env.NEXT_PUBLIC_YORKIE_COMMENTS_API_KEY || '';
const rpcAddr = process.env.NEXT_PUBLIC_YORKIE_COMMENTS_RPC_ADDR || '';

// The widgets ship with the JS SDK, so they share its version. Pin the exact
// version and the full dist path: the entry loads its SDK chunk from next to
// itself, and a range URL can pair an entry and a chunk from two releases.
const widgetsSrc =
  process.env.NEXT_PUBLIC_YORKIE_WIDGETS_SRC ||
  `https://cdn.jsdelivr.net/npm/@yorkie-js/widgets@${process.env.NEXT_PUBLIC_YORKIE_JS_VERSION}/dist/yorkie-js-widgets.js`;

const SCRIPT_ID = 'yorkie-js-widgets';

type YorkieCommentsAttributes = {
  'api-key'?: string;
  'rpc-addr'?: string;
  'document-key'?: string;
  theme?: 'light' | 'dark' | 'auto';
  class?: string;
};

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'yorkie-comments': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> &
        YorkieCommentsAttributes;
    }
  }
}

/**
 * Keys the thread by slug rather than URL, so it survives a change of path
 * or domain. Document keys take 4-120 characters from `a-z A-Z 0-9 - . _ ~`.
 */
export function blogDocumentKey(slug: string): string {
  return `yorkie-blog-${slug}`.replace(/[^a-zA-Z0-9\-._~]/g, '-').slice(0, 120);
}

export const commentsEnabled = apiKey !== '';

/**
 * The live comment thread under a blog post, with a line pointing readers to
 * the widget's docs. The element is only HTML until the widget script defines
 * it, and the script is added from an effect, so nothing touches
 * `customElements` during the static export. Without an API key it renders
 * nothing and loads no script.
 */
export function PostComments({ slug }: { slug: string }) {
  useEffect(() => {
    if (!commentsEnabled || document.getElementById(SCRIPT_ID)) return;
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.type = 'module';
    script.src = widgetsSrc;
    document.head.appendChild(script);
  }, []);

  if (!commentsEnabled) return null;

  return (
    <>
      <yorkie-comments
        key={slug}
        class="blog_comments"
        api-key={apiKey}
        document-key={blogDocumentKey(slug)}
        rpc-addr={rpcAddr || undefined}
      />
      <p className="blog_comments_credit">
        These comments run on Yorkie Widgets. <Link href="/docs/sdks/widgets">Add them to your site</Link>
      </p>
    </>
  );
}
