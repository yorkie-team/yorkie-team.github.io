import { useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import classNames from 'classnames';
import { Button, Icon, Layout, CodeBlock, CodeBlockHeader, Image, PageHeader } from '@/components';
import { StateSharingDetailMotion, FlexibleDocumentMotion, PresenceMotion, ChannelMotion } from '@/components/motions';
import { ArchitectureDiagram, DashboardShowcase } from '@/components/illustrations';
import { DOCUMENT_CODE, PRESENCE_CODE, CHANNEL_CODE } from '@/codes/document';

// The install snippet from the Widgets docs, pinned to the SDK version the site builds with.
// One script defines all four elements.
const WIDGETS_CODE = `<script
  type="module"
  src="https://cdn.jsdelivr.net/npm/@yorkie-js/widgets@${process.env.NEXT_PUBLIC_YORKIE_JS_VERSION}/dist/yorkie-js-widgets.js"
></script>

<yorkie-presence api-key="YOUR_PUBLIC_API_KEY" cursors></yorkie-presence>
<yorkie-counter api-key="YOUR_PUBLIC_API_KEY"></yorkie-counter>
<yorkie-comments api-key="YOUR_PUBLIC_API_KEY"></yorkie-comments>
<yorkie-annotations api-key="YOUR_PUBLIC_API_KEY" area="main"></yorkie-annotations>`;

// What this page covers, in page order. Each description restates its section's own copy.
const PRODUCT_TOC: Array<{ term: string; href: string; desc: string; peers?: boolean }> = [
  { term: 'Document', href: '#flexible-database', desc: 'JSON-like data for complex app models' },
  { term: 'Presence', href: '#collaboration-awareness', desc: 'The status of users editing a document', peers: true },
  { term: 'Channel', href: '#channel', desc: 'Lightweight messages, not persisted' },
  { term: 'Widgets', href: '#widgets', desc: 'Live features for static pages' },
  { term: 'Dashboard', href: '#dashboard', desc: 'Browse and monitor project documents' },
  { term: 'Self-hosted server', href: '#self-hosted-server', desc: 'Run the open-source server yourself' },
];

const Products: NextPage = () => {
  const [documentType, setDocumentType] = useState<keyof typeof DOCUMENT_CODE>('common');
  const [presenceType, setPresenceType] = useState<keyof typeof PRESENCE_CODE>('update');
  const [channelType, setChannelType] = useState<keyof typeof CHANNEL_CODE>('presence');
  return (
    <Layout className="product_page">
      <Head>
        <title>Products · Yorkie</title>
      </Head>
      <PageHeader
        className="product_header"
        title="The building blocks of a collaborative app"
        lede="Sync a JSON-like Document, share Presence, and broadcast over Channels from the JavaScript, React, Android, and iOS SDKs. Run it on Yorkie Cloud and manage it in the Dashboard, or host the open-source server yourself."
        actions={
          <>
            <Button
              as="a"
              href={`${process.env.NEXT_PUBLIC_DASHBOARD_PATH}`}
              className="orange_0 btn_start"
              icon={<Icon type="star" />}
            >
              Start for free
            </Button>
            <Button as="link" href="/docs" outline className="product_header_docs" icon={<Icon type="book" />}>
              Read the docs
            </Button>
            <Link href="/docs/self-hosted-server" className="page_header_link">
              Self-host the server
            </Link>
          </>
        }
        aside={
          <nav aria-label="On this page">
            <dl className="product_toc">
              {PRODUCT_TOC.map(({ term, href, desc, peers }) => (
                <div className="product_toc_row" key={href}>
                  <dt className="product_toc_term">
                    <a href={href}>{term}</a>
                    {peers && (
                      <span className="product_toc_peers" aria-hidden="true">
                        <span className="peer peer_blue" />
                        <span className="peer peer_purple" />
                        <span className="peer peer_green" />
                      </span>
                    )}
                  </dt>
                  <dd className="product_toc_desc">{desc}</dd>
                </div>
              ))}
            </dl>
          </nav>
        }
      />
      <div className="content">
        <section className="section">
          <div className="section_title_wrap">
            <h2 className="section_title" id="document-and-presence">
              <a href="#document-and-presence">
                Turn anything <br />
                into multiplayer.
              </a>
            </h2>
            <p className="section_desc">
              Yorkie allows you to build multiplayer products without the need for database configuration and conflict
              management. This saves time and money.
            </p>
          </div>
          <div className="section_content conflict_free">
            <strong className="sub_title" id="conflict-free-state-sharing">
              Conflict-free state sharing
            </strong>
            <p className="sub_desc">
              Yorkie implements real-time collaboration based on the Conflict-free Replicated Data Type(CRDT) algorithm.
              CRDTs offer a clean and reliable way to resolve conflicts when editing concurrent data, unlike Operational
              Transformation(OT) algorithms which can be complex and may not always ensure convergence. Yorkie&apos;s
              use of the well-proven CRDT algorithm ensures reliable services.
            </p>
            <div className="img_box">
              <StateSharingDetailMotion />
            </div>
          </div>
          <div className="section_content">
            <strong className="sub_title" id="flexible-database">
              <a href="#flexible-database">Document</a>
            </strong>
            <p className="sub_desc">
              Yorkie provides a general-purpose JSON-like{' '}
              <Link href="/docs/sdks/js-sdk#document" className="link">
                Document
              </Link>{' '}
              to enable complex application models, while some CRDT libraries only offer basic data types.
            </p>
            <div className="db_content">
              <CodeBlock.Wrapper>
                <CodeBlockHeader>
                  <CodeBlockHeader.LeftBox>
                    <button
                      type="button"
                      className={classNames('btn_item', { is_active: documentType === 'common' })}
                      aria-pressed={documentType === 'common'}
                      onClick={() => {
                        setDocumentType('common');
                      }}
                    >
                      Common
                    </button>
                    <button
                      type="button"
                      className={classNames('btn_item', { is_active: documentType === 'text' })}
                      aria-pressed={documentType === 'text'}
                      onClick={() => {
                        setDocumentType('text');
                      }}
                    >
                      Text
                    </button>
                    <button
                      type="button"
                      className={classNames('btn_item', { is_active: documentType === 'counter' })}
                      aria-pressed={documentType === 'counter'}
                      onClick={() => {
                        setDocumentType('counter');
                      }}
                    >
                      Counter
                    </button>
                  </CodeBlockHeader.LeftBox>
                  <CodeBlockHeader.RightBox>
                    <CodeBlockHeader.CopyButton value={DOCUMENT_CODE[documentType]} />
                  </CodeBlockHeader.RightBox>
                </CodeBlockHeader>
                <CodeBlock code={DOCUMENT_CODE[documentType]} language="javascript" withLineNumbers />
              </CodeBlock.Wrapper>
              <div className="img_box">
                <FlexibleDocumentMotion type={documentType} />
              </div>
            </div>
          </div>
          <div className="section_content">
            <strong className="sub_title" id="collaboration-awareness">
              <a href="#collaboration-awareness">Presence</a>
            </strong>
            <p className="sub_desc">
              You can build a sense of presence by tracking the status of users who are editing the same document with{' '}
              <Link href="/docs/sdks/js-sdk#presence" className="link">
                Presence
              </Link>
              .
            </p>
            <div className="db_content">
              <CodeBlock.Wrapper>
                <CodeBlockHeader>
                  <CodeBlockHeader.LeftBox>
                    <button
                      type="button"
                      className={classNames('btn_item', { is_active: presenceType === 'update' })}
                      aria-pressed={presenceType === 'update'}
                      onClick={() => {
                        setPresenceType('update');
                      }}
                    >
                      Update
                    </button>
                    <button
                      type="button"
                      className={classNames('btn_item', { is_active: presenceType === 'watch' })}
                      aria-pressed={presenceType === 'watch'}
                      onClick={() => {
                        setPresenceType('watch');
                      }}
                    >
                      Watch
                    </button>
                  </CodeBlockHeader.LeftBox>
                  <CodeBlockHeader.RightBox>
                    <CodeBlockHeader.CopyButton value={PRESENCE_CODE[presenceType]} />
                  </CodeBlockHeader.RightBox>
                </CodeBlockHeader>
                <CodeBlock code={PRESENCE_CODE[presenceType]} language="javascript" withLineNumbers />
              </CodeBlock.Wrapper>
              <div className="img_box">
                <PresenceMotion type={presenceType} />
              </div>
            </div>
          </div>
          <div className="section_content">
            <strong className="sub_title" id="channel">
              <a href="#channel">Channel</a>
            </strong>
            <p className="sub_desc">
              <Link href="/docs/sdks/js-sdk#channel" className="link">
                Channel
              </Link>{' '}
              provides lightweight real-time communication without database persistence. Perfect for tracking online
              users, broadcasting messages, and handling ephemeral real-time data like chat messages or live
              notifications.
            </p>
            <div className="db_content">
              <CodeBlock.Wrapper>
                <CodeBlockHeader>
                  <CodeBlockHeader.LeftBox>
                    <button
                      type="button"
                      className={classNames('btn_item', { is_active: channelType === 'presence' })}
                      aria-pressed={channelType === 'presence'}
                      onClick={() => {
                        setChannelType('presence');
                      }}
                    >
                      Presence
                    </button>
                    <button
                      type="button"
                      className={classNames('btn_item', { is_active: channelType === 'broadcast' })}
                      aria-pressed={channelType === 'broadcast'}
                      onClick={() => {
                        setChannelType('broadcast');
                      }}
                    >
                      Broadcast
                    </button>
                  </CodeBlockHeader.LeftBox>
                  <CodeBlockHeader.RightBox>
                    <CodeBlockHeader.CopyButton value={CHANNEL_CODE[channelType]} />
                  </CodeBlockHeader.RightBox>
                </CodeBlockHeader>
                <CodeBlock code={CHANNEL_CODE[channelType]} language="javascript" withLineNumbers />
              </CodeBlock.Wrapper>
              <div className="img_box">
                <ChannelMotion type={channelType} />
              </div>
            </div>
          </div>
          <div className="section_content">
            <strong className="sub_title" id="more-features">
              <a href="#more-features">More features of Yorkie SDK</a>
            </strong>
            <ul className="product_card_list">
              <li className="product_card_item">
                <strong className="product_card_title">SDKs for Mobile &amp; Web</strong>
                <p className="product_card_desc">
                  Yorkie SDKs support development for{' '}
                  <Link href="/docs/sdks/ios-sdk" className="link">
                    iOS
                  </Link>
                  ,{' '}
                  <Link href="/docs/sdks/android-sdk" className="link">
                    Android
                  </Link>{' '}
                  and{' '}
                  <Link href="/docs/sdks/js-sdk" className="link">
                    Web
                  </Link>{' '}
                  applications.
                </p>
              </li>
              <li className="product_card_item">
                <strong className="product_card_title">Size optimization</strong>
                <p className="product_card_desc">
                  Yorkie uses{' '}
                  <a
                    href="https://github.com/yorkie-team/yorkie/blob/main/docs/design/garbage-collection.md"
                    className="link"
                  >
                    Garbage Collection
                  </a>{' '}
                  and{' '}
                  <a href="https://en.wikipedia.org/wiki/Lamport_timestamp" className="link">
                    Lamport timestamps
                  </a>{' '}
                  to reduce the size of documents.
                </p>
              </li>
              <li className="product_card_item">
                <strong className="product_card_title">Security</strong>
                <p className="product_card_desc">
                  <Link href="/docs/advanced/security#auth-webhook" className="link">
                    Auth Webhook
                  </Link>{' '}
                  allows users to verify the authorization of clients to access documents from an external service.
                </p>
              </li>
            </ul>
          </div>
        </section>
        <section className="section">
          <div className="section_title_wrap">
            <h2 className="section_title" id="widgets">
              <a href="#widgets">
                No app yet?
                <br />
                Start with a widget.
              </a>
            </h2>
            <p className="section_desc">
              Widgets are drop-in elements that add live features to static pages, such as plain HTML, Hugo, Jekyll,
              Astro, or GitHub Pages sites. One script tag and a public API key, no backend of your own.
            </p>
          </div>
          <div className="section_content widgets_content">
            <div className="widgets_text">
              <strong className="sub_title" id="yorkie-comments">
                <a href="#yorkie-comments">
                  <code>&lt;yorkie-comments&gt;</code>, <code>&lt;yorkie-counter&gt;</code>,{' '}
                  <code>&lt;yorkie-presence&gt;</code>, and <code>&lt;yorkie-annotations&gt;</code>
                </a>
              </strong>
              <p className="sub_desc">
                A live comment thread with reactions, a page-view counter small enough for a post&apos;s meta line, a
                strip of who is here now that can show their cursors over the page, and notes with sketches pinned to a
                spot of the page for reviewing a draft together. Visitors take part without signing up. Comments and the
                counter run on every post of the{' '}
                <Link href="/blog" className="link">
                  Yorkie blog
                </Link>
                .
              </p>
              <CodeBlock.Wrapper>
                <CodeBlockHeader>
                  <CodeBlockHeader.LeftBox>
                    <span className="desc">index.html</span>
                  </CodeBlockHeader.LeftBox>
                  <CodeBlockHeader.RightBox>
                    <CodeBlockHeader.CopyButton value={WIDGETS_CODE} />
                  </CodeBlockHeader.RightBox>
                </CodeBlockHeader>
                <CodeBlock code={WIDGETS_CODE} language="markup" withLineNumbers />
              </CodeBlock.Wrapper>
              <Button.Box>
                <Button as="link" href="/docs/sdks/widgets" className="gray800" icon={<Icon type="book" />}>
                  Read the Widgets docs
                </Button>
              </Button.Box>
              <p className="widgets_try">
                Try them live:{' '}
                <Link href="/examples/widgets-comments" className="link">
                  comments
                </Link>
                ,{' '}
                <Link href="/examples/widgets-counter" className="link">
                  the counter
                </Link>
                ,{' '}
                <Link href="/examples/widgets-presence" className="link">
                  presence
                </Link>
                , and{' '}
                <Link href="/examples/widgets-annotations" className="link">
                  annotations
                </Link>
                .
              </p>
            </div>
            <div className="widgets_media">
              <Image
                src="/assets/images/showcase/widgets.webp"
                width={1200}
                height={800}
                alt="Two browser windows open the same blog post, each showing the live comment thread under it."
              />
            </div>
          </div>
        </section>
        <section className="section">
          <div className="section_title_wrap">
            <h2 className="section_title" id="dashboard">
              <a href="#dashboard">
                Real-time monitoring
                <br />
                anytime, anywhere.
              </a>
            </h2>
            <p className="section_desc">
              Dashboard lets project members browse the documents stored in a project and monitor them in real time.
            </p>
          </div>
          <strong className="sub_big_title">
            <Icon type="cloud" />
            Dashboard
          </strong>
          <p className="sub_big_desc">
            Dashboard in Cloud is accessible from any device without the need for installation.
          </p>
          <DashboardShowcase />
        </section>
        <section className="section">
          <div className="section_title_wrap">
            <h2 className="section_title" id="self-hosted-server">
              <a href="#self-hosted-server">
                Build your own
                <br />
                Cluster
              </a>
            </h2>
            <p className="section_desc">
              If needed, Yorkie open source packages allow you to build self-hosted server locally.
            </p>
          </div>
          <div className="package_group">
            <div className="sub_title_wrap">
              <strong className="sub_big_title">
                <Icon type="package" />
                Yorkie open-source package
              </strong>
            </div>
            <Link href="/docs/self-hosted-server" className="btn gray800">
              <Icon type="book" />
              <span className="text">How to build self-hosted server</span>
            </Link>
            <p className="sub_big_desc">
              Yorkie open-source package includes SDKs, a server, and a database, making it easy to implement the
              co-editing feature.
            </p>
            <div className="img_box">
              <ArchitectureDiagram />
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default Products;
