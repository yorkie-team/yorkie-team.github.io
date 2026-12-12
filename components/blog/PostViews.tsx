import { useEffect } from 'react';
import { blogViewsKey, loadYorkieWidgets, widgetsApiKey, widgetsEnabled, widgetsRpcAddr } from './yorkieWidgets';

export const viewsEnabled = widgetsEnabled;

/**
 * The post's live view count and readers on the page now, for the byline.
 * Same project and script as the comments. Without an API key it renders
 * nothing and loads no script.
 */
export function PostViews({ slug }: { slug: string }) {
  useEffect(loadYorkieWidgets, []);

  if (!viewsEnabled) return null;

  return (
    <yorkie-counter
      key={slug}
      class="blog_views"
      api-key={widgetsApiKey}
      document-key={blogViewsKey(slug)}
      rpc-addr={widgetsRpcAddr}
    />
  );
}
