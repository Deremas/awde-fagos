import { RichEditor } from "@/components/admin/rich-editor";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  CategoryRecord,
  LocaleCode,
  PostType,
  TagRecord,
  Visibility,
} from "@/lib/types";

type PostEditorValues = {
  title: string;
  subtitle?: string;
  excerpt?: string;
  slug: string;
  type: PostType;
  locale: LocaleCode;
  visibility: Visibility;
  coverImageUrl?: string;
  youtubeUrl?: string;
  contentHtml: string;
  contentText?: string;
  categoryIds: string[];
  tagIds: string[];
};

type ActionHandler = (formData: FormData) => void | Promise<void>;

export function PostEditorForm({
  categories,
  postId,
  primaryAction,
  primaryLabel,
  secondaryAction,
  secondaryLabel,
  tags,
  values,
}: {
  categories: CategoryRecord[];
  postId?: string;
  primaryAction: ActionHandler;
  primaryLabel: string;
  secondaryAction?: ActionHandler;
  secondaryLabel?: string;
  tags: TagRecord[];
  values: PostEditorValues;
}) {
  return (
    <form action={primaryAction} className="space-y-6">
      {postId ? <input name="postId" type="hidden" value={postId} /> : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
        <div className="space-y-6">
          <Card className="grid gap-4 p-5 md:grid-cols-2">
            <Field hint="Public headline shown in listings, search, and the reading page." label="Title">
              <Input defaultValue={values.title} name="title" required />
            </Field>
            <Field hint="Shorter secondary line used when the piece needs framing." label="Subtitle">
              <Input defaultValue={values.subtitle} name="subtitle" />
            </Field>
            <Field
              className="md:col-span-2"
              hint="Used in cards, search previews, and share descriptions."
              label="Excerpt"
            >
              <Textarea defaultValue={values.excerpt} name="excerpt" rows={4} />
            </Field>
            <Field hint="Stored per locale and normalized on save." label="Slug">
              <Input defaultValue={values.slug} name="slug" required />
            </Field>
            <Field hint="Optional image used in cards and lead presentation." label="Cover image URL">
              <Input defaultValue={values.coverImageUrl} name="coverImageUrl" />
            </Field>
            <Field hint="Required for dedicated video posts; optional for mixed-media essays." label="YouTube URL">
              <Input defaultValue={values.youtubeUrl} name="youtubeUrl" />
            </Field>
          </Card>

          <Card className="p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
              Revision body
            </p>
            <div className="mt-4">
              <RichEditor
                initialContent={values.contentHtml}
                initialText={values.contentText}
              />
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="grid gap-4 p-5">
            <Field hint="One model supports article, video, and document publication." label="Post type">
              <select
                className="h-11 rounded-xl border border-[color:var(--line)] bg-[color:var(--paper)] px-3 text-sm text-[color:var(--ink)]"
                defaultValue={values.type}
                name="type"
              >
                <option value="ARTICLE">Article</option>
                <option value="VIDEO">Video</option>
                <option value="DOCUMENT">Document</option>
              </select>
            </Field>
            <Field hint="Locale is stored both on the post identity and revision snapshot." label="Locale">
              <select
                className="h-11 rounded-xl border border-[color:var(--line)] bg-[color:var(--paper)] px-3 text-sm text-[color:var(--ink)]"
                defaultValue={values.locale}
                name="locale"
              >
                <option value="am">Amharic</option>
                <option value="en">English</option>
              </select>
            </Field>
            <Field hint="Public now, or ready for future membership gates." label="Visibility">
              <select
                className="h-11 rounded-xl border border-[color:var(--line)] bg-[color:var(--paper)] px-3 text-sm text-[color:var(--ink)]"
                defaultValue={values.visibility}
                name="visibility"
              >
                <option value="PUBLIC">Public</option>
                <option value="MEMBERS_ONLY">Members only</option>
              </select>
            </Field>
          </Card>

          <Card className="space-y-4 p-5">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">
                Categories
              </p>
              <p className="mt-2 text-sm leading-6 text-[color:var(--muted-ink)]">
                Use broad editorial subjects, not disposable keywords.
              </p>
            </div>
            <div className="grid gap-2">
              {categories.map((category) => (
                <CheckboxChip
                  defaultChecked={values.categoryIds.includes(category.id)}
                  key={category.id}
                  label={category.name}
                  name="categoryIds"
                  value={category.id}
                />
              ))}
            </div>
          </Card>

          <Card className="space-y-4 p-5">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">Tags</p>
              <p className="mt-2 text-sm leading-6 text-[color:var(--muted-ink)]">
                Use specific reusable labels for search and discovery.
              </p>
            </div>
            <div className="grid gap-2">
              {tags.map((tag) => (
                <CheckboxChip
                  defaultChecked={values.tagIds.includes(tag.id)}
                  key={tag.id}
                  label={tag.name}
                  name="tagIds"
                  value={tag.id}
                />
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[color:var(--muted-ink)]">Workflow</p>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[color:var(--muted-ink)]">
              <li>Saving creates a new revision snapshot and updates the current draft pointer.</li>
              <li>Submitting moves the post into review without mutating published content.</li>
              <li>Published follow-up changes should go through edit requests, not this form.</li>
            </ul>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button type="submit">{primaryLabel}</Button>
              {secondaryAction && secondaryLabel ? (
                <Button formAction={secondaryAction} type="submit" variant="outline">
                  {secondaryLabel}
                </Button>
              ) : null}
            </div>
          </Card>
        </div>
      </div>
    </form>
  );
}

function Field({
  children,
  className,
  hint,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  hint: string;
  label: string;
}) {
  return (
    <label className={className}>
      <span className="text-xs uppercase tracking-[0.22em] text-[color:var(--muted-ink)]">{label}</span>
      <div className="mt-2">{children}</div>
      <p className="mt-2 text-xs leading-6 text-[color:var(--muted-ink)]">{hint}</p>
    </label>
  );
}

function CheckboxChip({
  defaultChecked,
  label,
  name,
  value,
}: {
  defaultChecked?: boolean;
  label: string;
  name: string;
  value: string;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-2xl border border-[color:var(--line)] bg-[color:var(--paper)] px-4 py-3 text-sm text-[color:var(--ink)]">
      <span>{label}</span>
      <input
        className="size-4 rounded border border-[color:var(--line)] accent-[color:var(--accent-strong)]"
        defaultChecked={defaultChecked}
        name={name}
        type="checkbox"
        value={value}
      />
    </label>
  );
}
