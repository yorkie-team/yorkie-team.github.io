import type { GetStaticProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import classNames from 'classnames';
import { Layout } from '@/components';
import { PostCover } from '@/components/blog';
import { type BlogMeta, getBlogPosts } from '@/utils/blogUtils';
import { formatBlogDate } from '@/utils/blogDate';

export default function BlogIndexPage({ posts }: { posts: Array<BlogMeta> }) {
  return (
    <Layout className="blog_page">
      <Head>
        <title>Blog · Yorkie</title>
        <meta
          name="description"
          content="Engineering notes from the Yorkie team on the hard parts of real-time collaboration."
        />
      </Head>
      <div className="blog_index">
        <header className="blog_index_head">
          <h1 className="blog_index_title">Blog</h1>
          <p className="blog_index_lede">
            Engineering notes from the Yorkie team: the hard parts of real-time collaboration, the designs that failed,
            and what we shipped instead.
          </p>
        </header>
        <ol className="blog_list">
          {posts.map((post) => (
            <li key={post.slug} className={classNames('blog_list_item', post.cover && 'has_cover')}>
              <div className="blog_list_meta">
                <time dateTime={post.date}>{formatBlogDate(post.date)}</time>
                {post.topic && <span>{post.topic}</span>}
              </div>
              <div className="blog_list_main">
                <h2 className="blog_list_title">
                  <Link href={`/blog/${post.slug}`} className="blog_list_link">
                    {post.title}
                  </Link>
                </h2>
                <p className="blog_list_desc">{post.description}</p>
                <dl className="blog_list_spec">
                  <div>
                    <dt>Problem</dt>
                    <dd>{post.spec.problem}</dd>
                  </div>
                  <div>
                    <dt>We chose</dt>
                    <dd>{post.spec.chose}</dd>
                  </div>
                </dl>
                <span className="blog_list_read">{post.readingMinutes} min read</span>
              </div>
              {post.cover && <PostCover href={`/blog/${post.slug}`} cover={post.cover} />}
            </li>
          ))}
        </ol>
      </div>
    </Layout>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  return { props: { posts: getBlogPosts() } };
};
