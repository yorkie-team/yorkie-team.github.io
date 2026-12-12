import { ReactElement } from 'react';
import Link from 'next/link';
import { Icon } from '@/components';
import { Example, PLATFORM_ICONS, PLATFORM_LABELS, getExampleVariants, usesYorkieReact } from '@/codes/examples';

// Links the Web, Android and iOS versions of the same example. Each version is
// its own page, so switching is a plain navigation. An ungrouped example has
// nothing to switch to, so it shows its platform as a plain label instead.
// Examples built with Yorkie React add a React label.
export function PlatformSwitcher({ example }: { example: Example | undefined }): ReactElement | null {
  if (!example) return null;
  const variants = getExampleVariants(example);
  const react = usesYorkieReact(example);
  if (variants.length < 2) {
    return (
      <ul className="platform_tags" aria-label="Platform">
        <li className="platform_tag">
          <Icon type={PLATFORM_ICONS[example.platform]} className="platform_tag_icon" />
          {PLATFORM_LABELS[example.platform]}
        </li>
        {react && (
          <li className="platform_tag">
            <Icon type="reactLogo" className="platform_tag_icon" />
            React
          </li>
        )}
      </ul>
    );
  }

  return (
    <nav className="platform_switcher" aria-label="Platform">
      {variants.map((variant) => {
        const isCurrent = variant.id === example.id;
        return (
          <Link
            key={variant.id}
            href={`/examples/${variant.id}`}
            className="platform_switcher_item"
            aria-current={isCurrent ? 'page' : undefined}
          >
            <Icon type={PLATFORM_ICONS[variant.platform]} className="platform_switcher_icon" />
            <span className="platform_switcher_label">{PLATFORM_LABELS[variant.platform]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
