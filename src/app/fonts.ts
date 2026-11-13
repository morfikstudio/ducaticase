import { Inter } from "next/font/google"
import localFont from "next/font/local"

import { cn } from "@/utils/classNames"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const things = localFont({
  src: [
    {
      path: "../../public/fonts/ThingsRegular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Things-Italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-things",
})

export const fontVariables = cn(inter.variable, things.variable)
