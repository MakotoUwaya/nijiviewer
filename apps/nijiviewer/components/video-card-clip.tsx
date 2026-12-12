'use client';

import { Avatar, Card, Image, Tooltip } from '@heroui/react';
import { DateTime } from 'luxon';
import type { JSX, MouseEvent } from 'react';
import { useState } from 'react';

import { useYouTubePlayer } from '@/hooks/useYouTubePlayerContext';
import type { ClipVideo } from '@/lib/holodex';
import { formatVideoDuration } from '@/lib/holodex';
import { getImageUrl } from '@/lib/image-utils';
import { sendVideoPlayEvent } from '@/metrics/events';

/**
 * 指定されたDateTimeが、現在の日付よりも前の日付かどうかを判定
 */
const isPreviousDay = (targetDateTime: DateTime): boolean => {
  const startOfToday = DateTime.now().startOf('day');
  const startOfTargetDay = targetDateTime.startOf('day');
  return startOfTargetDay < startOfToday;
};

const getStarted = (target: string | undefined): string => {
  if (!target) {
    return '';
  }
  const targetDateTime = DateTime.fromISO(target);
  return isPreviousDay(targetDateTime)
    ? targetDateTime.toFormat('yyyy-MM-dd HH:mm') || ''
    : targetDateTime.toRelative() || '';
};

export default function VideoCardClip(video: ClipVideo & { started: boolean }): JSX.Element {
  const { playVideo } = useYouTubePlayer();
  const [useHqFallback, setUseHqFallback] = useState(false);
  // YouTubeの動画ID形式（11文字）であればインアプリ再生対象とする
  const isYouTubeVideo = /^[a-zA-Z0-9_-]{11}$/.test(video.id || '');
  const videoStatusText = getStarted(video.available_at || '');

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

  return (
    <div className="w-full h-full">
      <Card className="group h-full flex flex-col bg-content1 border border-divider hover:border-default-300 dark:hover:border-default-200 shadow-none rounded-xl overflow-hidden transition-colors duration-150">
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
            {video.duration > 0 && (
              <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-medium leading-none px-1.5 py-1 rounded-md z-20 tabular-nums">
                {formatVideoDuration(video.duration)}
              </div>
            )}
          </div>
        </button>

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
            <div className="flex items-center gap-2.5">
              <Avatar
                src={getImageUrl(video.channel.photo)}
                alt={video.channel.name}
                className="w-8 h-8 flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-foreground truncate">{video.channel.name}</p>
                <p className="text-[11px] text-default-500">切り抜きチャンネル</p>
              </div>
            </div>

            {videoStatusText && (
              <Tooltip content={videoStatusText} delay={800} placement="bottom-start" size="sm">
                <p className="text-xs text-default-500 tabular-nums pt-1 border-t border-divider/60 truncate">
                  {videoStatusText}
                </p>
              </Tooltip>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
