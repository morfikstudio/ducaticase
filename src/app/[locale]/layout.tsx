import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { NextIntlClientProvider } from "next-intl"
import { getMessages, setRequestLocale } from "next-intl/server"

import { fontVariables } from "@/app/fonts"
import { SiteJsonLd } from "@/components/seo/SiteJsonLd"
import { routing, type AppLocale } from "@/i18n/routing"

import siteSeo from "@/seo/main.json"
import type { SiteSeoConfig } from "@/seo/types"
import { isSeoEnabled } from "@/seo/seo-flag"
import { getSiteOrigin } from "@/seo/site-url"

import "../globals.css"

const shouldIndex = isSeoEnabled()
const siteCfg = siteSeo as SiteSeoConfig
const defaultLocale = routing.defaultLocale
const defaultSite = siteCfg.site[defaultLocale]
const defaultHome = siteCfg.home[defaultLocale]

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  title: {
    default: defaultHome.title,
    template: `${defaultSite.name} | %s`,
  },
  description: defaultHome.description,
  robots: {
    index: shouldIndex,
    follow: shouldIndex,
    nocache: !shouldIndex,
    noarchive: !shouldIndex,
    nosnippet: !shouldIndex,
    googleBot: {
      index: shouldIndex,
      follow: shouldIndex,
      nocache: !shouldIndex,
      noarchive: !shouldIndex,
      nosnippet: !shouldIndex,
    },
  },
}

// Without it every page under [locale] is rendered on each request.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

type Props = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export default async function LocaleRootLayout({ children, params }: Props) {
  const { locale } = await params

  if (!routing.locales.includes(locale as AppLocale)) {
    notFound()
  }

  setRequestLocale(locale)
  const messages = await getMessages()

  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <body className="relative bg-white font-sans font-normal">
        <NextIntlClientProvider messages={messages}>
          <SiteJsonLd locale={locale as AppLocale} />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
