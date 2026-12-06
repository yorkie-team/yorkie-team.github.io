import { ReactElement, ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import classNames from 'classnames';

/**
 * Diagrams for blog posts. They are drawn from text cells on the page's own
 * paper, so they follow the light and dark themes and stay selectable. Peer
 * hues mean people, as everywhere on the site: blue is Client A, purple is
 * Client B.
 *
 * Most figures are scenarios: a few steps the reader moves through with Back,
 * Next or Play. Cells that survive a step slide to their new place and new
 * cells fade in, so the reader sees what changed rather than comparing two
 * pictures. With reduced motion the steps still change, without movement.
 */

type Peer = 'a' | 'b';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/* ---------- Figure frame and step controls ---------- */

function Figure({ n, caption, children }: { n: number; caption: ReactNode; children: ReactNode }): ReactElement {
  return (
    <figure className="blog_figure">
      <div className="blog_figure_body">{children}</div>
      <figcaption className="blog_figure_caption">
        <span className="blog_figure_number">Figure {n}.</span> {caption}
      </figcaption>
    </figure>
  );
}

const PLAY_INTERVAL_MS = 2200;

function useStepper(count: number) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    if (step >= count - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setStep((s) => Math.min(s + 1, count - 1)), PLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [playing, step, count]);

  return {
    step,
    playing,
    go: (next: number) => {
      setPlaying(false);
      setStep(Math.max(0, Math.min(count - 1, next)));
    },
    togglePlay: () => {
      if (playing) {
        setPlaying(false);
        return;
      }
      // Play from the start when the last step is showing.
      if (step >= count - 1) setStep(0);
      setPlaying(true);
    },
  };
}

function StepControls({
  titles,
  stepper,
}: {
  titles: Array<string>;
  stepper: ReturnType<typeof useStepper>;
}): ReactElement {
  const { step, playing, go, togglePlay } = stepper;
  const atStart = step === 0;
  const atEnd = step === titles.length - 1;
  // aria-disabled rather than disabled, so focus stays on the button at either end.
  return (
    <div className="blog_stepper">
      <div className="blog_stepper_dots">
        {titles.map((title, index) => (
          <button
            key={index}
            type="button"
            className={classNames('blog_stepper_dot', { is_active: index === step, is_done: index < step })}
            aria-label={`Step ${index + 1}: ${title}`}
            aria-current={index === step ? 'step' : undefined}
            onClick={() => go(index)}
          />
        ))}
        <span className="blog_stepper_count" aria-hidden="true">
          {step + 1} / {titles.length}
        </span>
      </div>
      <div className="blog_stepper_buttons">
        <button
          type="button"
          className="blog_stepper_button"
          onClick={() => !atStart && go(step - 1)}
          aria-disabled={atStart}
        >
          Back
        </button>
        <button type="button" className="blog_stepper_button" onClick={togglePlay}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="blog_stepper_button is_primary"
          onClick={() => !atEnd && go(step + 1)}
          aria-disabled={atEnd}
        >
          Next
        </button>
      </div>
    </div>
  );
}

function StepHead({ index, count, title, note }: { index: number; count: number; title: string; note?: string }) {
  return (
    <div className="blog_step_head" aria-live="polite">
      <span className="blog_step_title">
        <span className="blind">
          Step {index + 1} of {count}:{' '}
        </span>
        {title}
      </span>
      {note && <span className="blog_step_note">{note}</span>}
    </div>
  );
}

/* ---------- Cells ---------- */

type Cell = {
  key: string;
  char: string;
  removed: boolean;
  wrong: boolean;
  gap: boolean;
  peer?: Peer;
  id?: string;
  newId?: boolean;
};

const TOKEN = /^(.)([~!]*)(?:@([ab]))?(?:#(\w+))?$/;

/**
 * Parses a row of cells. Tokens are separated by spaces. Each token is one
 * character, then flags: `~` removed (a tombstone), `!` should not be there,
 * then `@a` or `@b` for a peer (on a live cell the writer, on a tombstone the
 * deleter), then `#name` to give the cell an identity of its own. A lone `_`
 * is a slot GC has cleaned up.
 *
 * A cell keeps its key from step to step, so it can slide instead of being
 * redrawn: its id when the row has ids, otherwise its `#name`, otherwise the
 * character and how many times it has appeared so far in the row.
 */
function parseCells(cells: string, ids?: Array<string>): Array<Cell> {
  const seen: Record<string, number> = {};
  return cells
    .trim()
    .split(/\s+/)
    .map((token, index) => {
      const rawId = ids?.[index] || '';
      const id = rawId.replace(/^!/, '');
      if (token === '_') {
        seen._ = (seen._ || 0) + 1;
        return { key: id || `_${seen._}`, char: '', removed: false, wrong: false, gap: true, id };
      }
      const match = TOKEN.exec(token);
      const [, char, flags = '', peer, name] = match || [token, token];
      seen[char] = (seen[char] || 0) + 1;
      return {
        key: id || (name ? `${char}#${name}` : `${char}${seen[char]}`),
        char,
        removed: flags.includes('~'),
        wrong: flags.includes('!'),
        gap: false,
        peer: peer as Peer | undefined,
        id,
        newId: rawId.startsWith('!'),
      };
    });
}

function describeCell(cell: Cell): string {
  if (cell.gap) return 'cleaned up';
  const notes = [cell.removed && 'deleted', cell.wrong && 'should not be there'].filter(Boolean);
  return notes.length ? `${cell.char} (${notes.join(', ')})` : cell.char;
}

export type RowSpec = {
  label?: string;
  peer?: Peer;
  cells: string;
  ids?: Array<string>;
  note?: string;
};

/**
 * One row of cells. Between renders it slides surviving cells from where they
 * were to where they are (a FLIP animation), and fades new cells in.
 */
export function CellRow({ label, peer, cells, ids, note, animate }: RowSpec & { animate: boolean }): ReactElement {
  const parsed = parseCells(cells, ids);
  const nodes = useRef(new Map<string, HTMLSpanElement>());
  const lastLeft = useRef(new Map<string, number>());
  const mounted = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const previous = lastLeft.current;
    const next = new Map<string, number>();
    nodes.current.forEach((node, key) => {
      const left = node.getBoundingClientRect().left;
      next.set(key, left);
      if (!animate || !mounted.current || typeof node.animate !== 'function') return;
      const before = previous.get(key);
      if (before === undefined) {
        node.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], {
          duration: 360,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        });
      } else if (Math.abs(before - left) > 0.5) {
        node.animate([{ transform: `translateX(${before - left}px)` }, { transform: 'none' }], {
          duration: 480,
          easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        });
      }
    });
    lastLeft.current = next;
    mounted.current = true;
  });

  const description = `${label ? `${label}: ` : ''}${parsed.map(describeCell).join(' ')}`;

  return (
    <div className="blog_cells">
      {label && (
        <span className={classNames('blog_cells_label', peer && `is_peer_${peer}`)} aria-hidden="true">
          {label}
        </span>
      )}
      <span className="blog_cells_track" role="img" aria-label={description}>
        {parsed.map((cell) => (
          <span
            key={cell.key}
            className="blog_cell"
            ref={(node) => {
              if (node) nodes.current.set(cell.key, node);
              else nodes.current.delete(cell.key);
            }}
          >
            <span
              className={classNames('blog_cell_face', {
                is_removed: cell.removed,
                is_wrong: cell.wrong,
                is_gap: cell.gap,
                [`is_peer_${cell.peer}`]: cell.peer,
              })}
            >
              {cell.char}
            </span>
            {ids && <span className={classNames('blog_cell_id', { is_new: cell.newId })}>{cell.id}</span>}
          </span>
        ))}
      </span>
      {note && <span className="blog_cells_note">{note}</span>}
    </div>
  );
}

/* ---------- Legend ---------- */

type LegendItem = 'removed' | 'removedBoth' | 'wrong' | 'a' | 'b' | 'removedA' | 'removedB' | 'gap';

const LEGEND_LABELS: Record<LegendItem, string> = {
  a: 'Typed by Client A',
  b: 'Typed by Client B',
  removedA: 'Deleted by Client A',
  removedB: 'Deleted by Client B',
  removed: 'Deleted',
  removedBoth: 'Deleted by both',
  gap: 'Cleaned up by GC',
  wrong: 'Should not be there',
};

function Legend({ items }: { items: Array<LegendItem> }): ReactElement {
  return (
    <ul className="blog_legend">
      {items.map((item) => (
        <li key={item} className="blog_legend_item">
          <span
            aria-hidden="true"
            className={classNames('blog_cell_face', 'is_swatch', {
              is_removed: item.startsWith('removed'),
              is_wrong: item === 'wrong',
              is_gap: item === 'gap',
              is_peer_a: item === 'a' || item === 'removedA',
              is_peer_b: item === 'b' || item === 'removedB',
            })}
          />
          {LEGEND_LABELS[item]}
        </li>
      ))}
    </ul>
  );
}

/* ---------- Scenario: rows of cells, step by step ---------- */

type LedgerSpec = {
  node: string;
  entries: Array<{ kind: 'delete' | 'cancel'; peer: Peer; text: string; cancelled?: boolean }>;
  verdict?: string;
};

export type ScenarioStep = {
  title: string;
  note?: string;
  rows: Array<RowSpec>;
  ledger?: LedgerSpec;
};

export function Scenario({
  n,
  caption,
  steps,
  legend,
}: {
  n: number;
  caption: ReactNode;
  steps: Array<ScenarioStep>;
  legend?: Array<LegendItem>;
}): ReactElement {
  const stepper = useStepper(steps.length);
  const reduced = usePrefersReducedMotion();
  const current = steps[stepper.step];
  const hasLedger = steps.some((s) => s.ledger);
  // Reserve room for the tallest step so the controls do not jump.
  const rowCount = Math.max(...steps.map((s) => s.rows.length));
  const hasIds = steps.some((s) => s.rows.some((r) => r.ids));

  return (
    <Figure n={n} caption={caption}>
      <StepHead index={stepper.step} count={steps.length} title={current.title} note={current.note} />
      <div className={classNames('blog_scenario', { has_ledger: hasLedger })}>
        <div
          className={classNames('blog_scenario_rows', { has_ids: hasIds })}
          style={{ ['--rows' as string]: rowCount }}
        >
          {/* Rows keep their identity by label, so the same row animates across steps. */}
          {current.rows.map((row, index) => (
            <CellRow key={row.label || `row${index}`} {...row} animate={!reduced} />
          ))}
        </div>
        {hasLedger && <Ledger spec={current.ledger} />}
      </div>
      {legend && <Legend items={legend} />}
      <StepControls titles={steps.map((s) => s.title)} stepper={stepper} />
    </Figure>
  );
}

function Ledger({ spec }: { spec?: LedgerSpec }): ReactElement {
  if (!spec) {
    return (
      <div className="blog_ledger">
        <div className="blog_ledger_head">Record</div>
        <p className="blog_ledger_empty">Shown once both deletions arrive.</p>
      </div>
    );
  }
  return (
    <div className="blog_ledger">
      <div className="blog_ledger_head">
        Record for <span className="blog_cell_face is_inline">{spec.node}</span>
      </div>
      {spec.entries.length > 0 && (
        <ul className="blog_ledger_list">
          {spec.entries.map((entry) => (
            <li key={entry.text} className={classNames('blog_ledger_entry', { is_cancelled: entry.cancelled })}>
              <span className={classNames('blog_ledger_kind', `is_peer_${entry.peer}`)}>
                {entry.kind === 'delete' ? 'Delete' : 'Undo'}
              </span>
              <span className="blog_ledger_text">{entry.text}</span>
            </li>
          ))}
        </ul>
      )}
      {spec.verdict && <div className="blog_ledger_verdict">{spec.verdict}</div>}
    </div>
  );
}

/* ---------- History stacks, step by step ---------- */

type StackEntry = { code: string; label: string };

type StackStep = {
  title: string;
  note?: string;
  text: string;
  undo: Array<StackEntry>;
  redo: Array<StackEntry>;
};

function Stack({ title, entries }: { title: string; entries: Array<StackEntry> }) {
  return (
    <div className="blog_stack">
      <div className="blog_stack_title">{title}</div>
      <ol className="blog_stack_list">
        {entries.length === 0 && <li className="blog_stack_entry is_empty">Empty</li>}
        {entries.map((entry) => (
          <li key={entry.code} className="blog_stack_entry">
            <code>{entry.code}</code>
            <span>{entry.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HistoryStacks({
  n,
  caption,
  steps,
}: {
  n: number;
  caption: ReactNode;
  steps: Array<StackStep>;
}): ReactElement {
  const stepper = useStepper(steps.length);
  const current = steps[stepper.step];
  return (
    <Figure n={n} caption={caption}>
      <StepHead index={stepper.step} count={steps.length} title={current.title} note={current.note} />
      <div className="blog_stacks_text">
        <span className="blog_stacks_text_label">Document</span>
        <code>{current.text ? `"${current.text}"` : '""'}</code>
      </div>
      <div className="blog_stacks">
        <Stack title="Undo stack" entries={current.undo} />
        <Stack title="Redo stack" entries={current.redo} />
      </div>
      <StepControls titles={steps.map((s) => s.title)} stepper={stepper} />
    </Figure>
  );
}

/* ---------- Where a pending undo lands after a remote deletion ---------- */

type Range = [number, number];

type RangeCase = { name: string; rule: string; remote: Range; undo: Range };

/**
 * The same arithmetic as `EditOperation.reconcileOperation` in the JS SDK,
 * for a remote edit that deletes [rf, rt) and inserts `inserted` characters.
 */
function reconcile([lf, lt]: Range, [rf, rt]: Range, inserted = 0): Range {
  const removed = rt - rf;
  if (rt <= lf) return [lf - removed + inserted, lt - removed + inserted];
  if (lt <= rf) return [lf, lt];
  if (rf <= lf && lt <= rt && rf !== rt) return [rf, rf];
  if (lf <= rf && rt <= lt && lf !== lt) return [lf, lt - removed + inserted];
  if (rf < lf && lf < rt && rt < lt) return [rf, rf + (lt - rt)];
  if (lf < rf && rf < lt && lt < rt) return [lf, rf];
  return [lf, lt];
}

const TEXT = 'abcdefghij';

const RANGE_CASES: Array<RangeCase> = [
  { name: 'Before it', rule: 'Shift left by what was deleted', remote: [0, 2], undo: [5, 8] },
  { name: 'After it', rule: 'Nothing changes', remote: [7, 10], undo: [1, 4] },
  { name: 'Around it', rule: 'Shrink to a single point', remote: [1, 8], undo: [3, 6] },
  { name: 'Inside it', rule: 'Shrink by what was deleted', remote: [4, 6], undo: [2, 9] },
  { name: 'Over its start', rule: 'Start where the deletion started', remote: [1, 5], undo: [3, 8] },
  { name: 'Over its end', rule: 'End where the deletion started', remote: [5, 9], undo: [2, 7] },
];

export function RangeCases({ n, caption }: { n: number; caption: ReactNode }): ReactElement {
  const [index, setIndex] = useState(0);
  const [applied, setApplied] = useState(false);
  const reduced = usePrefersReducedMotion();
  const autoApply = useRef<number>();
  const current = RANGE_CASES[index];
  const [rf, rt] = current.remote;
  const after = reconcile(current.undo, current.remote);

  // The reader's latest click wins: any click cancels a pending auto-apply.
  const cancelAutoApply = () => window.clearTimeout(autoApply.current);
  useEffect(() => cancelAutoApply, []);
  // Turning on reduced motion stops a deletion that was about to play.
  useEffect(() => {
    if (reduced) cancelAutoApply();
  }, [reduced]);

  // Choosing a case shows it before the deletion, then plays the deletion.
  const chooseCase = (i: number) => {
    cancelAutoApply();
    setIndex(i);
    setApplied(false);
    if (!reduced) autoApply.current = window.setTimeout(() => setApplied(true), 700);
  };

  // Position in the visible text: deleted characters take no room once applied.
  const slot = (i: number) => {
    if (!applied || i < rf) return i;
    return i < rt ? rf : i - (rt - rf);
  };
  const [from, to] = applied ? after : current.undo;

  return (
    <Figure n={n} caption={caption}>
      <div className="blog_ranges_tabs" role="group" aria-label="Where Client B's deletion falls">
        {RANGE_CASES.map((c, i) => (
          <button
            key={c.name}
            type="button"
            className={classNames('blog_ranges_tab', { is_active: i === index })}
            aria-pressed={i === index}
            onClick={() => chooseCase(i)}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="blog_ranges_stage">
        <span
          className={classNames('blog_ranges_text', { is_animated: !reduced })}
          role="img"
          aria-label={describeRange(current, applied, after)}
        >
          {TEXT.split('').map((char, i) => {
            const deleted = i >= rf && i < rt;
            return (
              <span
                key={char}
                className={classNames('blog_ranges_cell', { is_gone: deleted && applied })}
                style={{ ['--slot' as string]: slot(i) }}
              >
                <span className={classNames('blog_cell_face', { is_removed: deleted, is_peer_b: deleted })}>
                  {char}
                </span>
              </span>
            );
          })}
          <span
            className={classNames('blog_ranges_undo', { is_point: from === to })}
            style={{ ['--from' as string]: from, ['--to' as string]: to }}
          />
        </span>
      </div>
      <div className="blog_ranges_foot" aria-live="polite">
        <p className="blog_ranges_rule">
          <strong>{current.rule}.</strong>{' '}
          {applied ? describeAfter(current, after) : 'This is before B’s deletion arrives.'}
        </p>
        <button
          type="button"
          className="blog_stepper_button is_primary"
          onClick={() => {
            cancelAutoApply();
            setApplied((a) => !a);
          }}
        >
          {applied ? 'Show before' : 'Apply the deletion'}
        </button>
      </div>
      <ul className="blog_legend">
        <li className="blog_legend_item">
          <span aria-hidden="true" className="blog_ranges_swatch" />
          Where my pending undo will act
        </li>
        <li className="blog_legend_item">
          <span aria-hidden="true" className="blog_cell_face is_swatch is_removed is_peer_b" />
          Deleted by Client B
        </li>
      </ul>
    </Figure>
  );
}

function describeRange(c: RangeCase, applied: boolean, after: Range): string {
  const [from, to] = applied ? after : c.undo;
  const deleted = TEXT.slice(c.remote[0], c.remote[1]);
  const where = from === to ? `points at position ${from}` : `covers positions ${from} to ${to}`;
  return `${applied ? 'After' : 'Before'} Client B deletes ${deleted} from ${TEXT}. My pending undo ${where}.`;
}

function describeAfter(c: RangeCase, [from, to]: Range): string {
  const [lf, lt] = c.undo;
  if (from === to) return `My undo now points at position ${from}.`;
  if (from === lf && to === lt) return `My undo still covers ${lf}–${lt}.`;
  return `My undo moves from ${lf}–${lt} to ${from}–${to}.`;
}
