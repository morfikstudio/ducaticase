import { createHmac, timingSafeEqual } from "node:crypto"

import {
  LISTING_STATIC_MAP_ZOOM,
  STATIC_MAP_SIZES,
  type StaticMapSrc,
} from "@/lib/listingStaticMap"

const SIGNED_PARAMS = ["lat", "lng", "w", "h", "z", "lang"] as const

function getSigningSecret(): string | undefined {
  return process.env.MAPS_URL_SIGNING_SECRET?.trim() || undefined
}

function sign(params: URLSearchParams, secret: string): string {
  const payload = SIGNED_PARAMS.map((k) => params.get(k) ?? "").join("|")
  return createHmac("sha256", secret).update(payload).digest("base64url")
}

/** Server-only: builds `/api/maps/static` URLs signed so the proxy only serves maps the site renders. */
export function buildStaticMapSrc({
  lat,
  lng,
  lang,
}: {
  lat: number
  lng: number
  lang: string
}): StaticMapSrc | null {
  const secret = getSigningSecret()
  if (!secret) return null

  const build = ({ width, height }: { width: number; height: number }) => {
    const params = new URLSearchParams({
      lat: String(lat),
      lng: String(lng),
      w: String(width),
      h: String(height),
      z: String(LISTING_STATIC_MAP_ZOOM),
      lang,
    })
    params.set("sig", sign(params, secret))
    return `/api/maps/static?${params.toString()}`
  }

  return {
    mobile: build(STATIC_MAP_SIZES.mobile),
    desktop: build(STATIC_MAP_SIZES.desktop),
  }
}

export type StaticMapSignatureCheck = "valid" | "invalid" | "unconfigured"

export function verifyStaticMapSignature(
  params: URLSearchParams,
): StaticMapSignatureCheck {
  const secret = getSigningSecret()
  if (!secret) return "unconfigured"

  const given = Buffer.from(params.get("sig") ?? "")
  const expected = Buffer.from(sign(params, secret))

  return given.length === expected.length && timingSafeEqual(given, expected)
    ? "valid"
    : "invalid"
}
