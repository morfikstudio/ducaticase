"use client"

import { useCallback, useState } from "react"
import type { SanityImageSource } from "@sanity/image-url/lib/types/types"

import type { AppLocale } from "@/i18n/routing"

import { useGsapReveal } from "@/hooks/useGsapReveal"

import { cn } from "@/utils/classNames"

import { Button } from "@/components/ui/Button"
import { CONTAINER_LAYOUT_CLASSNAME } from "@/components/ui/Container"
import { ImageParallax } from "@/components/ui/ImageParallax"
import { SanityImage } from "@/components/ui/SanityImage"

function brTagsToNewlines(text: string): string {
  return text.replace(/<br\s*\/?>/gi, "\n")
}

export type SplitBannerProps = {
  title: string
  description: string
  ctaLabel?: string
  ctaHref?: string
  image?: SanityImageSource | null
  locale: AppLocale
  imageAlt?: string
  reverse?: boolean
  className?: string
}

export function SplitBanner({
  title,
  description,
  ctaLabel = undefined,
  ctaHref = undefined,
  image,
  locale,
  imageAlt,
  reverse = false,
  className,
}: SplitBannerProps) {
  const hasImage = Boolean(image)

  const [imageReady, setImageReady] = useState(!hasImage)
  const handleImageSettled = useCallback(() => {
    requestAnimationFrame(() => {
      setImageReady(true)
    })
  }, [])
  const { ref: wrapRef } = useGsapReveal({ ready: imageReady, fromY: 0 })

  return (
    <div data-component="SplitBanner" className={cn("bg-bg", className)}>
      <div ref={wrapRef} className="w-full" style={{ opacity: 0 }}>
        <div className="grid grid-cols-1 lg:grid-cols-2 lg:min-h-[min(100vh,686px)]">
          <div
            className={cn(
              "flex flex-col justify-center py-16 lg:py-20",
              reverse ? "lg:order-2" : "lg:order-1",
            )}
          >
            <div
              className={cn(
                CONTAINER_LAYOUT_CLASSNAME,
                "flex w-full flex-col gap-11 lg:mx-0 lg:max-w-none",
              )}
            >
              <div
                className={cn(
                  "flex flex-col gap-7",
                  reverse ? "lg:pl-16" : "lg:pr-16",
                  "max-w-2xl",
                )}
              >
                <h3 className="type-heading-2">{title}</h3>

                <p className="type-body-2 whitespace-pre-line text-gray">
                  {brTagsToNewlines(description)}
                </p>

                {ctaLabel && ctaHref ? (
                  <Button className="self-start" href={ctaHref}>
                    {ctaLabel}
                  </Button>
                ) : null}
              </div>
            </div>
          </div>

          {hasImage ? (
            <ImageParallax
              className={cn(
                "aspect-720/686 w-full min-h-0 lg:aspect-auto lg:h-full",
                reverse ? "lg:order-1" : "lg:order-2",
              )}
            >
              <SanityImage
                image={image}
                locale={locale}
                alt={imageAlt}
                altFallback={title}
                params={{
                  width: 720,
                  height: 686,
                  sizes: "(min-width: 768px) 50vw, 100vw",
                }}
                fill
                className="object-cover object-center"
                onLoad={handleImageSettled}
                onError={handleImageSettled}
              />

              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-linear-to-b from-[rgba(27,27,27,0.22)] to-[rgba(0,0,0,0)] to-[20.452%]"
              />
            </ImageParallax>
          ) : null}
        </div>
      </div>
    </div>
  )
}
