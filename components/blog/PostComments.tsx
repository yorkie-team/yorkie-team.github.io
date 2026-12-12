import { useEffect } from 'react';
import Link from 'next/link';
import { blogDocumentKey, loadYorkieWidgets, widgetsApiKey, widgetsEnabled, widgetsRpcAddr } from './yorkieWidgets';

export { blogDocumentKey };
export const commentsEnabled = widgetsEnabled;

/**
 * The live comment thread under a blog post, with a line pointing readers to
 * the widget's docs. Without an API key it renders nothing and loads no
 * script.
 */
export function PostComments({ slug }: { slug: string }) {
  useEffect(loadYorkieWidgets, []);

  if (!commentsEnabled) return null;

  return (
    <>
      <yorkie-comments
        key={slug}
        class="blog_comments"
        api-key={widgetsApiKey}
        document-key={blogDocumentKey(slug)}
        rpc-addr={widgetsRpcAddr}
      />
      <p className="blog_comments_credit">
        These comments run on Yorkie Widgets. <Link href="/docs/sdks/widgets">Add them to your site</Link>
      </p>
    </>
  );
}
