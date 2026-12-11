import { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { ExampleLayout } from '@/components';
import { Sidebar, BasicExampleView, ProjectCodes } from '@/components/exampleView';
import type { DirectoryInfo } from '@/utils/exampleFileUtils';

const exampleKey = 'widgets-comments';
const exampleTitle = 'Comments Widget';
const widgetsVersion = process.env.NEXT_PUBLIC_YORKIE_JS_VERSION || '';
const WIDGETS_CODE_URL = 'https://github.com/yorkie-team/yorkie-js-sdk/tree/main/packages/widgets';

// The snippet a site adds to get the widget. The demo panes run the same element, with a daily
// `document-key` so test comments do not pile up.
const SNIPPET = `<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/@yorkie-js/widgets@${widgetsVersion}/dist/yorkie-js-widgets.js"
></script>

<yorkie-comments api-key="YOUR_PUBLIC_API_KEY"></yorkie-comments>
`;

const FILE_INFO: DirectoryInfo = {
  isFile: false,
  name: exampleKey,
  path: '/',
  children: [
    { isFile: true, isOpen: true, language: 'html', name: 'index.html', path: '/index.html', content: SNIPPET },
  ],
};

/**
 * One thread per day, keyed like the other examples (`<prefix>-YYYYMMDD`, UTC). It is computed once
 * here and passed to every pane, so panes opened across midnight still share a thread.
 */
function dailyDocKey(prefix: string): string {
  return `${prefix}-${new Date().toISOString().substring(0, 10).replace(/-/g, '')}`;
}

function buildIframeURL(): string {
  const params = new URLSearchParams({ v: widgetsVersion, doc: dailyDocKey(exampleKey) });
  const rpcAddr = process.env.NEXT_PUBLIC_API_ADDR;
  if (rpcAddr) params.set('rpc', rpcAddr);
  // The examples project key, as the other examples use. Never the blog comments key.
  const apiKey = process.env.NEXT_PUBLIC_EXAMPLES_API_KEY;
  if (apiKey) params.set('key', apiKey);
  return `/widgets-demo/comments.html?${params.toString()}`;
}

const WidgetsCommentsExampleView: NextPage = () => {
  // The date must come from the visitor's clock, not the build, so the URL is built after mount.
  const [iframeURL, setIframeURL] = useState('');
  useEffect(() => setIframeURL(buildIframeURL()), []);

  return (
    <ExampleLayout breadcrumbTitle={exampleTitle}>
      {() => (
        <>
          <Head>
            <title>{`${exampleTitle} · Yorkie Examples`}</title>
          </Head>
          <Sidebar wide>
            <Sidebar.Tabs defaultTab="code">
              <Sidebar.Top>
                <Sidebar.TabsList>
                  <Sidebar.TabsTab value="code">Code</Sidebar.TabsTab>
                </Sidebar.TabsList>
              </Sidebar.Top>
              <Sidebar.TabsPanel value="code">
                <Sidebar.GuideTitle>{exampleTitle}</Sidebar.GuideTitle>
                <Sidebar.GuideDescription>
                  <code>&lt;yorkie-comments&gt;</code> adds a live comment thread with reactions to a static page, with
                  one script tag and a public API key. Post a comment in one pane and watch it arrive in the other. The
                  reading-now count includes every open pane.
                </Sidebar.GuideDescription>
                <Sidebar.GuideDescription>
                  This demo thread is public and starts over every day. Set it up on your own site with the{' '}
                  <Link href="/docs/sdks/widgets">Widgets guide</Link>.
                </Sidebar.GuideDescription>
                <ProjectCodes files={FILE_INFO} activeFile="/index.html" />
              </Sidebar.TabsPanel>
              <Sidebar.Bottom codeURL={WIDGETS_CODE_URL} />
            </Sidebar.Tabs>
          </Sidebar>
          {iframeURL ? (
            <BasicExampleView iframeURL={iframeURL} />
          ) : (
            <section className="content code_view preview_view" aria-label="Live preview" />
          )}
        </>
      )}
    </ExampleLayout>
  );
};

export default WidgetsCommentsExampleView;
