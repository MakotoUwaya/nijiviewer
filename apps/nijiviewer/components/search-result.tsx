'use client';

import {
  ArrowTopRightOnSquareIcon,
  CalendarIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { Card, CardBody, Image, Link } from '@heroui/react';
import NextLink from 'next/link';
import { useId } from 'react';

import { FavoriteButton } from '@/components/favorite-button';
import { type Channel, getChannelGroup } from '@/lib/holodex';
import { getImageUrl } from '@/lib/image-utils';

export function getElapsedTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();

  let years = now.getFullYear() - date.getFullYear();
  let months = now.getMonth() - date.getMonth();

  if (months < 0) {
    years--;
    months += 12;
  }

  if (years > 0 && months > 0) {
    return `(${years}年${months}ヵ月)`;
  }
  if (years > 0) {
    return `(${years}年)`;
  }
  if (months > 0) {
    return `(${months}ヵ月)`;
  }
  return '';
}

export function SearchResult({ channel }: { channel: Channel }) {
  const twitterIconId = useId();
  const group = getChannelGroup(channel);

  return (
    <Card className="bg-content1 border border-divider hover:border-default-300 dark:hover:border-default-200 shadow-none rounded-xl transition-colors duration-150">
      <CardBody className="p-4">
        <div className="flex gap-4 items-start">
          <NextLink
            href={`/liver/${channel.id}`}
            className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 rounded-xl overflow-hidden bg-content2 border border-divider/60"
          >
            <Image
              alt={channel.name}
              className="w-full h-full object-cover"
              removeWrapper
              radius="none"
              src={getImageUrl(channel.photo)}
              referrerPolicy="no-referrer"
            />
          </NextLink>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Link
                  as={NextLink}
                  className="text-base sm:text-lg font-bold text-foreground hover:text-primary line-clamp-1 leading-snug"
                  href={`/liver/${channel.id}`}
                >
                  {channel.name}
                </Link>
                {channel.english_name && channel.english_name !== channel.name && (
                  <p className="text-xs text-default-500 truncate mt-0.5">{channel.english_name}</p>
                )}
              </div>
              <FavoriteButton liverId={channel.id} className="flex-shrink-0" />
            </div>

            <div className="text-xs font-medium text-default-600 truncate">
              {channel.org || 'Independent'}
              {group ? ` / ${group}` : ''}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-default-500 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <UserGroupIcon className="w-3.5 h-3.5 flex-shrink-0" />
                <span>
                  {channel.subscriber_count
                    ? Number(channel.subscriber_count).toLocaleString('ja-JP')
                    : 'N/A'}
                </span>
              </span>

              {channel.video_count && (
                <span className="hidden sm:inline">
                  {Number(channel.video_count).toLocaleString('ja-JP')} videos
                </span>
              )}

              {channel.clip_count && (
                <span className="hidden sm:inline">
                  {Number(channel.clip_count).toLocaleString('ja-JP')} clips
                </span>
              )}

              {channel.published_at && (
                <span className="inline-flex items-center gap-1">
                  <CalendarIcon className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>
                    {`${new Date(channel.published_at).toLocaleDateString('ja-JP', {
                      year: 'numeric',
                      month: 'long',
                    })}${getElapsedTime(channel.published_at)}`}
                  </span>
                </span>
              )}
            </div>

            {channel.twitter && (
              <div>
                <Link
                  href={`https://x.com/${channel.twitter}`}
                  isExternal
                  className="inline-flex items-center gap-1 text-xs text-default-500 hover:text-primary transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5 fill-current flex-shrink-0"
                    role="img"
                    aria-labelledby={twitterIconId}
                  >
                    <title id={twitterIconId}>Twitter/X アイコン</title>
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <span>@{channel.twitter}</span>
                  <ArrowTopRightOnSquareIcon className="w-3 h-3" />
                </Link>
              </div>
            )}

            {channel.description && (
              <div className="hidden sm:block pt-0.5">
                <p
                  className="text-xs text-default-500 leading-relaxed line-clamp-2"
                  title={channel.description}
                >
                  {channel.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

export function SearchResultList({ channels }: { channels: Channel[] }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {channels.map((channel) => (
        <SearchResult key={channel.id} channel={channel} />
      ))}
    </div>
  );
}
