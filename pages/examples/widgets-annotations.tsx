import { useEffect, useState } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { ExampleLayout } from '@/components';
import { Sidebar, BasicExampleView, ProjectCodes } from '@/components/exampleView';
import type { DirectoryInfo } from '@/utils/exampleFileUtils';

const exampleKey = 'widgets-annotations';
const exampleTitle = 'Annotations Widget';
const widgetsVersion = process.env.NEXT_PUBLIC_YORKIE_JS_VERSION || '';
const WIDGETS_CODE_URL = 'https://github.com/yorkie-team/yorkie-js-sdk/tree/main/packages/widgets';

// The snippet a site adds to get the widget. The demo panes run the same element over a card of
// their own, with a daily `document-key` like the other examples.
const SNIPPET = `<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/@yorkie-js/widgets@${widgetsVersion}/dist/yorkie-js-widgets.js"
></script>

<yorkie-annotations api-key="YOUR_PUBLIC_API_KEY" area="main"></yorkie-annotations>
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
  if (count === 1) return `${visitors} on the page. Add a user to watch their notes arrive.`;
  return `${visitors} on the same page. Annotate the draft in one and watch the ${count === 2 ? 'other' : 'others'}.`;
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
  return `/widgets-demo/annotations.html?${params.toString()}`;
}

const WidgetsAnnotationsExampleView: NextPage = () => {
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
                  <code>&lt;yorkie-annotations&gt;</code> pins notes to spots of a page: a short text, a sketch drawn
                  over the page, or both. Each pane is one visitor of the same page. Select Annotate in one pane, circle
                  something on the draft, and post a note. The other pane watches the sketch as it is drawn, then gets a
                  numbered marker: open it to replay the sketch, reply, or resolve.
                </Sidebar.GuideDescription>
                <Sidebar.GuideDescription>
                  Everyone trying this example shares one document a day, so you may find notes from others. Set it up
                  on your own site with the <Link href="/docs/sdks/widgets#annotations">Widgets guide</Link>.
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

export default WidgetsAnnotationsExampleView;
