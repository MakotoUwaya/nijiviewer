'use client';

import { Link } from '@heroui/react';
import type { ReactNode } from 'react';

import { useSidebar } from '@/context/sidebar-context';

interface LayoutComponentProps {
  children: ReactNode;
}

export function LayoutComponent({ children }: LayoutComponentProps) {
  const { isSidebarOpen, isMobile, sidebarWidth } = useSidebar();

  return (
    <div
      className="transition-[margin-left] duration-200 ease-out flex flex-col flex-1 pb-20 md:pb-0"
      style={{
        marginLeft: !isMobile && isSidebarOpen ? `${sidebarWidth}px` : '0',
      }}
    >
      <main className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex-1">{children}</main>
      <footer className="w-full flex items-center justify-center gap-1.5 py-5 mt-12 border-t border-divider text-xs text-default-500">
        <span>Powered by</span>
        <Link isExternal href="https://www.heroui.com/" className="text-xs font-medium">
          HeroUI
        </Link>
        <span>&amp;</span>
        <Link isExternal href="https://holodex.net/" className="text-xs font-medium">
          Holodex
        </Link>
      </footer>
    </div>
  );
}
