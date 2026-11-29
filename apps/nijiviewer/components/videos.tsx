'use client';

import { CalendarDaysIcon } from '@heroicons/react/24/outline';
import { DateTime } from 'luxon';
import type { JSX } from 'react';

import type { Video } from '@/lib/holodex';

import { EmptyImage } from './images';
import ScrollToTopButton from './scroll-to-top-button';
import VideoCardPlaceholder from './video-card-placeholder';
import VideoCardSkeleton from './video-card-skeleton';
import VideoCardStream from './video-card-stream';

interface VideoProps {
  videos: Video[];
}

/**
 * 現在時刻が配信開始時刻を過ぎているか判定
 */
export const hasPast = (target: string | undefined): boolean => {
  if (!target) {
    return false;
  }
  const targetDateTime = DateTime.fromISO(target);
  return targetDateTime.diffNow().milliseconds < 0;
};

/**
 * 予定開始時刻から1時間以上経過しているか判定
 */
export const isStale = (target: string | undefined): boolean => {
  if (!target) {
    return false;
  }
  const targetDateTime = DateTime.fromISO(target);
  return targetDateTime.diffNow().as('hours') < -1;
};

const renderVideoCard = (v: Video & { started: boolean }, index: number): JSX.Element => {
  switch (v.type) {
    case 'stream':
      return <VideoCardStream key={v.id} {...v} />;
    case 'placeholder':
      return <VideoCardPlaceholder key={v.id} {...v} />;
    default:
      return <VideoCardSkeleton key={`skeleton-${v.id || index}`} />;
  }
};

const Videos = (props: VideoProps): JSX.Element => {
  const liveVideos = props.videos
    .filter((v) => v.type !== 'clip')
    .filter((v) => v.status === 'live')
    .filter((v) => {
      if (v.start_actual) return true;
      return hasPast(v.start_scheduled) && !isStale(v.start_scheduled);
    })
    .map((v) => ({ ...v, started: hasPast(v.start_actual) }));

  const upCommingVideos = props.videos
    .filter((v) => v.type !== 'clip')
    .filter((v) => v.status === 'upcoming')
    .map((v) => ({ ...v, started: hasPast(v.start_actual) }));

  if (liveVideos.length === 0 && upCommingVideos.length === 0) {
    return (
      <div className="flex justify-center py-16">
        <EmptyImage message="Not found live video" />
      </div>
    );
  }

  return (
    <div className="w-full space-y-10">
      {/* 配信中セクション */}
      {liveVideos.length > 0 && (
        <section aria-label="現在配信中" className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-danger flex-shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-bold tracking-tight text-foreground">配信中</h2>
            <span className="text-xs font-medium text-default-500 tabular-nums">
              {liveVideos.length}件
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 w-full">
            {liveVideos.map((v, i) => renderVideoCard(v, i))}
          </div>
        </section>
      )}

      {/* 配信予定セクション */}
      {upCommingVideos.length > 0 && (
        <section aria-label="配信予定" className="space-y-4">
          <div className="flex items-center gap-2">
            <CalendarDaysIcon className="w-5 h-5 text-default-500 flex-shrink-0" />
            <h2 className="text-lg font-bold tracking-tight text-foreground">配信予定</h2>
            <span className="text-xs font-medium text-default-500 tabular-nums">
              {upCommingVideos.length}件
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 w-full">
            {upCommingVideos.map((v, i) => renderVideoCard(v, i))}
          </div>
        </section>
      )}

      <ScrollToTopButton />
    </div>
  );
};

export default Videos;
