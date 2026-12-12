import { ComponentProps, ReactElement } from 'react';
import Link from 'next/link';
import { Icon } from '@/components';
import { Example, ExamplePlatform, PLATFORM_LABELS, getExampleVariants } from '@/codes/examples';

const PLATFORM_ICONS: Record<ExamplePlatform, ComponentProps<typeof Icon>['type']> = {
  web: 'browser',
  android: 'androidLogo',
  ios: 'appleLogo',
};

// Links the Web, Android and iOS versions of the same example. Each version is
// its own page, so switching is a plain navigation. Ungrouped examples have a
// single variant and render nothing.
export function PlatformSwitcher({ example }: { example: Example | undefined }): ReactElement | null {
  if (!example) return null;
  const variants = getExampleVariants(example);
  if (variants.length < 2) return null;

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
