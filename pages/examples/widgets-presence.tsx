import { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { ExampleLayout } from '@/components';
import { Sidebar, BasicExampleView, ProjectCodes } from '@/components/exampleView';
import type { DirectoryInfo } from '@/utils/exampleFileUtils';

const exampleKey = 'widgets-presence';
const exampleTitle = 'Presence Widget';
const widgetsVersion = process.env.NEXT_PUBLIC_YORKIE_JS_VERSION || '';
const WIDGETS_CODE_URL = 'https://github.com/yorkie-team/yorkie-js-sdk/tree/main/packages/widgets';

// The snippet a site adds to get the widget. The demo panes run the same element over a card of
// their own, with a daily `document-key` like the other examples.
const SNIPPET = `<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/@yorkie-js/widgets@${widgetsVersion}/dist/yorkie-js-widgets.js"
></script>

<yorkie-presence api-key="YOUR_PUBLIC_API_KEY" cursors ink area="main"></yorkie-presence>
`;

const FILE_INFO: DirectoryInfo = {
  isFile: false,
  name: exampleKey,
  path: '/',
  children: [
    { isFile: true, isOpen: true, language: 'html', name: 'index.html', path: '/index.html', content: SNIPPET },
  ],
};

const VISITOR_COUNT_WORDS = ['No visitors', 'One visitor', 'Two visitors', 'Three visitors', 'Four visitors'];

// The panes are visitors of one page, not editors, so the line above them says what to try here.
function describeVisitors(count: number): string {
  const visitors = VISITOR_COUNT_WORDS[count] ?? `${count} visitors`;
  if (count === 1) return `${visitors} on the page. Add a user to see their cursor.`;
  return `${visitors} on the same page. Move the mouse over the card in one and watch the ${count === 2 ? 'other' : 'others'}.`;
}

/**
 * One room per day, keyed like the other examples (`<prefix>-YYYYMMDD`, UTC). It is computed once
 * here and passed to every pane, so panes opened across midnight still share a room.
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
  return `/widgets-demo/presence.html?${params.toString()}`;
}

const WidgetsPresenceExampleView: NextPage = () => {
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
                  <code>&lt;yorkie-presence&gt;</code> shows who is on the page right now, and with <code>cursors</code>{' '}
                  and <code>ink</code> it adds live cursors and short strokes that fade. Each pane is one visitor of the
                  same page. Move the mouse over the card in one pane and watch its cursor glide in the other. Then
                  select Draw on the strip and circle a cover.
                </Sidebar.GuideDescription>
                <Sidebar.GuideDescription>
                  Names are random, and nothing is saved: strokes fade within seconds and cursors leave with the
                  visitor. Set it up on your own site with the{' '}
                  <Link href="/docs/sdks/widgets#presence">Widgets guide</Link>.
                </Sidebar.GuideDescription>
                <ProjectCodes files={FILE_INFO} activeFile="/index.html" />
              </Sidebar.TabsPanel>
              <Sidebar.Bottom codeURL={WIDGETS_CODE_URL} />
            </Sidebar.Tabs>
          </Sidebar>
          {iframeURL ? (
            <BasicExampleView iframeURL={iframeURL} describe={describeVisitors} />
          ) : (
            <section className="content code_view preview_view" aria-label="Live preview" />
          )}
        </>
      )}
    </ExampleLayout>
  );
};

export default WidgetsPresenceExampleView;
