import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import GithubSlugger from 'github-slugger';

const BLOG_PATH = path.join(process.cwd(), 'blog');

export type BlogLink = {
  label: string;
  href: string;
};

/**
 * The spec sheet that opens every post: what the problem was, what we chose,
 * where it shipped, and what to read next. A reader comparing sync engines
 * should be able to judge from these four lines whether the post is for them.
 */
export type BlogSpec = {
  problem: string;
  chose: string;
  shipped: string;
  readNext: Array<BlogLink>;
};

export type BlogMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  topic: string;
  readingMinutes: number;
  spec: BlogSpec;
  phase: string;
};

export type BlogHeading = {
  id: string;
  title: string;
};

const WORDS_PER_MINUTE = 230;

function listPostFiles(): Array<string> {
  if (!fs.existsSync(BLOG_PATH)) return [];
  return fs.readdirSync(BLOG_PATH).filter((file) => /\.mdx$/.test(file));
}

function isPublished(meta: BlogMeta): boolean {
  return process.env.NODE_ENV === 'development' || meta.phase !== 'development';
}

function toMeta(slug: string, data: Record<string, any>, content: string): BlogMeta {
  // Count prose only: code blocks and JSX diagrams are skimmed, not read word by word.
  const prose = content.replace(/```[\s\S]*?```/g, '').replace(/<[^>]+>/g, '');
  const words = prose.split(/\s+/).filter(Boolean).length;

  return {
    slug,
    title: data.title || slug,
    description: data.description || '',
    // gray-matter parses an unquoted YAML date into a Date.
    date: data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || ''),
    author: data.author || 'Yorkie Team',
    topic: data.topic || '',
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    spec: data.spec,
    phase: data.phase || '',
  };
}

export function getBlogSlugs(): Array<string> {
  return listPostFiles()
    .map((file) => file.replace(/\.mdx$/, ''))
    .filter((slug) => isPublished(getBlogPost(slug).meta));
}

export function getBlogPost(slug: string): { meta: BlogMeta; content: string; headings: Array<BlogHeading> } {
  const source = fs.readFileSync(path.join(BLOG_PATH, `${slug}.mdx`));
  const { content, data } = matter(source);

  // The same slugger rehype-slug uses, so the ids match the rendered headings.
  const slugger = new GithubSlugger();
  const headings: Array<BlogHeading> = [];
  let inFence = false;
  for (const line of content.split('\n')) {
    if (line.startsWith('```')) inFence = !inFence;
    if (inFence) continue;
    const match = /^##\s+(.+?)\s*$/.exec(line);
    if (match) {
      const title = match[1].replace(/`/g, '');
      headings.push({ id: slugger.slug(title), title });
    }
  }

  return { meta: toMeta(slug, data, content), content, headings };
}

export function getBlogPosts(): Array<BlogMeta> {
  return listPostFiles()
    .map((file) => getBlogPost(file.replace(/\.mdx$/, '')).meta)
    .filter(isPublished)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}
