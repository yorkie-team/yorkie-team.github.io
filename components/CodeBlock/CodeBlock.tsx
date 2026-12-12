import { ReactNode, RefObject, useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { CopyButton, Button, Icon } from '@/components';
import { PrismCodeProps, PrismCode } from './PrismCode';

export function CodeBlock({ withCopyButton, ...restProps }: { withCopyButton?: boolean } & PrismCodeProps) {
  if (withCopyButton) {
    return <CodeBlockWithCopy {...restProps} />;
  }

  return (
    <div className="codeblock">
      <PrismCode {...restProps} />
    </div>
  );
}

function CodeBlockWithCopy(props: PrismCodeProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const hasGutter = useCopyButtonGutter(boxRef);
  return (
    <div className={classNames('codeblock_box', { has_gutter: hasGutter })} ref={boxRef}>
      <div className="codeblock">
        <PrismCode {...props} />
      </div>
      <CopyButtonBox value={props.code} />
    </div>
  );
}

// Reports whether the first two lines (the rows beside the copy button)
// reach under it, so the block needs a top gutter. Horizontal-only check,
// so adding the gutter does not flip the result.
function useCopyButtonGutter(boxRef: RefObject<HTMLDivElement>) {
  const [hasGutter, setHasGutter] = useState(false);
  useEffect(() => {
    const box = boxRef.current;
    const scroller = box?.querySelector<HTMLElement>('.codeblock');
    const button = box?.querySelector<HTMLElement>('.btn_area');
    if (!box || !scroller || !button) return;

    const update = () => {
      const buttonLeft = button.getBoundingClientRect().left;
      const range = document.createRange();
      const overlaps = Array.from(box.querySelectorAll('.token-line .line-content'))
        .slice(0, 2)
        .some((line) => {
          range.selectNodeContents(line);
          // Line end at scrollLeft 0, the worst case.
          return range.getBoundingClientRect().right + scroller.scrollLeft > buttonLeft - 4;
        });
      setHasGutter(overlaps);
    };

    update();
    document.fonts?.ready.then(update);
    const observer = new ResizeObserver(update);
    observer.observe(box);
    return () => observer.disconnect();
  }, [boxRef]);
  return hasGutter;
}

function CopyButtonBox({ value, timeout = 1000 }: { value: string; timeout?: number }) {
  return (
    <div className="btn_area">
      <CopyButton value={value} timeout={timeout}>
        {({ copied, copy }) => (
          <>
            <Button icon={<Icon type="copy" />} outline onClick={copy} title="Copy to clipboard" aria-label="Copy to clipboard" />
            {copied && (
              <div className="toast_box shadow_l">
                <Icon type="check" />
                Copied
              </div>
            )}
            <span className="blind" role="status" aria-live="polite">
              {copied ? 'Copied' : ''}
            </span>
          </>
        )}
      </CopyButton>
    </div>
  );
}

function Wrapper({ children }: { children: ReactNode }) {
  return <div className="codeblock_content">{children}</div>;
}

function ContentWrapper({ children }: { children: ReactNode }) {
  return <div className="codeblock_wrap">{children}</div>;
}

CodeBlock.Wrapper = Wrapper;
CodeBlock.ContentWrapper = ContentWrapper;
