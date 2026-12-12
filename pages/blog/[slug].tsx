import type { GetStaticPaths, GetStaticProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { MDXRemote, MDXRemoteSerializeResult } from 'next-mdx-remote';
import { serialize } from 'next-mdx-remote/serialize';
import type { MDXComponents } from 'mdx/types';
import remarkGfm from 'remark-gfm';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import { visit } from 'unist-util-visit';
import rehypeImageMeta from '@/utils/rehypeImageMeta';
import { Layout, Image } from '@/components';
import { CustomLink, CustomCodeBlock } from '@/components/docs';
import {
  Scenario,
  HistoryStacks,
  RangeCases,
  SpecSheet,
  OnThisPage,
  PostComments,
  commentsEnabled,
  PostViews,
  viewsEnabled,
  WidgetDemo,
} from '@/components/blog';
import { type BlogMeta, type BlogHeading, getBlogSlugs, getBlogPost, getBlogPosts } from '@/utils/blogUtils';
import { formatBlogDate } from '@/utils/blogDate';

const components: MDXComponents = {
  a: CustomLink,
  pre: (props) => <CustomCodeBlock {...props} />,
  blockquote: (props) => <blockquote className="blog_note" {...props} />,
  img: ({ src, alt, title, width, height }) => (
    <Image src={src!} alt={alt || ''} title={title} width={width as number} height={height as number} />
  ),
  table: (props) => (
    <div className="blog_table">
      <table {...props} />
    </div>
  ),
  Scenario,
  HistoryStacks,
  RangeCases,
  WidgetDemo,
};

export default function BlogPostPage({
  source,
  meta,
  headings,
  others,
}: {
  source: MDXRemoteSerializeResult;
  meta: BlogMeta;
  headings: Array<BlogHeading>;
  others: Array<BlogMeta>;
}) {
  return (
    <Layout className="blog_page">
      <Head>
        <title>{`${meta.title} · Yorkie Blog`}</title>
        <meta name="description" content={meta.description} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={meta.title} />
        <meta property="og:description" content={meta.description} />
      </Head>
      <article className="blog_post">
        <header className="blog_post_head">
          <nav className="blog_crumb" aria-label="Breadcrumb">
            <Link href="/blog" className="blog_crumb_link">
              Blog
            </Link>
            {meta.topic && (
              <>
                <span aria-hidden="true"> / </span>
                <span>{meta.topic}</span>
              </>
            )}
          </nav>
          <div className="blog_post_top">
            <div className="blog_post_intro">
              <h1 className="blog_post_title">{meta.title}</h1>
              <p className="blog_post_lede">{meta.description}</p>
              <p className="blog_post_byline">
                <span>
                  {meta.author} · <time dateTime={meta.date}>{formatBlogDate(meta.date)}</time> · {meta.readingMinutes}{' '}
                  min read
                </span>
                {viewsEnabled && <PostViews slug={meta.slug} />}
              </p>
            </div>
            <SpecSheet spec={meta.spec} />
          </div>
          <OnThisPage headings={headings} variant="inline" />
        </header>
        <div className="blog_post_body">
          <div className="blog_prose">
            <MDXRemote {...source} components={components} />
          </div>
          <aside className="blog_post_aside">
            <OnThisPage headings={headings} />
          </aside>
        </div>
        {commentsEnabled && <PostComments slug={meta.slug} />}
        <footer className="blog_post_foot">
          <Link href="/blog" className="blog_back">
            All posts
          </Link>
          {others.length > 0 && (
            <ul className="blog_more">
              {others.map((post) => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </li>
              ))}
            </ul>
          )}
        </footer>
      </article>
    </Layout>
  );
}

type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Array<HastNode>;
};

function textOf(node: HastNode): string {
  if (node.type === 'text') return node.value || '';
  return (node.children || []).map(textOf).join('');
}

/**
 * Collects the `##` headings for the contents list from the rendered tree,
 * after rehype-slug, so ids and titles match what the page shows: duplicate
 * slugs across levels, inline code and links included.
 */
function rehypeCollectHeadings(headings: Array<BlogHeading>) {
  return () => (tree: HastNode) => {
    visit(tree as any, 'element', (node: HastNode) => {
      const id = node.properties?.id;
      if (node.tagName === 'h2' && typeof id === 'string') headings.push({ id, title: textOf(node) });
    });
  };
}

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const slug = params?.slug as string;
  const { meta, content } = getBlogPost(slug);
  const headings: Array<BlogHeading> = [];
  const source = await serialize(content, {
    mdxOptions: {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        rehypeImageMeta,
        rehypeSlug,
        rehypeCollectHeadings(headings),
        [rehypeAutolinkHeadings, { test: ['h2', 'h3'], behavior: 'wrap' }],
      ],
    },
  });
  const others = getBlogPosts()
    .filter((post) => post.slug !== slug)
    .slice(0, 3);

  return { props: { source, meta, headings, others } };
};

export const getStaticPaths: GetStaticPaths = async () => {
  return {
    paths: getBlogSlugs().map((slug) => ({ params: { slug } })),
    fallback: false,
  };
};
