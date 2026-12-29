"use client"

import { useEffect, useState } from "react"
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"

import { useOperations } from "@/components/providers/operations-provider"
import { Link } from "@/i18n/navigation"
import { useAppTranslations, useLanguageTag } from "@/i18n/use-app-translations"
import {
  formatDate,
  getAnnouncementDaysUntilDue,
  getFeaturedAnnouncements,
} from "@/lib/operations"

export function AnnouncementTopbar() {
  const t = useAppTranslations()
  const languageTag = useLanguageTag()
  const { announcements, hub } = useOperations()
  const [now, setNow] = useState(() => new Date())
  const [index, setIndex] = useState(0)
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(interval)
  }, [])

  const featuredAnnouncements = getFeaturedAnnouncements(
    announcements,
    now,
    hub?.timeZone
  )
  if (!featuredAnnouncements.length) return null

  const total = featuredAnnouncements.length
  const hasMultiple = total > 1
  const currentIndex = ((index % total) + total) % total
  const announcement = featuredAnnouncements[currentIndex]

  const endDate = formatDate(
    announcement.expiresAt,
    { day: "numeric", month: "short" },
    hub?.timeZone,
    languageTag
  )
  const daysUntilEnd = getAnnouncementDaysUntilDue(
    announcement,
    now,
    hub?.timeZone
  )
  const desktopLabel =
    daysUntilEnd === 0
      ? t("announcementBannerEndsToday", { title: announcement.title })
      : daysUntilEnd === 1
        ? t("announcementBannerUntilTomorrow", { title: announcement.title })
        : t("announcementBannerUntilDate", {
            title: announcement.title,
            date: endDate,
          })

  function step(delta: number) {
    setIndex((current) => (((current + delta) % total) + total) % total)
    setCycle((current) => current + 1)
  }

  return (
    <div className="group/topbar relative bg-secondary-foreground text-secondary">
      <div
        className={
          hasMultiple
            ? "grid min-h-9 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 sm:grid-cols-[1fr_minmax(0,auto)_1fr] sm:px-6 lg:px-8"
            : "flex min-h-9 items-center justify-center px-4 sm:px-6 lg:px-8"
        }
      >
        {hasMultiple && <div className="hidden sm:block" aria-hidden="true" />}

        <Link
          href={`/announcements/${announcement.id}`}
          className={`group flex min-w-0 items-center gap-2 py-2 text-xs font-medium transition-opacity outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset sm:justify-center sm:text-center sm:text-sm ${
            hasMultiple ? "justify-start" : "justify-center text-center"
          }`}
        >
          <span className="min-w-0 truncate sm:hidden">
            {announcement.title}
          </span>
          <span className="hidden min-w-0 truncate sm:inline">
            {desktopLabel}
          </span>
          <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </Link>

        {hasMultiple && (
          <div className="flex shrink-0 items-center justify-self-end gap-1">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={t("previousAnnouncement")}
              className="flex size-6 items-center justify-center text-secondary/80 transition-colors outline-none hover:bg-secondary/15 hover:text-secondary focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <span className="min-w-7 text-center text-xs text-secondary/75 tabular-nums">
              {currentIndex + 1}/{total}
            </span>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={t("nextAnnouncement")}
              className="flex size-6 items-center justify-center text-secondary/80 transition-colors outline-none hover:bg-secondary/15 hover:text-secondary focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>
        )}
      </div>

      {hasMultiple && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-secondary/15"
        >
          <div
            key={`${announcement.id}-${cycle}`}
            onAnimationEnd={() => step(1)}
            className="announcement-topbar-progress h-full w-full bg-secondary/45 group-has-[:focus-visible]/topbar:[animation-play-state:paused] group-hover/topbar:[animation-play-state:paused]"
          />
        </div>
      )}
    </div>
  )
}
