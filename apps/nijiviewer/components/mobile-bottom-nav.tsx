'use client';

import {
  Cog8ToothIcon,
  HeartIcon,
  MagnifyingGlassIcon,
  SignalIcon,
} from '@heroicons/react/24/outline';
import {
  Cog8ToothIcon as Cog8ToothIconSolid,
  HeartIcon as HeartIconSolid,
  MagnifyingGlassIcon as MagnifyingGlassIconSolid,
  SignalIcon as SignalIconSolid,
} from '@heroicons/react/24/solid';
import clsx from 'clsx';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function MobileBottomNav() {
  const pathname = usePathname();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        globalThis.requestAnimationFrame(() => {
          const currentScrollY = globalThis.scrollY;

          if (currentScrollY < 50) {
            setIsVisible(true);
          } else if (currentScrollY > lastScrollY + 12) {
            setIsVisible(false);
          } else if (currentScrollY < lastScrollY - 12) {
            setIsVisible(true);
          }

          setLastScrollY(currentScrollY);
          ticking = false;
        });
        ticking = true;
      }
    };

    globalThis.addEventListener('scroll', handleScroll, { passive: true });
    return () => globalThis.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const navItems = [
    {
      href: '/live-videos/Nijisanji',
      label: 'ライブ',
      icon: SignalIcon,
      activeIcon: SignalIconSolid,
      isActive: pathname === '/' || pathname.startsWith('/live-videos'),
    },
    {
      href: '/liver-search',
      label: 'ライバー',
      icon: MagnifyingGlassIcon,
      activeIcon: MagnifyingGlassIconSolid,
      isActive:
        pathname.startsWith('/liver-search') ||
        pathname.startsWith('/liver/') ||
        pathname.startsWith('/channels'),
    },
    {
      href: '/favorites',
      label: 'お気に入り',
      icon: HeartIcon,
      activeIcon: HeartIconSolid,
      isActive: pathname.startsWith('/favorites'),
    },
    {
      href: '/settings',
      label: '設定',
      icon: Cog8ToothIcon,
      activeIcon: Cog8ToothIconSolid,
      isActive: pathname.startsWith('/settings'),
    },
  ];

  return (
    <nav
      aria-label="モバイルナビゲーション"
      className={clsx(
        'md:hidden fixed bottom-0 left-0 w-full z-50 bg-background/92 backdrop-blur-xl border-t border-divider grid grid-cols-4 items-center px-2 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] transition-transform duration-200 ease-out',
        isVisible ? 'translate-y-0' : 'translate-y-full',
      )}
    >
      {navItems.map((item) => {
        const Icon = item.isActive ? item.activeIcon : item.icon;
        return (
          <NextLink
            key={item.href}
            href={item.href}
            className={clsx(
              'flex flex-col gap-0.5 items-center justify-center py-1 rounded-lg transition-colors cursor-pointer',
              item.isActive ? 'text-primary' : 'text-default-500 hover:text-foreground',
            )}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[11px] font-medium leading-tight">{item.label}</span>
          </NextLink>
        );
      })}
    </nav>
  );
}
