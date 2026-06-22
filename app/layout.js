import './globals.css';
import { Providers } from './providers';
import Header from '@/components/site/Header';
import Footer from '@/components/site/Footer';
import WhatsAppButton from '@/components/site/WhatsAppButton';
import MobileBottomNav from '@/components/site/MobileBottomNav';
import { getSettings, buildPageMeta } from '@/lib/server/settings';
import Script from 'next/script';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#7a1f2e' },
    { media: '(prefers-color-scheme: dark)', color: '#5a131e' },
  ],
};

export async function generateMetadata() {
  const s = await getSettings();
  const m = buildPageMeta(s, 'home');
  const base = s.canonical_base || process.env.NEXT_PUBLIC_BASE_URL || '';
  return {
    metadataBase: base ? new URL(base) : undefined,
    title: { default: m.title, template: `%s | ${s.site_name}` },
    description: m.description,
    keywords: m.keywords,
    robots: m.robots,
    icons: s.favicon_url ? { icon: s.favicon_url, shortcut: s.favicon_url, apple: s.favicon_url } : undefined,
    openGraph: {
      title: m.title,
      description: m.description,
      siteName: s.site_name,
      images: m.image ? [{ url: m.image }] : undefined,
      type: 'website',
      locale: 'en_IN',
    },
    twitter: { card: 'summary_large_image', title: m.title, description: m.description, images: m.image ? [m.image] : undefined },
    verification: s.google_site_verification ? { google: s.google_site_verification } : undefined,
    alternates: base ? { canonical: '/' } : undefined,
  };
}

export default async function RootLayout({ children }) {
  const s = await getSettings();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': s.schema_type || 'Store',
    name: s.business_name,
    image: s.og_image,
    telephone: s.business_phone,
    email: s.business_email,
    url: s.canonical_base || process.env.NEXT_PUBLIC_BASE_URL,
    address: {
      '@type': 'PostalAddress',
      streetAddress: s.address_line,
      addressLocality: s.address_city,
      addressRegion: s.address_state,
      postalCode: s.address_pincode,
      addressCountry: s.address_country,
    },
    openingHours: s.open_hours,
    sameAs: [s.social_instagram, s.social_facebook, s.social_youtube].filter(Boolean),
  };
  return (
    <html lang="en">
      <body>
        <Script id="ld-org" type="application/ld+json" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {s.google_analytics_id ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${s.google_analytics_id}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config','${s.google_analytics_id}');`}</Script>
          </>
        ) : null}
        <Providers settings={s}>
          <Header settings={s} />
          <main className="min-h-[60vh] pb-16 lg:pb-0">{children}</main>
          <Footer settings={s} />
          <WhatsAppButton phone={s.whatsapp_phone} />
          <MobileBottomNav />
        </Providers>
      </body>
    </html>
  );
}
