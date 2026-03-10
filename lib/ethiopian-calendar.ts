import { siteConfig } from "@/lib/site";
import type { LocaleCode } from "@/lib/types";

type DateInput = Date | string;

function toDate(value: DateInput) {
  return value instanceof Date ? value : new Date(value);
}

function getCalendarLocale(locale: LocaleCode) {
  return locale === "am" ? "am-ET-u-ca-ethiopic" : "en-US-u-ca-ethiopic";
}

function getSecondaryLocale(locale: LocaleCode) {
  return locale === "am" ? "am-ET" : "en-US";
}

export function formatEthiopianDateTime(
  value: DateInput,
  locale: LocaleCode,
  options: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
  },
) {
  return new Intl.DateTimeFormat(getCalendarLocale(locale), {
    timeZone: siteConfig.timeZone,
    ...options,
  }).format(toDate(value));
}

export function formatGregorianDateTime(
  value: DateInput,
  locale: LocaleCode,
  options: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
  },
) {
  return new Intl.DateTimeFormat(getSecondaryLocale(locale), {
    timeZone: siteConfig.timeZone,
    ...options,
  }).format(toDate(value));
}

export function formatEditorialDate(value: DateInput, locale: LocaleCode) {
  return {
    primary: formatEthiopianDateTime(value, locale, {
      dateStyle: "full",
      timeStyle: "short",
    }),
    secondary: formatGregorianDateTime(value, locale, {
      dateStyle: "medium",
      timeStyle: "short",
    }),
  };
}
