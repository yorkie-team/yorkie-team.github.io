import classNames from 'classnames';
import type { ReactNode } from 'react';

type PageHeaderProps = {
  title: ReactNode;
  lede: ReactNode;
  // Calls to action or quiet links under the lede.
  actions?: ReactNode;
  // Real content beside the text on desktop, below it on tablet and mobile.
  aside?: ReactNode;
  className?: string;
};

/**
 * `PageHeader` opens a section or index page. It steps down from the landing
 * page's Shared Document Hero on purpose: a title, one lede, and at most a
 * few actions, so the page's own content starts within the first viewport.
 */
export function PageHeader({ title, lede, actions, aside, className }: PageHeaderProps) {
  return (
    <header className={classNames('page_header', className)}>
      <div className={classNames('page_header_inner', { has_aside: aside })}>
        <div className="page_header_text">
          <h1 className="page_header_title">{title}</h1>
          <p className="page_header_lede">{lede}</p>
          {actions && <div className="page_header_actions">{actions}</div>}
        </div>
        {aside && <div className="page_header_aside">{aside}</div>}
      </div>
    </header>
  );
}
