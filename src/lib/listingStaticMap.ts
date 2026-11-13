// Sent as `z` so browser/CDN cache keys change when this value does
export const LISTING_STATIC_MAP_ZOOM = 13

export const STATIC_MAP_SIZES = {
  mobile: { width: 480, height: 600 },
  desktop: { width: 640, height: 360 },
} as const

export type StaticMapSrc = Record<keyof typeof STATIC_MAP_SIZES, string>
