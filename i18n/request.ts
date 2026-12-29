import { hasLocale } from "next-intl"
import { getRequestConfig } from "next-intl/server"
import { notFound } from "next/navigation"
import { locale as getRootLocale } from "next/root-params"

import { routing } from "@/i18n/routing"

export default getRequestConfig(async ({ locale: override }) => {
  const locale = override ?? (await getRootLocale())

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: "Europe/Tallinn",
  }
})
