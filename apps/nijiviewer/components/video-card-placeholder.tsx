'use client';

import { ArrowTopRightOnSquareIcon } from '@heroicons/react/24/outline';
import { SignalIcon } from '@heroicons/react/24/solid';
import { Avatar, Card, Image } from '@heroui/react';
import { DateTime } from 'luxon';
import type { JSX } from 'react';

import type { PlaceholderVideo } from '@/lib/holodex';
import { formatVideoDuration, getChannelGroup, getVideoStatusText } from '@/lib/holodex';
import { getImageUrl } from '@/lib/image-utils';

const getDomain = (url: string): string => {
  try {
    return new URL(url).hostname;
  } catch {
    return 'External';
  }
};

export default function VideoCardPlaceholder(
  video: PlaceholderVideo & { started: boolean },
): JSX.Element {
  const channelGroup = getChannelGroup(video.channel);
  const channelDescription = `${video.channel.org}${channelGroup ? ` / ${channelGroup}` : ''}`;
  const domain = getDomain(video.link);
  const relativeActual = video.start_actual
    ? DateTime.fromISO(video.start_actual).toRelative()
    : null;
  const videoStatusText = video.started
    ? relativeActual
      ? `${domain} · Started ${relativeActual}`
      : domain
    : getVideoStatusText(video.start_scheduled) || domain;
  const displayTitle = video.jp_name || video.title;

  return (
    <div className="w-full h-full">
      <Card className="group h-full flex flex-col bg-content1 border border-divider hover:border-default-300 dark:hover:border-default-200 shadow-none rounded-xl overflow-hidden transition-colors duration-150">
        <a
          href={video.link}
          rel="noopener noreferrer"
          target="_blank"
          className="block w-full flex-shrink-0 focus-visible:outline-2 focus-visible:outline-primary"
        >
          <div className="relative w-full aspect-video bg-content2 overflow-hidden">
            <Image
              alt={displayTitle}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.02]"
              removeWrapper
              radius="none"
              src={getImageUrl(video.thumbnail)}
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-2 left-2 z-20 bg-black/75 backdrop-blur-sm text-white text-[11px] font-medium px-2 py-0.5 rounded-md flex items-center gap-1">
              <span>{domain}</span>
              <ArrowTopRightOnSquareIcon className="w-3 h-3" />
            </div>
            {video.status === 'live' ? (
              <div className="absolute bottom-2 right-2 bg-danger text-white text-[11px] leading-none px-2 py-1 rounded-md z-20 flex items-center gap-1 shadow-sm">
                <SignalIcon className="w-3 h-3" />
                <span className="font-bold tracking-wide">LIVE</span>
              </div>
            ) : (
              video.duration > 0 && (
                <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-medium leading-none px-1.5 py-1 rounded-md z-20 tabular-nums">
                  {formatVideoDuration(video.duration)}
                </div>
              )
            )}
          </div>
        </a>

        <div className="flex flex-col flex-1 justify-between p-3 gap-2.5">
          <a
            href={video.link}
            rel="noopener noreferrer"
            target="_blank"
            className="focus-visible:outline-2 focus-visible:outline-primary rounded-sm"
          >
            <h3 className="text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2 min-h-[2.5rem] break-words">
              {displayTitle}
            </h3>
          </a>

          <div className="flex flex-col gap-1.5 mt-auto">
            <div className="flex items-center gap-2.5">
              <Avatar
                src={getImageUrl(video.channel.photo)}
                alt={video.channel.name}
                className="w-8 h-8 flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-foreground truncate">{video.channel.name}</p>
                <p className="text-[11px] text-default-500 truncate">{channelDescription}</p>
              </div>
            </div>
            <p className="text-xs text-default-500 tabular-nums pt-1 border-t border-divider/60 truncate">
              {videoStatusText}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
