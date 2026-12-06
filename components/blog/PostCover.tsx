import type { ReactElement } from 'react';
import Link from 'next/link';
import type { BlogCoverSpec } from '@/utils/blogUtils';
import { CellRow } from './Diagrams';

/**
 * A still from one of the post's figures, shown beside it in the index. The
 * title link already names the post, so this second link to the same place
 * stays out of the tab order and away from screen readers.
 */
export function PostCover({ href, cover }: { href: string; cover: BlogCoverSpec }): ReactElement {
  return (
    <Link href={href} className="blog_cover" tabIndex={-1} aria-hidden="true">
      <span className="blog_cover_plate">
        {cover.rows.map((row) => (
          <CellRow key={row.label} label={row.label} cells={row.cells} animate={false} />
        ))}
      </span>
      <span className="blog_cover_caption">{cover.caption}</span>
    </Link>
  );
}
