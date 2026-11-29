'use client';

import { UserGroupIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Button } from '@heroui/react';
import clsx from 'clsx';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { type JSX, Suspense, useEffect, useState } from 'react';

import { ClientOnly } from '@/components/client-only';
import OrgSelector from '@/components/org-selector';
import { siteConfig } from '@/config/site';
import { useAuth } from '@/context/auth-context';
import { usePreferences } from '@/context/preferences-context';
import { useSidebar } from '@/context/sidebar-context';
import type { Organization } from '@/lib/holodex';

import { Search } from './search';

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  onChangeOrganization: (organization: Organization) => void;
  leafSegmentName: string;
  isMobile?: boolean;
};

const getSegmentName = (path: string): string => {
  if (path === '/') {
    return path;
  }
  return path.split('/')[1];
};

export function Sidebar({
  isOpen,
  onClose,
  onChangeOrganization,
  leafSegmentName,
  isMobile = false,
}: SidebarProps): JSX.Element {
  const pathName = usePathname();
  const segmentName = getSegmentName(pathName);
  const { sidebarWidth } = useSidebar();
  const { user } = useAuth();

  const { favoriteOrgIds, organizations: allOrgs } = usePreferences();

  // 表示対象の組織リスト
  const [displayedOrganizations, setDisplayedOrganizations] = useState<Organization[]>([]);

  useEffect(() => {
    if (!user || favoriteOrgIds.length === 0) {
      setDisplayedOrganizations(allOrgs);
      return;
    }

    const sorted = favoriteOrgIds
      .map((id) => allOrgs.find((o) => o.id === id))
      .filter((o): o is Organization => !!o);
    setDisplayedOrganizations(sorted);
  }, [user, favoriteOrgIds, allOrgs]);

  const isActiveLink = (href: string): boolean => {
    return href === `/${segmentName}` || href.startsWith(`/${segmentName}/`);
  };

  const handleLinkClick = () => {
    if (isMobile) {
      onClose();
    }
  };

  const handleSearch = () => {
    if (isMobile) {
      onClose();
    }
  };

  const handleOrgChange = (organization: Organization) => {
    onChangeOrganization(organization);
    if (isMobile) {
      onClose();
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full px-4 py-5 space-y-7 overflow-y-auto">
      {/* ライバー検索セクション（罫線ではなく余白でまとまりを分離） */}
      <section className="min-w-0" data-testid="sidebar-search">
        <h3 className="text-xs font-semibold text-default-500 mb-2.5 px-1">Search</h3>
        <div className="w-full min-w-0">
          <Suspense fallback={<div className="h-10 w-full bg-content2 rounded-lg animate-pulse" />}>
            <Search onSearch={handleSearch} />
          </Suspense>
        </div>
      </section>

      {/* 組織セレクター・所属チャンネル一覧 */}
      <section className="min-w-0">
        <h3 className="text-xs font-semibold text-default-500 mb-2.5 px-1">Organization</h3>
        <div className="w-full min-w-0 space-y-2">
          <ClientOnly
            fallback={<div className="h-10 w-full bg-content2 rounded-lg animate-pulse" />}
          >
            <OrgSelector
              items={displayedOrganizations}
              selectedKey={leafSegmentName}
              onChange={handleOrgChange}
              className="w-full"
            />
          </ClientOnly>
          <Button
            as={leafSegmentName ? NextLink : 'button'}
            href={leafSegmentName ? `/channels/${encodeURIComponent(leafSegmentName)}` : undefined}
            isDisabled={!leafSegmentName}
            variant="flat"
            color={pathName.startsWith('/channels') ? 'primary' : 'default'}
            className={clsx(
              'w-full justify-start font-medium text-sm h-9',
              pathName.startsWith('/channels')
                ? 'bg-primary/15 text-primary font-semibold'
                : 'bg-content2/70 text-default-700 hover:bg-content2',
            )}
            onClick={handleLinkClick}
            startContent={<UserGroupIcon className="w-4 h-4 flex-shrink-0" />}
          >
            Channel List
          </Button>
        </div>
      </section>

      {/* ナビゲーションメニュー */}
      <section className="flex-1 min-w-0">
        <h3 className="text-xs font-semibold text-default-500 mb-2 px-1">Navigation</h3>
        <nav className="space-y-1">
          {siteConfig.navItems.map((item) => {
            const active = isActiveLink(item.href);
            return (
              <NextLink
                key={item.href}
                href={{
                  pathname: item.href,
                }}
                onClick={handleLinkClick}
                className={clsx(
                  'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors truncate',
                  active
                    ? 'bg-content2 text-foreground font-semibold'
                    : 'text-default-600 hover:text-foreground hover:bg-content2/60',
                )}
              >
                <span
                  className={clsx(
                    'w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors',
                    active ? 'bg-primary' : 'bg-transparent',
                  )}
                />
                <span className="truncate">{item.label}</span>
              </NextLink>
            );
          })}
        </nav>
      </section>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {isOpen && (
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] lg:hidden"
            onClick={onClose}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
            }}
            aria-label="Close sidebar"
          />
        )}
        <div
          className={clsx(
            'fixed left-0 top-14 sm:top-16 z-50 h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)] bg-background border-r border-divider transition-transform duration-200 ease-out lg:hidden overflow-hidden flex flex-col',
            isOpen ? 'translate-x-0' : '-translate-x-full',
          )}
          style={{ width: `${sidebarWidth}px` }}
        >
          <div className="flex justify-between items-center px-4 pt-4 pb-1 flex-shrink-0">
            <span className="text-sm font-semibold text-default-600">Menu</span>
            <Button
              variant="light"
              size="sm"
              isIconOnly
              onPress={onClose}
              aria-label="メニューを閉じる"
              className="text-default-500"
            >
              <XMarkIcon className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto">{SidebarContent}</div>
        </div>
      </>
    );
  }

  // デスクトップ用のサイドバー
  return (
    <aside
      className={clsx(
        'fixed left-0 top-14 sm:top-16 z-40 h-[calc(100dvh-3.5rem)] sm:h-[calc(100dvh-4rem)] bg-background border-r border-divider transition-transform duration-200 ease-out',
        isOpen ? 'translate-x-0' : '-translate-x-full',
      )}
      style={{ width: `${sidebarWidth}px` }}
    >
      {SidebarContent}
    </aside>
  );
}
