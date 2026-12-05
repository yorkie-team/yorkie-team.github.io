import { ReactElement, useEffect, useState } from 'react';
import classNames from 'classnames';
import type { BlogHeading } from '@/utils/blogUtils';

/**
 * The section list of a post. On wide screens it is a rail beside the article
 * and marks the current section: the last heading that has scrolled above the
 * reading line, a third down the window. Below 1200px the rail is hidden and
 * the `inline` variant, a folded list above the article, takes its place.
 */
export function OnThisPage({
  headings,
  variant = 'rail',
}: {
  headings: Array<BlogHeading>;
  variant?: 'rail' | 'inline';
}): ReactElement | null {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? '');

  useEffect(() => {
    if (variant !== 'rail' || headings.length === 0) return;

    const update = () => {
      const line = window.innerHeight / 3;
      let current = headings[0].id;
      for (const { id } of headings) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) current = id;
      }
      setActiveId(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [headings, variant]);

  if (headings.length === 0) return null;

  const list = (
    <ul className="blog_toc_list">
      {headings.map(({ id, title }) => {
        const isActive = variant === 'rail' && id === activeId;
        return (
          <li key={id}>
            <a
              href={`#${id}`}
              className={classNames('blog_toc_link', { is_active: isActive })}
              aria-current={isActive ? 'location' : undefined}
            >
              {title}
            </a>
          </li>
        );
      })}
    </ul>
  );

  if (variant === 'inline') {
    return (
      <details className="blog_toc is_inline">
        <summary className="blog_toc_summary">On this page</summary>
        <nav aria-label="On this page">{list}</nav>
      </details>
    );
  }

  return (
    <nav className="blog_toc" aria-label="On this page">
      <strong className="blog_toc_title">On this page</strong>
      {list}
    </nav>
  );
}
