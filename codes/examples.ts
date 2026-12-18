// Example catalog shared by the examples page and the landing page.
export const CATEGORIES = {
  ALL: 'all',
  PRESENCE: 'presence',
  EDITOR: 'text-editor',
  CANVAS_TOOL: 'canvas-tool',
  PRODUCTIVITY: 'productivity',
  REACT: 'react-provider',
  ANDROID: 'android',
  IOS: 'ios',
} as const;
export type CategoryType = (typeof CATEGORIES)[keyof typeof CATEGORIES];
// Platform the example runs on. It picks the device frame drawn around the thumbnail.
export type ExamplePlatform = 'web' | 'android' | 'ios';
// Presentation hints for a thumbnail inside its frame. The screenshot always keeps its own aspect ratio.
export type ThumbnailLayout = {
  // Mobile screenshots taken in landscape get a landscape device frame instead of a portrait phone.
  orientation?: 'portrait' | 'landscape';
  // CSS object-position for screenshots cropped by a browser frame. Defaults to 'center top'.
  position?: string;
};
// Web thumbnails are named `<sdk-example-dir>.jpg`: `npm run fetch:examples` copies each
// `examples/<dir>/thumbnail.jpg` from yorkie-js-sdk to `public/assets/images/examples/<dir>.jpg`.
export type ExampleGroupId = 'todomvc' | 'scheduler' | 'simultaneous-cursors' | 'rich-text-editor';
// Title and description of a group's card. They name what every variant shares;
// each variant keeps its own title and description on its detail page.
export const EXAMPLE_GROUPS: Record<ExampleGroupId, { title: string; desc: string }> = {
  todomvc: {
    title: 'TodoMVC',
    desc: 'A real-time collaborative TodoMVC, built with Yorkie React on the web and with the Android and iOS SDKs.',
  },
  scheduler: {
    title: 'Scheduler',
    desc: 'A real-time collaborative scheduler, built with Next.js on the web and with the Android and iOS SDKs.',
  },
  'simultaneous-cursors': {
    title: 'Simultaneous Cursors',
    desc: 'Live cursors and drawing through Presence. The web version adds reactions, saved ink and a leaderboard.',
  },
  'rich-text-editor': {
    title: 'Rich Text Editor',
    desc: 'A real-time collaborative rich text editor, built with Quill on the web and with the Android and iOS SDKs.',
  },
};
export const PLATFORM_ORDER: ExamplePlatform[] = ['web', 'android', 'ios'];
export const PLATFORM_LABELS: Record<ExamplePlatform, string> = { web: 'Web', android: 'Android', ios: 'iOS' };
// Icon types (components/Icons) for each platform.
export const PLATFORM_ICONS: Record<ExamplePlatform, 'browser' | 'androidLogo' | 'appleLogo'> = {
  web: 'browser',
  android: 'androidLogo',
  ios: 'appleLogo',
};
export type Example = {
  id: string;
  title: string;
  desc: string;
  thumbnail: string;
  platform: ExamplePlatform;
  thumbnailLayout?: ThumbnailLayout;
  category: CategoryType[];
  // Examples that show the same app on several platforms share a group id.
  // The examples page shows one card per group; detail pages link the variants.
  group?: ExampleGroupId;
};
export const EXAMPLES: Example[] = [
  {
    id: 'profile-stack',
    title: 'Profile Stack',
    desc: 'Profile stack shows the list of users currently accessing the Document.',
    thumbnail: 'profile-stack.jpg',
    platform: 'web',
    category: [CATEGORIES.PRESENCE],
  },
  {
    id: 'widgets-comments',
    title: 'Comments Widget',
    desc: 'A live comment thread with reactions and a reading-now count, added to a static page with one script tag.',
    thumbnail: 'widgets-comments.webp',
    platform: 'web',
    category: [CATEGORIES.PRESENCE],
  },
  {
    id: 'widgets-counter',
    title: 'Counter Widget',
    desc: 'A live page-view count and a reading-now count, small enough for a post header, added with one script tag.',
    thumbnail: 'widgets-counter.webp',
    platform: 'web',
    category: [CATEGORIES.PRESENCE],
  },
  {
    id: 'widgets-presence',
    title: 'Presence Widget',
    desc: 'Who is on the page now, with live cursors and ink that fades, added to a static page with one script tag.',
    thumbnail: 'widgets-presence.webp',
    platform: 'web',
    category: [CATEGORIES.PRESENCE],
  },
  {
    id: 'widgets-annotations',
    title: 'Annotations Widget',
    desc: 'Notes and sketches pinned to spots of a page, which others watch live, replay, reply to and resolve.',
    thumbnail: 'widgets-annotations.webp',
    platform: 'web',
    category: [CATEGORIES.CANVAS_TOOL, CATEGORIES.PRESENCE],
  },
  {
    id: 'simultaneous-cursors',
    title: 'Simultaneous Cursors',
    desc: 'Live cursors and reactions through Presence, a shared pen whose ink is saved to the Document, and a leaderboard kept in Counters, built with Yorkie React.',
    thumbnail: 'simultaneous-cursors.jpg',
    platform: 'web',
    category: [CATEGORIES.PRESENCE, CATEGORIES.REACT],
    group: 'simultaneous-cursors',
  },
  {
    id: 'simultaneous-cursors-android',
    title: 'Simultaneous Cursors Android',
    desc: 'This demo shows the real-time collaborative version of simple drawing, cursor animation with Yorkie and Android.',
    thumbnail: 'android-simultaneous-cursors.webp',
    platform: 'android',
    thumbnailLayout: { orientation: 'landscape' },
    category: [CATEGORIES.PRESENCE, CATEGORIES.ANDROID],
    group: 'simultaneous-cursors',
  },
  {
    id: 'kanban',
    title: 'Kanban Board',
    desc: 'A Vue board whose lists and cards are Yorkie Arrays. Add, move and delete cards together in real time.',
    thumbnail: 'vuejs-kanban.jpg',
    platform: 'web',
    thumbnailLayout: { position: 'left top' },
    category: [CATEGORIES.PRODUCTIVITY],
  },
  {
    id: 'chat',
    title: 'Chat',
    desc: 'A Slack-like chat with channels, reactions and threads. Presence shows who is in each channel and who is typing.',
    thumbnail: 'react-chat.jpg',
    platform: 'web',
    category: [CATEGORIES.PRESENCE, CATEGORIES.REACT],
  },
  {
    id: 'drawing-comment',
    title: 'Drawing Comment',
    desc: 'Pin comments to a sketch. Others open the marker to replay the drawing, reply and resolve.',
    thumbnail: 'react-drawing-comment.jpg',
    platform: 'web',
    category: [CATEGORIES.CANVAS_TOOL, CATEGORIES.PRESENCE, CATEGORIES.REACT],
  },
  {
    id: 'todomvc',
    title: 'TodoMVC',
    desc: 'This is an example of real-time collaborative TodoMVC using Yorkie React.',
    thumbnail: 'react-todomvc.jpg',
    platform: 'web',
    category: [CATEGORIES.PRODUCTIVITY, CATEGORIES.REACT],
    group: 'todomvc',
  },
  {
    id: 'todomvc-android',
    title: 'TodoMVC Android',
    desc: 'This is an example of real-time collaborative TodoMVC using Yorkie Android.',
    thumbnail: 'android-todomvc.webp',
    platform: 'android',
    category: [CATEGORIES.PRODUCTIVITY, CATEGORIES.ANDROID],
    group: 'todomvc',
  },
  {
    id: 'todolist',
    title: 'Todo List',
    desc: 'This is an example of real-time collaborative todo list using Yorkie React.',
    thumbnail: 'nextjs-todolist.jpg',
    platform: 'web',
    category: [CATEGORIES.PRODUCTIVITY, CATEGORIES.REACT],
  },
  {
    id: 'react-flow',
    title: 'React Flow',
    desc: 'Real-time collaborative React Flow using Yorkie React. Nodes others select show in their color.',
    thumbnail: 'react-flow.jpg',
    platform: 'web',
    category: [CATEGORIES.CANVAS_TOOL, CATEGORIES.REACT],
  },
  {
    id: 'codemirror',
    title: 'CodeMirror',
    desc: 'This is a real-time collaborative version of the CodeMirror editor. It uses the Text, a custom CRDT type from Yorkie.',
    thumbnail: 'vanilla-codemirror6.jpg',
    platform: 'web',
    category: [CATEGORIES.EDITOR],
  },
  {
    id: 'tldraw',
    title: 'tldraw',
    desc: 'This is a real-time collaboration example of the tldraw whiteboard editor with Yorkie.',
    thumbnail: 'react-tldraw.jpg',
    platform: 'web',
    category: [CATEGORIES.CANVAS_TOOL],
  },
  {
    id: 'prosemirror',
    title: 'ProseMirror',
    desc: 'Collaborative ProseMirror on the Tree, a Yorkie CRDT type. Avatars show who is in which paragraph.',
    thumbnail: 'vanilla-prosemirror.jpg',
    platform: 'web',
    category: [CATEGORIES.EDITOR],
  },
  {
    id: 'quill',
    title: 'Rich Text Editor',
    desc: 'This demo shows the real-time collaborative version of the Quill editor with Yorkie and Vite.',
    thumbnail: 'vanilla-quill.jpg',
    platform: 'web',
    category: [CATEGORIES.EDITOR],
    group: 'rich-text-editor',
  },
  {
    id: 'rich-text-editor-android',
    title: 'Rich Text Editor Android',
    desc: 'This demo shows the real-time collaborative version of the rich text editor with Yorkie and Android.',
    thumbnail: 'android-rich-text-editor.webp',
    platform: 'android',
    category: [CATEGORIES.EDITOR, CATEGORIES.ANDROID],
    group: 'rich-text-editor',
  },
  {
    id: 'calendar',
    title: 'Scheduler',
    desc: 'This demo shows the real-time collaborative version of the Scheduler with Yorkie and Next.js.',
    thumbnail: 'nextjs-scheduler.jpg',
    platform: 'web',
    thumbnailLayout: { position: 'left top' },
    category: [CATEGORIES.PRODUCTIVITY],
    group: 'scheduler',
  },
  {
    id: 'scheduler-android',
    title: 'Scheduler Android',
    desc: 'This demo shows the real-time collaborative version of the Scheduler with Yorkie and Android.',
    thumbnail: 'android-scheduler.webp',
    platform: 'android',
    category: [CATEGORIES.PRODUCTIVITY, CATEGORIES.ANDROID],
    group: 'scheduler',
  },
  {
    id: 'scheduler-ios',
    title: 'Scheduler iOS',
    desc: 'This demo shows the real-time collaborative version of the Scheduler with Yorkie and iOS.',
    thumbnail: 'ios-scheduler.webp',
    platform: 'ios',
    category: [CATEGORIES.PRODUCTIVITY, CATEGORIES.IOS],
    group: 'scheduler',
  },
  {
    id: 'rich-text-editor-ios',
    title: 'Rich Text Editor iOS',
    desc: 'This demo shows the real-time collaborative version of the rich text editor with Yorkie and iOS.',
    thumbnail: 'ios-rich-text-editor.webp',
    platform: 'ios',
    category: [CATEGORIES.EDITOR, CATEGORIES.IOS],
    group: 'rich-text-editor',
  },
  {
    id: 'simultaneous-cursors-ios',
    title: 'Simultaneous Cursors iOS',
    desc: 'This demo shows the real-time collaborative version of simple drawing, cursor animation with Yorkie and iOS.',
    thumbnail: 'ios-simultaneous-cursors.webp',
    platform: 'ios',
    thumbnailLayout: { orientation: 'landscape' },
    category: [CATEGORIES.PRESENCE, CATEGORIES.IOS],
    group: 'simultaneous-cursors',
  },
  {
    id: 'todomvc-ios',
    title: 'TodoMVC iOS',
    desc: 'This is an example of real-time collaborative TodoMVC using Yorkie iOS SDK.',
    thumbnail: 'ios-todomvc.webp',
    platform: 'ios',
    category: [CATEGORIES.PRODUCTIVITY, CATEGORIES.IOS],
    group: 'todomvc',
  },
];

// Whether the example is built with Yorkie React: the React Provider category.
export function usesYorkieReact(example: Example): boolean {
  return example.category.includes(CATEGORIES.REACT);
}

// The variants of an example's group in platform order, or the example alone.
export function getExampleVariants(example: Example): Example[] {
  if (!example.group) return [example];
  return EXAMPLES.filter((e) => e.group === example.group).sort(
    (a, b) => PLATFORM_ORDER.indexOf(a.platform) - PLATFORM_ORDER.indexOf(b.platform),
  );
}

// One card on the examples page. `primary` is the variant the card shows and
// links to: the first variant in platform order that matches the category.
export type ExampleCard = {
  key: string;
  title: string;
  desc: string;
  primary: Example;
  variants: Example[];
};

export function listExampleCards(category: CategoryType): ExampleCard[] {
  const matches = (e: Example) => category === CATEGORIES.ALL || e.category.includes(category);
  const cards: ExampleCard[] = [];
  const seen = new Set<string>();
  for (const example of EXAMPLES) {
    if (!matches(example)) continue;
    if (!example.group) {
      cards.push({ key: example.id, title: example.title, desc: example.desc, primary: example, variants: [example] });
      continue;
    }
    if (seen.has(example.group)) continue;
    seen.add(example.group);
    const variants = getExampleVariants(example);
    const primary = variants.find(matches) ?? example;
    const showsAll = primary.platform === 'web';
    const { title, desc } = EXAMPLE_GROUPS[example.group];
    cards.push({
      key: example.group,
      title: showsAll ? title : primary.title,
      desc: showsAll ? desc : primary.desc,
      primary,
      variants,
    });
  }
  return cards;
}
