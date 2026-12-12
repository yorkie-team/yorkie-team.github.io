import { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { ExampleLayout } from '@/components';
import { Sidebar, BasicExampleView, ProjectCodes } from '@/components/exampleView';
import type { DirectoryInfo } from '@/utils/exampleFileUtils';

const exampleKey = 'widgets-counter';
const exampleTitle = 'Counter Widget';
const widgetsVersion = process.env.NEXT_PUBLIC_YORKIE_JS_VERSION || '';
const WIDGETS_CODE_URL = 'https://github.com/yorkie-team/yorkie-js-sdk/tree/main/packages/widgets';

// The snippet a site adds to get the widget. The demo panes run the same element, with a daily
// `document-key` so the demo count starts over every day.
const SNIPPET = `<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/@yorkie-js/widgets@${widgetsVersion}/dist/yorkie-js-widgets.js"
></script>

<yorkie-counter api-key="YOUR_PUBLIC_API_KEY"></yorkie-counter>
`;

const FILE_INFO: DirectoryInfo = {
  isFile: false,
  name: exampleKey,
  path: '/',
  children: [
    { isFile: true, isOpen: true, language: 'html', name: 'index.html', path: '/index.html', content: SNIPPET },
  ],
};

const READER_COUNT_WORDS = ['No readers', 'One reader', 'Two readers', 'Three readers', 'Four readers'];

// The panes are readers of one post, not editors, so the line above them says what to try here.
function describeReaders(count: number): string {
  const readers = READER_COUNT_WORDS[count] ?? `${count} readers`;
  if (count === 1) return `${readers} on the post. Add a user to watch the count follow.`;
  return `${readers} on the same post. Reload one and watch the ${count === 2 ? 'other' : 'others'} count it.`;
}

/**
 * One count per day, keyed like the other examples (`<prefix>-YYYYMMDD`, UTC). It is computed once
 * here and passed to every pane, so panes opened across midnight still share a count.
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
  return `/widgets-demo/counter.html?${params.toString()}`;
}

const WidgetsCounterExampleView: NextPage = () => {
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
                  <code>&lt;yorkie-counter&gt;</code> shows a live page-view count and how many people are reading now,
                  with one script tag and a public API key. Each pane is one reader of the same post. Reload a pane: the
                  other counts up live. Reading now follows the open panes, though a closed or reloaded pane can still
                  count for up to half a minute.
                </Sidebar.GuideDescription>
                <Sidebar.GuideDescription>
                  It counts page loads, not unique visitors, and anyone with the public key can change the count, so
                  treat it as a rough signal. This demo count starts over every day. Set it up on your own site with the{' '}
                  <Link href="/docs/sdks/widgets#counter">Widgets guide</Link>.
                </Sidebar.GuideDescription>
                <ProjectCodes files={FILE_INFO} activeFile="/index.html" />
              </Sidebar.TabsPanel>
              <Sidebar.Bottom codeURL={WIDGETS_CODE_URL} />
            </Sidebar.Tabs>
          </Sidebar>
          {iframeURL ? (
            <BasicExampleView iframeURL={iframeURL} describe={describeReaders} />
          ) : (
            <section className="content code_view preview_view" aria-label="Live preview" />
          )}
        </>
      )}
    </ExampleLayout>
  );
};

export default WidgetsCounterExampleView;
