import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: {
    default: 'מכונת הכסף של SEO | בלוג SEO מוביל',
    template: '%s | מכונת הכסף של SEO',
  },
  description: 'בלוג SEO מוביל בעברית עם מדריכים מקצועיים, כלים לקידום אתרים, וטיפים למקדמי אתרים ומנהלי אתרים. למדו איך להגיע לתוצאות מעולות בגוגל.',
  keywords: ['SEO', 'קידום אתרים', 'בלוג SEO', 'מדריכי SEO', 'כלי SEO', 'קידום אורגני'],
  authors: [{ name: 'צוות מכונת הכסף של SEO' }],
  creator: 'מכונת הכסף של SEO',
  publisher: 'מכונת הכסף של SEO',
  metadataBase: new URL('https://seomoneymachine.co.il'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'he_IL',
    alternateLocale: ['en_US'],
    url: 'https://seomoneymachine.co.il',
    siteName: 'מכונת הכסף של SEO',
    title: 'מכונת הכסף של SEO | בלוג SEO מוביל',
    description: 'בלוג SEO מוביל בעברית עם מדריכים מקצועיים, כלים לקידום אתרים, וטיפים למקדמי אתרים.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'מכונת הכסף של SEO',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'מכונת הכסף של SEO | בלוג SEO מוביל',
    description: 'בלוג SEO מוביל בעברית עם מדריכים מקצועיים, כלים לקידום אתרים.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'google-site-verification-code',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#3b82f6',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-white">
        <div className="flex flex-col min-h-screen">
          {children}
        </div>
      </body>
    </html>
  )
}
