import type { Metadata } from "next"
import { type AppLocale } from "@/i18n/routing"
import { getTranslations } from "next-intl/server"

import { sanityFetch } from "@/sanity/lib/client"
import { CACHE_TAGS } from "@/sanity/lib/cache-tags"
import {
  pickLocalizedPortableText,
  pickLocalizedPortableTextPlain,
  pickLocalizedString,
} from "@/sanity/lib/locale"
import { HOME_SITE_CONTENT_QUERY } from "@/sanity/lib/queries"
import type {
  HOME_SITE_CONTENT_QUERY_RESULT,
  LISTINGS_PREVIEW_QUERY_RESULT,
} from "@/sanity/types"

import { buildPageMetadataByKey } from "@/seo/page-metadata"

import { cn } from "@/utils/classNames"
import { normalizePathnameForIntlLink } from "@/utils/navigation"

import { IntroSection } from "@/components/IntroSection"
import { ListingsCarousel } from "@/components/ListingsCarousel"
import { MainHero } from "@/components/MainHero"
import { PartnersSection } from "@/components/PartnersSection"
import { QuoteCarousel } from "@/components/QuoteCarousel"
import { SplitBanner } from "@/components/SplitBanner"
import { StatementHero } from "@/components/StatementHero"
import { WaveText } from "@/components/WaveText"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: localeParam } = await params
  return buildPageMetadataByKey("home", localeParam as AppLocale)
}

function portableTextHasBlocks(
  text: Parameters<typeof pickLocalizedPortableText>[0],
  locale: AppLocale,
): boolean {
  const blocks = pickLocalizedPortableText(text, locale)
  return Array.isArray(blocks) && blocks.length > 0
}

type PageProps = {
  params: Promise<{ locale: string }>
}

type ListingPreviewEntry = LISTINGS_PREVIEW_QUERY_RESULT[number]

function isListingPreviewWithImage(
  entry: unknown,
): entry is ListingPreviewEntry {
  if (!entry || typeof entry !== "object" || !("_id" in entry)) {
    return false
  }
  const mainImage = (entry as { mainImage?: { asset?: unknown } }).mainImage
  return Boolean(mainImage?.asset)
}

export default async function Page({ params }: PageProps) {
  const { locale: localeParam } = await params
  const locale = localeParam as AppLocale

  const data = (await sanityFetch({
    query: HOME_SITE_CONTENT_QUERY,
    revalidate: 3600,
    tags: [CACHE_TAGS.siteContent, CACHE_TAGS.listing],
  })) as HOME_SITE_CONTENT_QUERY_RESULT

  const homePage = data?.homePage

  // HERO
  const heroTitle =
    pickLocalizedString(homePage?.heroTitle ?? undefined, locale) ?? ""
  const heroLandscape = homePage?.heroImage?.imageLandscape
  const heroPortrait = homePage?.heroImage?.imagePortrait
  const hasHero =
    heroTitle.trim() !== "" ||
    Boolean(heroLandscape?.asset ?? heroPortrait?.asset)

  // INTRO
  const whoCta = homePage?.whoWeAreCta
  const whoCtaLabel =
    pickLocalizedString(whoCta?.label ?? undefined, locale) ?? ""
  const whoCtaPath = whoCta?.path?.trim() ?? ""
  const showWhoCta = whoCtaLabel.trim() !== "" && whoCtaPath !== ""
  const whoCtaHref = showWhoCta
    ? normalizePathnameForIntlLink(whoCtaPath)
    : undefined
  const hasIntro =
    portableTextHasBlocks(homePage?.whoWeAreText1, locale) ||
    portableTextHasBlocks(homePage?.whoWeAreText2, locale) ||
    showWhoCta

  // PAYOFF
  const payoffTitle =
    pickLocalizedString(homePage?.payoffTitle ?? undefined, locale) ?? ""
  const payoffImage = homePage?.payoffImage
  const payoffLandscape = payoffImage?.imageLandscape
  const payoffPortrait = payoffImage?.imagePortrait
  const hasPayoff =
    payoffTitle.trim() !== "" ||
    Boolean(payoffLandscape?.asset ?? payoffPortrait?.asset)

  // HIGHLIGHTS
  const highlightsRaw = homePage?.highlights ?? []
  const highlightsWithImage = highlightsRaw.filter((block) =>
    Boolean(block.image?.asset),
  )
  const hasHighlights = highlightsWithImage.length > 0

  // FEATURED LISTINGS
  const tHome = await getTranslations({ locale, namespace: "homePage" })
  const featuredRaw = homePage?.featuredListings ?? []
  const featuredEntries = featuredRaw.filter(isListingPreviewWithImage)
  const hasFeaturedListings = featuredEntries.length > 0

  // TESTIMONIALS
  const testimonialsRaw = homePage?.testimonials ?? []
  const testimonialEntries = testimonialsRaw.filter((t) =>
    portableTextHasBlocks(t.text, locale),
  )
  const hasTestimonials = testimonialEntries.length > 0
  const testimonialsTitle =
    pickLocalizedString(homePage?.testimonialsTitle ?? undefined, locale) ?? ""
  const testimonialsSubtitle =
    pickLocalizedString(homePage?.testimonialsSubtitle ?? undefined, locale) ??
    ""

  // PARTNERS
  const partnerGroups = (homePage?.partnerGroups ?? [])
    .map((group) => ({
      title: pickLocalizedString(group.title ?? undefined, locale) ?? "",
      partners: (group.partners ?? []).filter((p) => Boolean(p.image?.asset)),
    }))
    .filter((group) => group.partners.length > 0)
  const hasPartners = partnerGroups.length > 0

  return (
    <main className="w-full overflow-x-clip">
      {/* HERO */}
      {hasHero ? (
        <section>
          <MainHero
            locale={locale}
            title={heroTitle}
            imageLandscape={heroLandscape}
            imagePortrait={heroPortrait}
          />
        </section>
      ) : null}

      {/* INTRO */}
      {hasIntro ? (
        <section className="py-24 md:py-32 lg:py-48">
          <IntroSection
            locale={locale}
            text1={homePage?.whoWeAreText1 ?? undefined}
            text2={homePage?.whoWeAreText2 ?? undefined}
            ctaLabel={showWhoCta ? whoCtaLabel : undefined}
            ctaHref={whoCtaHref}
          />
        </section>
      ) : null}

      {/* PAYOFF */}
      {hasPayoff ? (
        <section>
          <StatementHero
            locale={locale}
            title={payoffTitle}
            imageLandscape={payoffLandscape}
            imagePortrait={payoffPortrait}
          />
        </section>
      ) : null}

      {/* HIGHLIGHTS */}
      {hasHighlights ? (
        <section className="mt-16 md:mt-32 lg:mt-58">
          {highlightsWithImage.map((block, index) => {
            const title =
              pickLocalizedString(block.title ?? undefined, locale) ?? ""
            const description = pickLocalizedPortableTextPlain(
              block.text ?? undefined,
              locale,
            )
            const imageAlt =
              pickLocalizedString(block.image?.alt ?? undefined, locale) ?? ""

            const ctaLabel =
              pickLocalizedString(block.cta?.label ?? undefined, locale) ?? ""
            const ctaPath = block.cta?.path?.trim() ?? ""
            const showCta = ctaLabel.trim() !== "" && ctaPath !== ""

            return (
              <SplitBanner
                key={block._key}
                title={title}
                description={description}
                ctaLabel={showCta ? ctaLabel : undefined}
                ctaHref={
                  showCta ? normalizePathnameForIntlLink(ctaPath) : undefined
                }
                image={block.image ?? undefined}
                locale={locale}
                imageAlt={imageAlt}
                reverse={index % 2 === 1}
              />
            )
          })}
        </section>
      ) : null}

      {/* FEATURED LISTINGS */}
      {hasFeaturedListings ? (
        <section className="pt-32 md:pt-48 lg:pt-56">
          <ListingsCarousel
            locale={locale}
            entries={featuredEntries}
            title={tHome("featuredListingsTitle")}
          />
        </section>
      ) : null}

      {/* TESTIMONIALS */}
      {hasTestimonials ? (
        <section className="pt-32 md:pt-48 lg:pt-56">
          <QuoteCarousel
            locale={locale}
            subtitle={testimonialsSubtitle}
            title={testimonialsTitle}
            items={testimonialEntries}
          />
        </section>
      ) : null}

      {/* CONTACT US */}
      <section className="py-56 lg:py-64">
        <WaveText
          word1={tHome("contactSectionWord1")}
          word2={tHome("contactSectionWord2")}
          href="/contact"
        />
      </section>

      {/* PARTNERS */}
      {hasPartners ? (
        <section
          className={cn("py-32 md:py-40 lg:py-52", "bg-white text-accent")}
        >
          <PartnersSection groups={partnerGroups} />
        </section>
      ) : null}
    </main>
  )
}
