'use client';

import { Cog6ToothIcon, XMarkIcon } from '@heroicons/react/24/outline';
import {
  Button,
  Link,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Navbar as NextUINavbar,
  Spinner,
  useDisclosure,
} from '@heroui/react';
import clsx from 'clsx';
import NextLink from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { type JSX, useEffect, useState } from 'react';

import { siteConfig } from '@/config/site';
import { useAuth } from '@/context/auth-context';
import { useSidebar } from '@/context/sidebar-context';
import { fetchChannelInfo } from '@/lib/data';
import type { Organization } from '@/lib/holodex';

import { AuthModal } from './auth-modal';
import { GithubIcon, Logo, MenuIcon } from './icons';
import { Sidebar } from './sidebar';
import { ThemeSwitch } from './theme-switch';

const topNavLinks = [
  { label: 'ライブ配信', href: '/live-videos/Nijisanji', matchPrefix: '/live-videos' },
  { label: 'お気に入り', href: '/favorites', matchPrefix: '/favorites' },
  { label: 'ライバー検索', href: '/liver-search', matchPrefix: '/liver-search' },
] as const;

export function Navbar(): JSX.Element {
  const router = useRouter();
  const pathName = usePathname();
  const { isSidebarOpen, setIsSidebarOpen, isMobile, toggleSidebar } = useSidebar();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { user, signOut, isLoading } = useAuth();
  const [selectedOrgId, setSelectedOrgId] = useState('');

  useEffect(() => {
    const getSelectedOrgId = async (path: string) => {
      const parts = path.split('/');
      if (parts[1] === 'live-videos' || parts[1] === 'channels') {
        setSelectedOrgId(decodeURIComponent(parts[2]?.trim() || ''));
      } else if (parts[1] === 'liver') {
        const channelId = decodeURIComponent(parts[2]?.trim() || '');
        if (channelId) {
          const channel = await fetchChannelInfo(channelId);
          if (channel?.org) {
            setSelectedOrgId(channel.org);
          }
        }
      } else {
        setSelectedOrgId('');
      }
    };

    getSelectedOrgId(pathName);
  }, [pathName]);

  const onChangeOrganization = (organization: Organization) => {
    if (pathName.startsWith('/channels')) {
      router.push(`/channels/${encodeURIComponent(organization.id)}`);
    } else {
      router.push(`/live-videos/${encodeURIComponent(organization.id)}`);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out failed', error);
    }
  };

  return (
    <>
      <NextUINavbar
        maxWidth="full"
        position="sticky"
        className="bg-background/85 backdrop-blur-xl border-b border-divider px-3 sm:px-6"
        classNames={{
          wrapper: 'px-0 h-14 sm:h-16',
        }}
      >
        <NavbarContent justify="start" className="gap-2 sm:gap-5">
          <NavbarItem>
            <Button
              variant="light"
              size="sm"
              isIconOnly
              onPress={toggleSidebar}
              aria-label="Toggle sidebar"
              className="text-default-600 hover:text-foreground"
            >
              {isSidebarOpen && isMobile ? (
                <XMarkIcon className="w-5 h-5" />
              ) : (
                <MenuIcon className="w-5 h-5" />
              )}
            </Button>
          </NavbarItem>

          <NavbarBrand className="max-w-fit">
            <NextLink
              className="flex items-center gap-2 text-foreground hover:opacity-90 transition-opacity"
              href="/"
            >
              <Logo size={28} />
              <span className="text-base sm:text-lg font-bold tracking-tight">NijiViewer</span>
            </NextLink>
          </NavbarBrand>

          {/* デスクトップ用の主要ページ直行リンク */}
          <nav aria-label="主要ナビゲーション" className="hidden md:flex items-center gap-1 ml-2">
            {topNavLinks.map((item) => {
              const isActive = pathName.startsWith(item.matchPrefix);
              return (
                <NextLink
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-content2 text-foreground'
                      : 'text-default-500 hover:text-foreground hover:bg-content2/60',
                  )}
                >
                  {item.label}
                </NextLink>
              );
            })}
          </nav>
        </NavbarContent>

        <NavbarContent justify="end" as="div" className="items-center">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              aria-label="Github"
              href={siteConfig.links.github}
              isExternal
              className="hidden sm:flex items-center justify-center w-8 h-8 rounded-lg text-default-500 hover:text-foreground hover:bg-content2 transition-colors"
            >
              <GithubIcon size={20} />
            </Link>
            <ThemeSwitch />
            {isLoading ? (
              <Button
                color="primary"
                size="sm"
                variant="flat"
                isLoading
                spinner={<Spinner size="sm" color="current" />}
              />
            ) : user ? (
              <>
                <Button
                  as={NextLink}
                  href="/settings"
                  color="default"
                  size="sm"
                  variant="light"
                  className="w-8 h-8 min-w-8 text-default-500 hover:text-foreground"
                  isIconOnly
                  aria-label="Settings"
                >
                  <Cog6ToothIcon className="w-5 h-5" />
                </Button>
                <Button
                  color="default"
                  size="sm"
                  variant="flat"
                  className="text-default-600 hover:text-danger font-medium"
                  onPress={handleSignOut}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <Button
                color="primary"
                size="sm"
                variant="flat"
                className="font-semibold"
                onPress={onOpen}
              >
                Sign In
              </Button>
            )}
          </div>
        </NavbarContent>
      </NextUINavbar>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onChangeOrganization={onChangeOrganization}
        leafSegmentName={selectedOrgId}
        isMobile={isMobile}
      />

      <AuthModal isOpen={isOpen} onOpenChange={onOpenChange} />
    </>
  );
}
