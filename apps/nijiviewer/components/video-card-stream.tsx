'use client';

import { LockClosedIcon, SignalIcon } from '@heroicons/react/24/solid';
import { Avatar, Card, Image, Spinner, Tooltip } from '@heroui/react';
import clsx from 'clsx';
import { DateTime } from 'luxon';
import { usePathname, useRouter } from 'next/navigation';
import type { JSX, MouseEvent } from 'react';
import { useState, useTransition } from 'react';

import { useYouTubePlayer } from '@/hooks/useYouTubePlayerContext';
import type { StreamVideo } from '@/lib/holodex';
import {
  formatVideoDuration,
  getChannelGroup,
  getStarted,
  getVideoStatusText,
} from '@/lib/holodex';
import { getImageUrl } from '@/lib/image-utils';
import { sendVideoPlayEvent } from '@/metrics/events';

export default function VideoCardStream(
  video: StreamVideo & { started: boolean; className?: string },
): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [useHqFallback, setUseHqFallback] = useState(false);
  const { playVideo } = useYouTubePlayer();
  // YouTubeの動画ID形式（11文字）であればインアプリ再生対象とする
  const isYouTubeVideo = /^[a-zA-Z0-9_-]{11}$/.test(video.id || '');

  const channelGroup = getChannelGroup(video.channel);
  const channelDescription = `${video.channel.org}${channelGroup ? ` / ${channelGroup}` : ''}`;
  const isMembersOnly = video.topic_id === 'membersonly';
  const liveViewerNumber =
    !isMembersOnly && typeof video.live_viewers === 'number' && video.live_viewers > 0
      ? video.live_viewers.toLocaleString('ja-JP')
      : null;

  const isPast = video.status === 'past';
  const relativeStart = video.start_actual
    ? DateTime.fromISO(video.start_actual).toRelative() || ''
    : '';
  const scheduledClock =
    video.status === 'upcoming' && video.start_scheduled
      ? DateTime.fromISO(video.start_scheduled).toFormat('MM/dd HH:mm')
      : '';

  const videoStatusText = isPast
    ? getStarted(video.available_at || '')
    : video.started
      ? relativeStart
        ? `Started ${relativeStart}`
        : 'Streaming now'
      : getVideoStatusText(video.start_scheduled);

  const tooltipText =
    liveViewerNumber && video.started
      ? `${liveViewerNumber} watching · ${videoStatusText}`
      : videoStatusText;

  const liverChannelPath = `/liver/${video.channel.id}`;

  const handleVideoClick = (e: MouseEvent) => {
    e.preventDefault();
    if (!isYouTubeVideo) {
      sendVideoPlayEvent(video, 'youtube');
      window.open(`https://www.youtube.com/watch?v=${video.id}`, '_blank', 'noopener,noreferrer');
    } else {
      sendVideoPlayEvent(video, 'in-app');
      playVideo(video);
    }
  };

  const handleChannelClick = () => {
    if (pathname === liverChannelPath) {
      return;
    }
    startTransition(() => {
      router.push(liverChannelPath);
    });
  };

  const handleChannelHover = () => {
    if (pathname === liverChannelPath) {
      return;
    }
    // ホバー時にページをプリフェッチして遷移を高速化
    router.prefetch(liverChannelPath);
  };

  return (
    <div className={clsx('w-full h-full', video.className)}>
      <Card className="group h-full flex flex-col bg-content1 border border-divider hover:border-default-300 dark:hover:border-default-200 shadow-none rounded-xl overflow-hidden transition-colors duration-150">
        {/* サムネイル領域 */}
        <button
          type="button"
          onClick={handleVideoClick}
          className="cursor-pointer w-full bg-transparent border-none p-0 flex-shrink-0 text-left focus-visible:outline-2 focus-visible:outline-primary"
          aria-label={`${video.title} を再生`}
        >
          <div className="relative w-full aspect-video bg-content2 overflow-hidden">
            <Image
              alt={video.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.02]"
              removeWrapper
              radius="none"
              src={getImageUrl(
                `https://i.ytimg.com/vi/${video.id}/${useHqFallback ? 'hqdefault' : 'sddefault'}.jpg`,
              )}
              onError={() => {
                if (!useHqFallback) setUseHqFallback(true);
              }}
              referrerPolicy="no-referrer"
            />
            {isMembersOnly && (
              <div className="absolute top-2 left-2 z-20 bg-black/75 backdrop-blur-sm text-amber-300 text-[11px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1">
                <LockClosedIcon className="w-3 h-3" />
                <span>Members</span>
              </div>
            )}
            {video.status === 'live' ? (
              <div className="absolute bottom-2 right-2 bg-danger text-white text-[11px] leading-none px-2 py-1 rounded-md z-20 flex items-center gap-1 shadow-sm">
                <SignalIcon className="w-3 h-3" />
                <span className="font-bold tracking-wide">LIVE</span>
              </div>
            ) : scheduledClock ? (
              <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm text-white text-[11px] font-medium leading-none px-2 py-1 rounded-md z-20 tabular-nums">
                {scheduledClock}
              </div>
            ) : (
              video.duration > 0 && (
                <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-medium leading-none px-1.5 py-1 rounded-md z-20 tabular-nums">
                  {formatVideoDuration(video.duration)}
                </div>
              )
            )}
          </div>
        </button>

        {/* 情報領域：タイトル → ライバー → 視聴数・時刻 */}
        <div className="flex flex-col flex-1 justify-between p-3 gap-2.5">
          <button
            type="button"
            onClick={handleVideoClick}
            className="cursor-pointer bg-transparent border-none p-0 text-left w-full focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
          >
            <h3 className="text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2 min-h-[2.5rem] break-words">
              {video.title}
            </h3>
          </button>

          <div className="flex flex-col gap-1.5 mt-auto">
            <div className="relative">
              <button
                type="button"
                onMouseEnter={handleChannelHover}
                onClick={handleChannelClick}
                className="cursor-pointer bg-transparent border-none p-0 w-full text-left flex items-center gap-2.5 group/channel rounded-md focus-visible:outline-2 focus-visible:outline-primary"
                aria-label={`${video.channel.name}のチャンネルページに移動`}
              >
                <Avatar
                  src={getImageUrl(video.channel.photo)}
                  alt={video.channel.name}
                  className="w-8 h-8 flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-foreground group-hover/channel:text-primary transition-colors truncate">
                    {video.channel.name}
                  </p>
                  <p className="text-[11px] text-default-500 truncate">{channelDescription}</p>
                </div>
              </button>
              {isPending && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/60 rounded-md">
                  <Spinner color="primary" size="sm" />
                </div>
              )}
            </div>

            <Tooltip content={tooltipText} delay={800} placement="bottom-start" size="sm">
              <div className="flex items-center gap-1.5 text-xs text-default-500 tabular-nums pt-1 border-t border-divider/60 truncate">
                {liveViewerNumber && video.started && (
                  <>
                    <span className="font-semibold text-danger flex-shrink-0">
                      {liveViewerNumber} 視聴中
                    </span>
                    <span aria-hidden="true" className="text-default-300">
                      ·
                    </span>
                  </>
                )}
                <span className="truncate">{videoStatusText}</span>
              </div>
            </Tooltip>
          </div>
        </div>
      </Card>
    </div>
  );
}
