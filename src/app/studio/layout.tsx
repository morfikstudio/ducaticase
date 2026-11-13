import { fontVariables } from "@/app/fonts"

import "../globals.css"

export default function StudioRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="it" className={fontVariables} suppressHydrationWarning>
      <body className="relative bg-white font-sans font-normal">
        {children}
      </body>
    </html>
  )
}
