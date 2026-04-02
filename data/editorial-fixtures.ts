import { estimateReadingTime } from "../lib/content.ts";
import { defaultFeatureFlags } from "../lib/features.ts";
import type {
  AdminSnapshot,
  CategoryRecord,
  CommentRecord,
  DraftRequestRecord,
  EditRequestRecord,
  PostRecord,
  ReactionSummary,
  RevisionReviewRecord,
  SiteSettingsRecord,
  TagRecord,
  UserRecord,
} from "../lib/types.ts";

function reactions(
  like: number,
  love: number,
  insightful: number,
  disagree: number,
): ReactionSummary {
  return {
    LIKE: like,
    LOVE: love,
    INSIGHTFUL: insightful,
    DISAGREE: disagree,
  };
}

const users: UserRecord[] = [
  {
    id: "user-admin",
    name: "Selamawit Gebru",
    email: "selam@awdefagos.com",
    role: "ADMIN",
    canCreateDraft: true,
    showRoleBadge: true,
    preferredLocale: "am",
    preferredTheme: "dark",
    isMember: true,
    bio: "Platform steward focused on editorial standards, governance, and publishing integrity.",
  },
  {
    id: "user-editor",
    name: "Yonatan Bekele",
    email: "yonatan@awdefagos.com",
    role: "EDITOR",
    canCreateDraft: true,
    showRoleBadge: true,
    preferredLocale: "am",
    preferredTheme: "dark",
    isMember: true,
    bio: "Editorial reviewer working across science, theology, and ethics submissions.",
  },
  {
    id: "user-author",
    name: "Marta Alemayehu",
    email: "marta@awdefagos.com",
    role: "AUTHOR",
    canCreateDraft: true,
    showRoleBadge: true,
    preferredLocale: "am",
    preferredTheme: "light",
    isMember: false,
    bio: "Essayist exploring the relationship between empirical method, doctrine, and public reasoning.",
  },
  {
    id: "user-member",
    name: "Daniel Tadesse",
    email: "daniel@awdefagos.com",
    role: "MEMBER",
    canCreateDraft: false,
    showRoleBadge: false,
    preferredLocale: "en",
    preferredTheme: "light",
    isMember: true,
    bio: "Supporter of long-form multilingual publishing and moderated discussion.",
  },
  {
    id: "user-reader",
    name: "Sara Nigus",
    email: "sara@awdefagos.com",
    role: "USER",
    canCreateDraft: false,
    showRoleBadge: false,
    preferredLocale: "am",
    preferredTheme: "dark",
    isMember: false,
    bio: "Community reader interested in the overlap between AI, ethics, and theology.",
  },
];

const [admin, editor, author, member, reader] = users;

export const categories: CategoryRecord[] = [
  {
    id: "cat-science",
    name: "Science",
    slug: "science",
    description: "Empirical inquiry, cosmology, biology, and scientific method.",
    isActive: true,
    order: 1,
  },
  {
    id: "cat-philosophy",
    name: "Philosophy",
    slug: "philosophy",
    description: "Reasoning, metaphysics, logic, and intellectual history.",
    isActive: true,
    order: 2,
  },
  {
    id: "cat-theology",
    name: "Theology",
    slug: "theology",
    description: "Doctrinal reflection, hermeneutics, and theological discourse.",
    isActive: true,
    order: 3,
  },
  {
    id: "cat-ai",
    name: "Artificial Intelligence",
    slug: "artificial-intelligence",
    description: "Machine learning, agency, and AI ethics.",
    isActive: true,
    order: 4,
  },
  {
    id: "cat-ethics",
    name: "Ethics",
    slug: "ethics",
    description: "Moral reasoning in public life, science, and policy.",
    isActive: true,
    order: 5,
  },
  {
    id: "cat-discussion",
    name: "Discussion",
    slug: "discussion",
    description: "Open-ended debate and public exchange.",
    isActive: true,
    order: 6,
  },
];

export const tags: TagRecord[] = [
  { id: "tag-darwin", name: "Darwin", slug: "darwin" },
  { id: "tag-quantum", name: "Quantum Mechanics", slug: "quantum-mechanics" },
  { id: "tag-christian", name: "Christian Philosophy", slug: "christian-philosophy" },
  { id: "tag-ai-ethics", name: "AI Ethics", slug: "ai-ethics" },
  { id: "tag-cosmology", name: "Cosmology", slug: "cosmology" },
  { id: "tag-logic", name: "Logic", slug: "logic" },
];

function createPost(input: Omit<PostRecord, "readingTime">): PostRecord {
  return {
    ...input,
    readingTime: estimateReadingTime(input.currentRevision.contentText),
  };
}

export const posts: PostRecord[] = [
  createPost({
    id: "post-dialogue",
    slug: "science-faith-public-reason",
    type: "ARTICLE",
    status: "PUBLISHED",
    visibility: "PUBLIC",
    locale: "am",
    author,
    publishedAt: new Date("2026-03-08T15:30:00+03:00"),
    categories: [categories[0], categories[2], categories[5]],
    tags: [tags[2], tags[4], tags[5]],
    reactions: reactions(124, 31, 88, 12),
    viewCount: 4810,
    currentRevision: {
      id: "rev-dialogue-3",
      number: 3,
      kind: "REFINEMENT",
      locale: "am",
      title: "ሳይንስ፣ እምነት እና የህዝብ አስተሳሰብ",
      subtitle: "የእውቀት መንገዶች በአንድ ውይይት ሲገናኙ",
      excerpt:
        "ሳይንሳዊ መርሀ ግብር እና ሥነ መለኮታዊ ጥያቄ እርስ በርሳቸው ለመቃወም አይገደቡም፤ የሚያስፈልገው ግልጽ የውይይት አደረጃጀት ነው።",
      coverImageUrl: "/awde-constellation.svg",
      contentHtml: `
        <h2>ዋና ጥያቄ</h2>
        <p>ሳይንስ እምነትን ይወግዳል ወይስ እምነት ሳይንስን በመጠን ይመራል? ዐውደ ፋጎስ ይህን ጥያቄ በማንኛውም አንድ ወገን ሳይጨርስ የሚያቆም መድረክ መሆን ይፈልጋል።</p>
        <p>ጥሩ ውይይት ማለት ምን ያህል መረጃ እንዳለን ብቻ ሳይሆን መረጃውን እንዴት እንተርጉማለን የሚለውን መግለጽ ነው።</p>
        <figure>
          <img src="/awde-constellation.svg" alt="Awde Fagos editorial constellation" />
          <figcaption>የአርታኢ ስርዓቱ የታሪክ እና የማሻሻያ ትዕዛዝን ይጠብቃል።</figcaption>
        </figure>
        <blockquote>“የተሻለ ማብራሪያ ማለት የበለጠ ጮኸት አይደለም፤ ትክክለኛ የጥያቄ አወቃቀር ነው።”</blockquote>
        <h3>የእውቀት ሂደት</h3>
        <ul>
          <li>መረጃ መሰብሰብ</li>
          <li>አስተሳሰብ መከታተል</li>
          <li>በሌላ አእምሮ ማስፈተሽ</li>
          <li>በማሻሻያ መድገም</li>
        </ul>
        <pre><code class="language-text">Observation -&gt; Model -&gt; Critique -&gt; Revision</code></pre>
        <p>ይህ የማሻሻያ ቅደም ተከተል በዐውደ ፋጎስ የጽሑፍ ስርዓት ውስጥ የግል አስተያየትን ከተረጋገጠ ውሳኔ ይለያል።</p>
      `,
      contentText:
        "ሳይንስ እምነትን ይወግዳል ወይስ እምነት ሳይንስን ይመራል የሚለውን ጥያቄ በግልጽ የውይይት አወቃቀር የሚመለከት ረጅም ጽሑፍ። መረጃ መሰብሰብ፣ አስተሳሰብ መከታተል፣ በሌላ አእምሮ ማስፈተሽ እና በማሻሻያ መድገም የእውቀት ሂደት እንደሚሰራ ያብራራል።",
      createdBy: author,
      createdAt: new Date("2026-03-07T11:00:00+03:00"),
      attachments: [],
    },
    publishedRevision: undefined,
  }),
  createPost({
    id: "post-ai-video",
    slug: "ai-ethics-roundtable",
    type: "VIDEO",
    status: "PUBLISHED",
    visibility: "PUBLIC",
    locale: "am",
    author: editor,
    publishedAt: new Date("2026-03-06T19:00:00+03:00"),
    categories: [categories[3], categories[4], categories[5]],
    tags: [tags[3], tags[5]],
    reactions: reactions(93, 26, 74, 19),
    viewCount: 3280,
    currentRevision: {
      id: "rev-ai-video-2",
      number: 2,
      kind: "REFINEMENT",
      locale: "am",
      title: "AI Ethics Roundtable: አስተዋይነት፣ ኃላፊነት እና የህዝብ ጥበብ",
      subtitle: "የውይይት ቪዲዮ ከአርታኢ ማስታወሻ ጋር",
      excerpt:
        "ማሽን ብልሃት በአስተዳደር እና በውሳኔ ላይ በሚገባ ሲገባ እኛ ሰዎች የት እንቆማለን?",
      contentHtml: `
        <p>ይህ የውይይት ክፍል ሶስት ዋና ጉዳዮችን ይዞ ይመጣል፦ ምን ዓይነት ውሳኔ ለአልጎርይዝም መስጠት አለብን? ማን ተጠያቂ ይሆናል? እና ሰው ልጅ በውሳኔ ውስጥ ምን ያህል ሊቆይ ይገባል?</p>
        <iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" title="Awde Fagos AI ethics roundtable" width="560" height="315" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        <h3>የርዕሱ ጥራት</h3>
        <p>ቪዲዮው ለአርታኢ ስርዓታችን ተገልጦ የቀረበ ሲሆን ማብራሪያ፣ ማጣቀሻ እና የምንጭ ገጽታ አብሮት ይታተማል።</p>
      `,
      contentText:
        "AI ethics roundtable በሚል የቪዲዮ ልጥፍ ላይ አልጎርይዝም ውሳኔ፣ ተጠያቂነት እና ሰው የመጨረሻ ድርሻ ይወያያል።",
      youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      youtubeId: "dQw4w9WgXcQ",
      videoDurationMinutes: 38,
      createdBy: editor,
      createdAt: new Date("2026-03-05T09:15:00+03:00"),
      attachments: [],
    },
    publishedRevision: undefined,
  }),
  createPost({
    id: "post-document",
    slug: "notes-on-method-and-faith",
    type: "DOCUMENT",
    status: "PUBLISHED",
    visibility: "PUBLIC",
    locale: "en",
    author: admin,
    publishedAt: new Date("2026-03-02T08:00:00+03:00"),
    categories: [categories[0], categories[1], categories[2]],
    tags: [tags[2], tags[4]],
    reactions: reactions(67, 14, 52, 7),
    viewCount: 1940,
    currentRevision: {
      id: "rev-document-1",
      number: 1,
      kind: "DRAFT",
      locale: "en",
      title: "Notes on Method, Faith, and Intellectual Humility",
      subtitle: "A PDF-first publication with a public abstract",
      excerpt:
        "A document-based release designed for readers who want a slower, more cited conversation.",
      contentHtml: `
        <p>This document post shows how Awde Fagos can treat PDF publication as a first-class editorial format rather than an afterthought.</p>
        <p>The abstract remains on the web, while the longer essay is downloadable for archival reading, annotation, and classroom discussion.</p>
        <ul>
          <li>PDF-first publishing</li>
          <li>Revision-aware archiving</li>
          <li>Searchable summaries and metadata</li>
        </ul>
      `,
      contentText:
        "This document post shows how Awde Fagos can treat PDF publication as a first-class editorial format. The abstract remains on the web while the longer essay is downloadable.",
      createdBy: admin,
      createdAt: new Date("2026-03-01T10:30:00+03:00"),
      attachments: [
        {
          id: "attachment-method-pdf",
          label: "Method and Faith.pdf",
          type: "PDF",
          url: "/awde-constellation.svg",
        },
      ],
    },
    publishedRevision: undefined,
  }),
  createPost({
    id: "post-review-queue",
    slug: "darwin-ethics-and-interpretation",
    type: "ARTICLE",
    status: "IN_REVIEW",
    visibility: "PUBLIC",
    locale: "am",
    author,
    categories: [categories[0], categories[4]],
    tags: [tags[0], tags[5]],
    reactions: reactions(0, 0, 0, 0),
    viewCount: 0,
    currentRevision: {
      id: "rev-review-1",
      number: 1,
      kind: "DRAFT",
      locale: "am",
      title: "ዳርዊንን መናገር ማለት ምን ማለት ነው?",
      excerpt:
        "የባዮሎጂ ታሪክን በሥነ ምግባር ውይይት ውስጥ ሲገባ የምንሰራው ጥንቃቄ ምንድነው?",
      contentHtml:
        "<p>ይህ ረቂቅ ግምገማ ውስጥ ነው። ዋና አስተያየቱ ታሪካዊ ትክክለኛነት እና የቃላት መርጠት ላይ ይመራል።</p>",
      contentText:
        "ዳርዊንን መናገር ማለት ምን ማለት ነው የሚለው ረቂቅ በግምገማ ላይ ነው።",
      createdBy: author,
      createdAt: new Date("2026-03-09T08:45:00+03:00"),
      attachments: [],
    },
    publishedRevision: undefined,
  }),
  createPost({
    id: "post-scheduled",
    slug: "quantum-metaphor-and-discipline",
    type: "ARTICLE",
    status: "SCHEDULED",
    visibility: "PUBLIC",
    locale: "en",
    author: editor,
    publishAt: new Date("2026-03-12T07:00:00+03:00"),
    categories: [categories[0], categories[1]],
    tags: [tags[1], tags[5]],
    reactions: reactions(0, 0, 0, 0),
    viewCount: 0,
    currentRevision: {
      id: "rev-scheduled-2",
      number: 2,
      kind: "REFINEMENT",
      locale: "en",
      title: "Quantum Metaphor and Editorial Discipline",
      excerpt:
        "Why public intellectual writing should not confuse scientific metaphor with scientific proof.",
      contentHtml:
        "<p>This scheduled essay sharpens how we borrow language from physics without flattening its technical meaning.</p>",
      contentText:
        "This scheduled essay sharpens how we borrow language from physics without flattening its technical meaning.",
      createdBy: editor,
      createdAt: new Date("2026-03-08T12:10:00+03:00"),
      attachments: [],
    },
    publishedRevision: undefined,
  }),
];

export const comments: CommentRecord[] = [
  {
    id: "comment-1",
    postId: "post-dialogue",
    author: reader,
    body:
      "ከሳይንስ በተነሳ ሥነ መለኮትን ማስተካከል አይደለም የምንፈልገው፤ የሁለቱን ክልል በግልጽ መለየት ነው ብዬ አስባለሁ።",
    createdAt: new Date("2026-03-08T17:20:00+03:00"),
    status: "VISIBLE",
    reactions: reactions(5, 1, 7, 0),
    replies: [
      {
        id: "comment-1-1",
        postId: "post-dialogue",
        author,
        body:
          "አዎ፣ ትክክል ነው። ግን መለያየት ብቻ ሳይሆን በግብ ላይ የሚገናኙበትን ቦታ ማሳየትም አስፈላጊ ነው።",
        createdAt: new Date("2026-03-08T18:04:00+03:00"),
        status: "VISIBLE",
        reactions: reactions(3, 0, 4, 0),
        replies: [],
      },
    ],
  },
  {
    id: "comment-2",
    postId: "post-dialogue",
    author: member,
    body:
      "The revision history is the strongest part of this design. It makes disagreement legible instead of making it disappear.",
    createdAt: new Date("2026-03-08T20:12:00+03:00"),
    status: "VISIBLE",
    reactions: reactions(2, 1, 6, 0),
    replies: [],
  },
];

export const draftRequests: DraftRequestRecord[] = [
  {
    id: "draft-request-1",
    requester: reader,
    title: "Can I open a draft on AI and church governance?",
    details:
      "I want to submit a multilingual essay about how congregations adopt AI tools without flattening pastoral care.",
    status: "PENDING",
    createdAt: new Date("2026-03-09T09:00:00+03:00"),
  },
  {
    id: "draft-request-2",
    requester: member,
    title: "Series proposal: scientific humility in apologetics",
    details:
      "Three short essays on public reasoning, misuse of certainty, and how revision improves testimony.",
    status: "APPROVED",
    reviewNote: "Approved for a pilot series. Limit first draft to 1,800 words.",
    reviewer: editor,
    createdAt: new Date("2026-03-07T13:40:00+03:00"),
  },
];

export const editRequests: EditRequestRecord[] = [
  {
    id: "edit-request-1",
    post: posts[0],
    requester: author,
    status: "PENDING",
    message:
      "I want to add one clarifying paragraph on experimental method and include a missing citation in the public article.",
    suggestedHtml:
      "<p>አዲሱ አንቀጽ የሙከራ ዘዴ ከተለመደ እምነታዊ ተርጓሜ ጋር ሲገናኝ የተወሰነ ቋንቋ እንደሚያስፈልግ ይገልጻል።</p>",
    createdAt: new Date("2026-03-09T10:15:00+03:00"),
  },
];

export const revisionReviews: RevisionReviewRecord[] = [
  {
    id: "review-1",
    revisionId: "rev-review-1",
    reviewer: editor,
    decision: "CHANGES_REQUESTED",
    notes: "Strengthen the distinction between historical Darwin and popular shorthand around Darwinism.",
    createdAt: new Date("2026-03-09T11:20:00+03:00"),
  },
  {
    id: "review-2",
    revisionId: "rev-dialogue-3",
    reviewer: admin,
    decision: "APPROVED",
    notes: "Publish-ready. Lead with the public-reason framing.",
    createdAt: new Date("2026-03-08T13:00:00+03:00"),
  },
];

export const settings: SiteSettingsRecord = {
  siteTitle: "Awde Fagos",
  siteDescription:
    "Multilingual editorial publishing with revisions, review gates, and community discussion.",
  editorCanPublish: false,
  commentsEnabled: true,
  defaultLocale: "am",
  defaultTheme: "light",
  featureFlags: { ...defaultFeatureFlags },
};

export const editorialSnapshot: AdminSnapshot = {
  posts,
  draftRequests,
  editRequests,
  comments,
  revisionReviews,
  users,
  categories,
  tags,
  settings,
  auditLog: [
    {
      id: "audit-1",
      action: "POST_PUBLISHED",
      actor: admin,
      post: posts[0],
      createdAt: new Date("2026-03-08T15:31:00+03:00"),
    },
    {
      id: "audit-2",
      action: "REVISION_REVIEWED",
      actor: editor,
      post: posts[3],
      createdAt: new Date("2026-03-09T11:20:00+03:00"),
    },
    {
      id: "audit-3",
      action: "EDIT_REQUEST_CREATED",
      actor: author,
      post: posts[0],
      createdAt: new Date("2026-03-09T10:15:00+03:00"),
    },
    {
      id: "audit-4",
      action: "POST_SCHEDULED",
      actor: admin,
      post: posts[4],
      createdAt: new Date("2026-03-08T12:30:00+03:00"),
    },
  ],
};
