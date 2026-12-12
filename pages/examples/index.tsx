import { Icon, Layout, PageHeader, Popover } from '@/components';
import { EXAMPLE_CODE_URL, ExampleThumbnailImage } from '@/components/exampleView';
import { useState } from 'react';
import type { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  CATEGORIES,
  PLATFORM_ICONS,
  PLATFORM_LABELS,
  listExampleCards,
  usesYorkieReact,
  type CategoryType,
} from '@/codes/examples';

export const CATEGORY_CONFIG = [
  { id: CATEGORIES.ALL, label: 'All examples', icon: 'diamond' },
  { id: CATEGORIES.PRESENCE, label: 'Presence', icon: 'messageSmile' },
  { id: CATEGORIES.EDITOR, label: 'Text Editor', icon: 'textInput' },
  { id: CATEGORIES.CANVAS_TOOL, label: 'Canvas Tool', icon: 'transform' },
  { id: CATEGORIES.PRODUCTIVITY, label: 'Productivity', icon: 'checkCircle' },
  { id: CATEGORIES.REACT, label: 'React Provider', icon: 'reactLogo' },
  { id: CATEGORIES.ANDROID, label: 'Android', icon: 'androidLogo' },
  { id: CATEGORIES.IOS, label: 'iOS', icon: 'appleLogo' },
] as const;

const Examples: NextPage = () => {
  const [mobileFilterOpened, setMobileFilterOpened] = useState(false);
  const router = useRouter();
  const currentCategory = (router.query.category as CategoryType) || CATEGORIES.ALL;

  const cards = listExampleCards(currentCategory);

  const handleCategoryChange = (category: string) => {
    router.push(
      {
        pathname: '/examples',
        query: { category },
      },
      undefined,
      { shallow: true },
    );
  };

  return (
    <Layout className="examples_page">
      <Head>
        <title>Examples · Yorkie</title>
      </Head>
      <PageHeader
        className="examples_header"
        title="Examples built with Yorkie"
        lede="Collaborative apps to try and read. Web examples run live in the page, one pane per user; Android and iOS examples are recordings. Each links to its source code."
        actions={
          <>
            <Link href="/docs/getting-started" className="page_header_link">
              Get started in the docs
            </Link>
            <a href={EXAMPLE_CODE_URL} className="page_header_link" target="_blank" rel="noreferrer">
              Browse the web examples on GitHub
            </a>
          </>
        }
      />
      <div className="content">
        <div className="content_inner">
          <nav className="navigator" aria-label="Example categories">
            <ul className="navigator_list">
              {CATEGORY_CONFIG.map(({ id, label, icon }) => (
                <li key={id} className="navigator_group">
                  <button
                    type="button"
                    className={`navigator_item add_icon ${id === currentCategory ? 'is_active' : ''}`}
                    aria-pressed={id === currentCategory}
                    onClick={() => handleCategoryChange(id)}
                  >
                    <Icon type={icon} />
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="filter">
            <Popover opened={mobileFilterOpened} onChange={setMobileFilterOpened}>
              <ul className="filter_list">
                <li className="filter_item">
                  <Popover.Target>
                    <button type="button" className="btn btn_small filter_desc">
                      <span className="filter_title">Examples:</span>
                      <span className="text">{CATEGORY_CONFIG.find((c) => c.id === currentCategory)?.label}</span>
                      <Icon type="arrow" className="icon_arrow" />
                    </button>
                  </Popover.Target>
                  <Popover.Dropdown>
                    <div className="dropdown">
                      <ul className="dropdown_list">
                        {CATEGORY_CONFIG.map(({ id, label }) => (
                          <li key={id} className="dropdown_item">
                            <button
                              type="button"
                              className="dropdown_menu"
                              aria-pressed={id === currentCategory}
                              onClick={() => {
                                handleCategoryChange(id);
                                setMobileFilterOpened(false);
                              }}
                            >
                              <span className={`icon orange_0 ${id === currentCategory ? 'with-check' : ''}`}>
                                {id === currentCategory && <Icon type="check" />}
                              </span>
                              <span className="dropdown_text">{label}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Popover.Dropdown>
                </li>
              </ul>
            </Popover>
          </div>
          <ul className="grid_list">
            {cards.map(({ key, title, desc, primary, variants }) => (
              <li key={key} className="grid_item">
                <Link href={`/examples/${primary.id}`} className="grid_card">
                  <div className="grid_thumbnail">
                    <ExampleThumbnailImage fileName={primary.thumbnail} alt={`${title} example screenshot`} />
                  </div>
                  <div className="grid_card_info">
                    <strong className="title">{title}</strong>
                    <p className="desc">{desc}</p>
                    <div className="platforms">
                      <span className="blind">Available on</span>
                      <ul className="platforms_list">
                        {variants.map(({ id, platform }) => (
                          <li
                            key={id}
                            className={`platforms_item ${
                              primary.platform !== 'web' && id === primary.id ? 'is_current' : ''
                            }`}
                          >
                            <Icon type={PLATFORM_ICONS[platform]} />
                            {PLATFORM_LABELS[platform]}
                          </li>
                        ))}
                      </ul>
                      {usesYorkieReact(primary) && (
                        <span className="platforms_stack">
                          <span className="blind">Built with</span>
                          <Icon type="reactLogo" />
                          React
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Layout>
  );
};

export default Examples;
