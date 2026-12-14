import type { Metadata, ResolvingMetadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import QueryProvider from '@/components/providers/QueryProvider';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { CartProvider } from '@/components/providers/CartProvider';
import { Toaster } from 'react-hot-toast';
import { fetchSettingsByGroup } from '@/lib/api';
import { getImageUrl } from '@/lib/utils';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
});

export async function generateMetadata(): Promise<Metadata> {
  try {
    const [general, seo] = await Promise.all([
      fetchSettingsByGroup('general'),
      fetchSettingsByGroup('info_seo')
    ]);

    return {
      title: seo.meta_title || general.site_name || 'TechBite',
      description: seo.meta_description || general.site_description,
      keywords: seo.meta_keywords,
      icons: {
        icon: getImageUrl(general.site_favicon),
      },
      openGraph: {
        title: seo.meta_title || general.site_name,
        description: seo.meta_description || general.site_description,
        images: seo.og_image ? [{ url: getImageUrl(seo.og_image) }] : [],
      }
    };
  } catch (error) {
    return {
      title: 'TechBite - Nạp Năng Lượng Cho Dev',
      description: 'Combo Thức Khuya giảm giá 20% từ 22h - 2h sáng.',
    };
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [general, navigation, seo] = await Promise.all([
    fetchSettingsByGroup('general'),
    fetchSettingsByGroup('navigation'),
    fetchSettingsByGroup('info_seo')
  ]);

  return (
    <html lang="vi" className={plusJakarta.variable}>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
      </head>
      <body>
        <QueryProvider>
          <AuthProvider>
            <CartProvider>
              <Header 
                siteName={general.site_name} 
                logo={general.site_logo}
                menu={navigation.header_menu || []}
              />
              <main className="min-h-screen">
                {children}
              </main>
              <Footer 
                siteName={general.site_name}
                copyright={general.copyright_text}
                menu={navigation.footer_menu || []}
                contact={{
                  hotline: seo.hotline,
                  email: seo.email,
                  address: seo.address
                }}
                social={{
                  facebook_url: seo.facebook_url,
                  instagram_url: seo.instagram_url,
                  twitter_url: seo.twitter_url
                }}
              />
            </CartProvider>
            <Toaster position="bottom-right" />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
