import type { Metadata } from 'next';
import { Inter, Inter_Tight } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/Providers';
import { AnnouncementBanner } from '@/components/AnnouncementBanner';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getActiveCampaign } from '@/lib/catalog';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const interTight = Inter_Tight({
  subsets: ['latin'],
  variable: '--font-inter-tight',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'WEBGRID — Domains, Hosting, Databases & Digital Infrastructure',
  description:
    'Everything your website needs to run. Domains, web hosting, databases, security, and digital infrastructure managed from one place.',
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const activeCampaign = await getActiveCampaign();

  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable}`}>
      <body className="font-sans bg-[#F6F7FA] text-[#2D3748] min-h-screen flex flex-col">
        <Providers>
          <AnnouncementBanner campaign={activeCampaign} />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
