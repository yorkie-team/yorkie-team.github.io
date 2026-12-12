import { ExampleLayout } from '@/components';
import {
  BasicExampleView,
  COMMON_IGNORE_FILES,
  EXAMPLE_CODE_URL,
  EXAMPLE_PREVIEW_URL,
  ProjectCodes,
  Sidebar,
} from '@/components/exampleView';
import { FILE_INFO } from '@/examples/react-drawing-comment/fileInfo';
import { NextPage } from 'next';
import Head from 'next/head';

const exampleKey = 'react-drawing-comment';
const exampleTitle = 'Drawing Comment';
const DrawingCommentExampleView: NextPage = () => {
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
                  A sketch board where you pin a comment to your drawing, built with{' '}
                  <a href="https://react.dev" className="link" target="_blank" rel="noreferrer">
                    React
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://github.com/yorkie-team/yorkie-js-sdk"
                    className="link"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Yorkie JS SDK
                  </a>
                  . Others open the marker to watch the drawing replay, then reply or resolve the thread. Sketches and
                  comments are saved to the Document, and the stroke you are drawing travels in Presence.
                </Sidebar.GuideDescription>
                <ProjectCodes files={FILE_INFO} activeFile="/src/App.jsx" ignoreFiles={COMMON_IGNORE_FILES} />
              </Sidebar.TabsPanel>
              <Sidebar.Bottom codeURL={EXAMPLE_CODE_URL + exampleKey} />
            </Sidebar.Tabs>
          </Sidebar>
          <BasicExampleView iframeURL={EXAMPLE_PREVIEW_URL + exampleKey} />
        </>
      )}
    </ExampleLayout>
  );
};

export default DrawingCommentExampleView;
