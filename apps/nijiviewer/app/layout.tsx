import clsx from 'clsx';
import type { Metadata, Viewport } from 'next';
import type { JSX } from 'react';

import InAppYouTubePlayer from '@/components/in-app-youtube-player';
import { LayoutComponent } from '@/components/layout-component';
import { MobileBottomNav } from '@/components/mobile-bottom-nav';
import { Navbar } from '@/components/navbar';
import { fontJp, fontSans } from '@/config/fonts';
import { siteConfig } from '@/config/site';
import { PreferencesProvider } from '@/context/preferences-context';
import { SidebarProvider } from '@/context/sidebar-context';
import { YouTubePlayerProvider } from '@/hooks/useYouTubePlayerContext';
import Metrics from '@/metrics';

import '@/styles/globals.css';

import { Providers } from './providers';

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,

  icons: {
    icon: '/favicon.ico',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8FAFC' },
    { media: '(prefers-color-scheme: dark)', color: '#0B0D12' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }): JSX.Element {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head />
      <body
        className={clsx(
          'min-h-screen bg-background text-foreground font-sans antialiased selection:bg-primary/20 selection:text-foreground',
          fontSans.variable,
          fontJp.variable,
        )}
      >
        <Providers themeProps={{ attribute: 'class', defaultTheme: 'dark' }}>
          <SidebarProvider>
            <PreferencesProvider>
              <YouTubePlayerProvider>
                <div className="relative flex flex-col min-h-screen">
                  <Navbar />
                  <LayoutComponent>{children}</LayoutComponent>
                  <MobileBottomNav />
                  <InAppYouTubePlayer />
                </div>
              </YouTubePlayerProvider>
            </PreferencesProvider>
          </SidebarProvider>
        </Providers>
        <Metrics />
      </body>
    </html>
  );
}
