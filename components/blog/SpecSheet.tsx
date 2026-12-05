import { ReactElement } from 'react';
import Link from 'next/link';
import type { BlogSpec } from '@/utils/blogUtils';

export function SpecSheet({ spec }: { spec: BlogSpec }): ReactElement {
  return (
    <dl className="blog_spec">
      <div className="blog_spec_row is_lead">
        <dt>Problem</dt>
        <dd>{spec.problem}</dd>
      </div>
      <div className="blog_spec_row">
        <dt>We chose</dt>
        <dd>{spec.chose}</dd>
      </div>
      <div className="blog_spec_row">
        <dt>Shipped</dt>
        <dd>{spec.shipped}</dd>
      </div>
      {spec.readNext?.length > 0 && (
        <div className="blog_spec_row">
          <dt>Read next</dt>
          <dd>
            <ul className="blog_spec_links">
              {spec.readNext.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className="blog_spec_link">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      )}
    </dl>
  );
}
