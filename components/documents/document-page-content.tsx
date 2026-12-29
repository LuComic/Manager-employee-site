"use client"

import { T } from "@/components/translated-text"
import { useAppTranslations } from "@/i18n/use-app-translations"

import { Link } from "@/i18n/navigation"
import { ArrowLeft, ExternalLink, Files, Users } from "lucide-react"

import { DocumentResourceIcon } from "@/components/documents/document-card"
import { AreaIconTile } from "@/components/operations/area-icon-tile"
import { EmptyState } from "@/components/operations/empty-state"
import { RelatedInformation } from "@/components/operations/related-information"
import { useOperations } from "@/components/providers/operations-provider"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { areaStyles } from "@/lib/area-styles"
import {
  documentResourceLabelKey,
  formatFileSize,
  sharedLinkHost,
} from "@/lib/documents"
import { cn } from "@/lib/utils"

export function DocumentPageContent({ documentId }: { documentId: string }) {
  const t = useAppTranslations()
  const { documents, guides } = useOperations()
  const document = documents.find(
    (item) => item.id === documentId && item.published
  )

  if (!document)
    return (
      <EmptyState
        area="documents"
        icon={Files}
        title="documentNotAvailable"
        description="documentUnpublishedRemovedBrowseLibraryFind"
        actionLabel="backToDocuments"
        actionHref="/documents"
      />
    )

  const resource = document.resource
  if (!resource) {
    throw new Error("Published document is missing a resource")
  }
  const relatedGuides = guides.filter(
    (guide) =>
      guide.published && (document.relatedGuideIds ?? []).includes(guide.id)
  )

  return (
    <article className="mx-auto max-w-4xl min-w-0 space-y-6">
      <Link
        href="/documents"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "tracking-normal normal-case"
        )}
      >
        <ArrowLeft data-icon="inline-start" /> <T>backToDocuments</T>
      </Link>

      <Card
        className={cn(
          "gap-0 border-l-2 py-0 shadow-none",
          areaStyles.documents.rail
        )}
      >
        {document.bannerImageUrl && (
          <div
            className="h-40 w-full border-b bg-muted bg-cover bg-center sm:aspect-[16/5] sm:h-auto"
            style={{ backgroundImage: `url("${document.bannerImageUrl}")` }}
          />
        )}

        <div className="border-b p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <AreaIconTile area="documents" />
            <div className="min-w-0 wrap-anywhere">
              <Badge variant="secondary" className="mb-4">
                {t(documentResourceLabelKey(resource))}
              </Badge>
              <h1 className="text-2xl font-semibold tracking-tight">
                {document.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
                {document.description}
              </p>
              {document.employees.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Users className="size-4 text-muted-foreground" />
                  {document.employees.map((employee) => (
                    <Badge
                      key={employee.id ?? employee.displayName}
                      variant="outline"
                      className="max-w-full whitespace-normal"
                    >
                      {employee.displayName}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <CardContent className="space-y-6 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center",
                areaStyles.documents.tile
              )}
            >
              <DocumentResourceIcon resource={resource} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {resource.kind === "file"
                  ? resource.name
                  : (sharedLinkHost(resource) ?? t("sharedLink"))}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {resource.kind === "file"
                  ? t("fileSizeAndNewTab", {
                      size: formatFileSize(resource.size),
                    })
                  : t("sharedExternallyOpensNewTab")}
              </p>
            </div>
            <a
              href={resource.url}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants(), "shrink-0")}
            >
              <T>{resource.kind === "file" ? "openFile" : "openLink"}</T>
              <ExternalLink data-icon="inline-end" />
            </a>
          </div>

          {resource.kind === "file" &&
            resource.contentType.startsWith("image/") && (
              <a
                href={resource.url}
                target="_blank"
                rel="noreferrer"
                className="block outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
              >
                <div
                  className="aspect-video w-full border bg-muted bg-contain bg-center bg-no-repeat"
                  style={{ backgroundImage: `url("${resource.url}")` }}
                  role="img"
                  aria-label={resource.name}
                />
              </a>
            )}
        </CardContent>
      </Card>

      <RelatedInformation guides={relatedGuides} />
    </article>
  )
}
