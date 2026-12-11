import { ReactNode } from 'react';
import { prefix } from '@/utils/prefix';

type ThemeImageProps = {
  light: string;
  dark: string;
  alt: string;
  width: number;
  height: number;
  caption?: ReactNode;
};

// A screenshot taken in both themes. The site switches theme with the
// `darkmode` class on <html>, which a <picture> media query cannot see, so
// both images are rendered and CSS hides the one for the other theme. Lazy
// loading keeps the hidden one from being fetched.
export function ThemeImage({ light, dark, alt, width, height, caption }: ThemeImageProps) {
  return (
    <figure className="theme_image">
      {/* Plain <img>: the WebP files are served as authored, without the optimizer step. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="theme_image_light"
        src={`${prefix}${light}`}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="theme_image_dark"
        src={`${prefix}${dark}`}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
      {caption && <figcaption className="caption">{caption}</figcaption>}
    </figure>
  );
}
