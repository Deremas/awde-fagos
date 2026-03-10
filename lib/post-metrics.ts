import { formatEditorialDate, formatGregorianDateTime } from "@/lib/ethiopian-calendar";
import type { LocaleCode, PostRecord } from "@/lib/types";

function getNumberLocale(locale: LocaleCode) {
  return locale === "am" ? "am-ET" : "en-US";
}

export function getPostPublishedAt(post: PostRecord) {
  return post.publishedAt ?? post.publishAt ?? post.currentRevision.createdAt;
}

export function formatMetricCount(value: number, locale: LocaleCode) {
  return new Intl.NumberFormat(getNumberLocale(locale)).format(value);
}

export function getPostConsumptionMinutes(post: PostRecord) {
  return post.type === "VIDEO"
    ? post.currentRevision.videoDurationMinutes ?? post.readingTime
    : post.readingTime;
}

export function formatPostConsumption(post: PostRecord, locale: LocaleCode) {
  const minutes = formatMetricCount(getPostConsumptionMinutes(post), locale);

  if (locale === "am") {
    return post.type === "VIDEO"
      ? `${minutes} ደቂቃ ቪዲዮ`
      : `${minutes} ደቂቃ ንባብ`;
  }

  return `${minutes} min ${post.type === "VIDEO" ? "watch" : "read"}`;
}

export function formatPostViews(post: PostRecord, locale: LocaleCode) {
  const views = formatMetricCount(post.viewCount, locale);

  if (locale === "am") {
    return `${views} እይታዎች`;
  }

  return `${views} ${post.viewCount === 1 ? "view" : "views"}`;
}

export function formatPostPublishedDate(post: PostRecord, locale: LocaleCode) {
  return formatGregorianDateTime(getPostPublishedAt(post), locale, {
    dateStyle: "medium",
  });
}

export function formatPostPublishedEditorial(post: PostRecord, locale: LocaleCode) {
  return formatEditorialDate(getPostPublishedAt(post), locale).primary;
}

export function formatPostPublishedTime(post: PostRecord, locale: LocaleCode) {
  return formatGregorianDateTime(getPostPublishedAt(post), locale, {
    timeStyle: "short",
  });
}

export function formatPostPublishedStamp(post: PostRecord, locale: LocaleCode) {
  return `${formatPostPublishedDate(post, locale)} · ${formatPostPublishedTime(post, locale)}`;
}
