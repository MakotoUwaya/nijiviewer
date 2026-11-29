'use client';

import { ArrowRightIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { Avatar, Button } from '@heroui/react';
import NextLink from 'next/link';
import { type JSX, Suspense, useEffect, useMemo, useState } from 'react';

import { getChannelsAction } from '@/app/actions';
import { organizationMap } from '@/const/organizations';
import { useFavoriteLiversList } from '@/hooks/use-favorites';
import type { Channel, PlaceholderVideo, StreamVideo, Video } from '@/lib/holodex';
import { getImageUrl } from '@/lib/image-utils';

import { Search } from './search';
import VideoCardPlaceholder from './video-card-placeholder';
import VideoCardStream from './video-card-stream';

export function HomeContent({
  liveVideos = [],
}: Readonly<{
  liveVideos?: Video[];
}>): JSX.Element {
  const { favorites, isLoading: isFavLoading } = useFavoriteLiversList();
  const [featuredChannels, setFeaturedChannels] = useState<Channel[]>([]);
  const [isFeaturedLoading, setIsFeaturedLoading] = useState(true);

  const favIds = useMemo(() => {
    if (!favorites || favorites.length === 0) return [];
    return favorites.slice(0, 8).map((f) => f.liver_id);
  }, [favorites]);

  useEffect(() => {
    let active = true;
    const fetchFeatured = async () => {
      if (favIds.length === 0) {
        if (active) {
          setFeaturedChannels([]);
          setIsFeaturedLoading(false);
        }
        return;
      }
      if (active) setIsFeaturedLoading(true);
      try {
        const channels = await getChannelsAction(favIds);
        if (active) setFeaturedChannels(channels);
      } catch (error) {
        console.error('Failed to fetch featured channels', error);
      } finally {
        if (active) setIsFeaturedLoading(false);
      }
    };

    if (!isFavLoading) {
      fetchFeatured();
    }
    return () => {
      active = false;
    };
  }, [favIds, isFavLoading]);

  return (
    <div className="w-full py-6 sm:py-8 space-y-10">
      {/* 放送番組表マストヘッド：初見画面で即座に検索・組織切替・配信一覧へ到達 */}
      <header className="flex flex-col gap-5 pb-6 border-b border-divider">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              いま配信中のVTuberを、迷わず観る
            </h1>
            <p className="text-sm text-default-500 leading-relaxed">
              にじさんじをはじめとする各事務所のライブ配信・予定枠・切り抜きを横断チェックし、その場で再生できます。
            </p>
          </div>

          <div className="w-full lg:w-80 flex-shrink-0">
            <Suspense
              fallback={<div className="h-10 w-full bg-content2 rounded-lg animate-pulse" />}
            >
              <Search placeholder="ライバー名で検索..." />
            </Suspense>
          </div>
        </div>

        {/* 組織クイックナビゲーション */}
        <nav
          aria-label="組織別ライブ配信"
          className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {organizationMap.map((org) => {
            const isDefault = org.id === 'Nijisanji';
            return (
              <NextLink
                key={org.id}
                href={`/live-videos/${encodeURIComponent(org.id)}`}
                className={
                  isDefault
                    ? 'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-content2 border border-default-300 dark:border-default-200 text-xs font-semibold text-foreground flex-shrink-0 transition-colors hover:bg-content3'
                    : 'inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-content1 border border-divider text-xs font-medium text-default-600 hover:text-foreground hover:bg-content2 flex-shrink-0 transition-colors'
                }
              >
                <Avatar
                  alt=""
                  aria-hidden="true"
                  src={getImageUrl(
                    `https://holodex.net/statics/channelImg/${org.channelId}/100.png`,
                  )}
                  className="w-4 h-4 flex-shrink-0"
                />
                <span>{org.name}</span>
              </NextLink>
            );
          })}
        </nav>
      </header>

      {/* 現在配信中セクション（ファーストビュー直下） */}
      <section aria-label="にじさんじ 現在配信中" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-danger flex-shrink-0" aria-hidden="true" />
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-foreground whitespace-nowrap">
              にじさんじ 配信中
            </h2>
            <span className="text-xs font-medium text-default-500 tabular-nums whitespace-nowrap">
              {liveVideos.length}件
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              as={NextLink}
              href="/channels/Nijisanji"
              size="sm"
              variant="light"
              className="hidden sm:inline-flex text-default-600 hover:text-foreground font-medium"
              startContent={<UserGroupIcon className="w-4 h-4" />}
            >
              所属ライバー
            </Button>
            <Button
              as={NextLink}
              href="/live-videos/Nijisanji"
              size="sm"
              color="primary"
              variant="flat"
              className="font-semibold"
              endContent={<ArrowRightIcon className="w-3.5 h-3.5" />}
            >
              配信予定も含めて見る
            </Button>
          </div>
        </div>

        {liveVideos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {liveVideos.map((video) => {
              if (video.type === 'placeholder') {
                return (
                  <VideoCardPlaceholder
                    key={video.id}
                    {...(video as PlaceholderVideo)}
                    started={true}
                  />
                );
              }
              return <VideoCardStream key={video.id} {...(video as StreamVideo)} started={true} />;
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-divider bg-content1 py-12 px-4 text-center space-y-3">
            <p className="text-sm text-default-500">現在配信中の枠はありません。</p>
            <Button
              as={NextLink}
              href="/live-videos/Nijisanji"
              size="sm"
              variant="flat"
              color="primary"
            >
              配信予定を確認する
            </Button>
          </div>
        )}
      </section>

      {/* お気に入りライバー（登録済みの場合のみ実データで表示） */}
      {!isFavLoading && !isFeaturedLoading && featuredChannels.length > 0 && (
        <section aria-label="お気に入りライバー" className="space-y-4 pt-2 border-t border-divider">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold tracking-tight text-foreground">お気に入りライバー</h2>
            <NextLink
              href="/favorites"
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              <span>お気に入り配信一覧</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </NextLink>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {featuredChannels.map((channel) => (
              <NextLink
                key={channel.id}
                href={`/liver/${channel.id}`}
                className="group rounded-xl bg-content1 border border-divider hover:border-default-300 dark:hover:border-default-200 p-3 flex flex-col items-center text-center gap-2 transition-colors"
              >
                <Avatar
                  src={getImageUrl(channel.photo)}
                  alt={channel.name}
                  className="w-12 h-12 flex-shrink-0"
                />
                <div className="min-w-0 w-full">
                  <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                    {channel.name}
                  </p>
                  <p className="text-[11px] text-default-500 truncate">{channel.org}</p>
                </div>
              </NextLink>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
