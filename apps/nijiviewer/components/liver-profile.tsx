'use client';

import {
  ArrowTopRightOnSquareIcon,
  CalendarIcon,
  ChevronDownIcon,
  LinkIcon,
  MusicalNoteIcon,
  ShoppingBagIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { Card, CardBody, Image, Link } from '@heroui/react';
import type { ReactNode } from 'react';

import { FavoriteButton } from '@/components/favorite-button';
import { YoutubeIcon } from '@/components/icons';
import { getElapsedTime } from '@/components/search-result';
import type { Channel } from '@/lib/holodex';
import { getChannelGroup } from '@/lib/holodex';
import { getImageUrl } from '@/lib/image-utils';
import { getInuiFansMusicUrl, getLiverExternalLinks } from '@/lib/liver-links';

interface LiverProfileProps {
  channel: Channel;
}

const urlPattern = /(https?:\/\/[^\s<>"']+)/g;

function formatCount(value?: string): string {
  return value ? Number(value).toLocaleString('ja-JP') : 'N/A';
}

function renderLinkedText(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(urlPattern)) {
    const url = match[0];
    const start = match.index ?? 0;

    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start));
    }

    nodes.push(
      <Link
        key={`${url}-${start}`}
        className="break-all text-primary"
        href={url}
        isExternal
        size="sm"
      >
        {url}
      </Link>,
    );
    lastIndex = start + url.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export default function LiverProfile({ channel }: LiverProfileProps) {
  const externalLinks = getLiverExternalLinks(channel);
  const musicUrl = getInuiFansMusicUrl(channel);
  const group = getChannelGroup(channel);

  return (
    <Card className="bg-content1 border border-divider shadow-none rounded-2xl">
      <CardBody className="p-5 sm:p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-start">
          {/* ライバー肖像アイコン */}
          <div className="flex justify-center md:block md:flex-shrink-0">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden bg-content2 border border-divider">
              <Image
                alt={channel.name}
                className="w-full h-full object-cover"
                removeWrapper
                radius="none"
                src={getImageUrl(channel.photo)}
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-4">
            {/* 所属・名前・お気に入り操作 */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-default-500 mb-1">
                  {channel.org || 'Independent'}
                  {group ? ` / ${group}` : ''}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground leading-tight">
                  {channel.name}
                </h1>
                {channel.english_name && channel.english_name !== channel.name && (
                  <p className="mt-0.5 text-sm text-default-500">{channel.english_name}</p>
                )}
              </div>
              <FavoriteButton liverId={channel.id} className="flex-shrink-0" />
            </div>

            {/* 統計データ（桁揃え tabular-nums） */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl bg-content2/70 border border-divider/60 px-3.5 py-2.5">
                <div className="flex items-center gap-1 text-xs text-default-500">
                  <UserGroupIcon className="h-3.5 w-3.5 flex-shrink-0" />
                  <span>Subscribers</span>
                </div>
                <div className="mt-1 text-base font-bold text-foreground tabular-nums">
                  {formatCount(channel.subscriber_count)}
                </div>
              </div>

              {channel.view_count && (
                <div className="rounded-xl bg-content2/70 border border-divider/60 px-3.5 py-2.5">
                  <div className="text-xs text-default-500">Views</div>
                  <div className="mt-1 text-base font-bold text-foreground tabular-nums">
                    {formatCount(channel.view_count)}
                  </div>
                </div>
              )}

              {channel.video_count && (
                <div className="rounded-xl bg-content2/70 border border-divider/60 px-3.5 py-2.5">
                  <div className="text-xs text-default-500">Videos</div>
                  <div className="mt-1 text-base font-bold text-foreground tabular-nums">
                    {formatCount(channel.video_count)}
                  </div>
                </div>
              )}

              {channel.clip_count && (
                <div className="rounded-xl bg-content2/70 border border-divider/60 px-3.5 py-2.5">
                  <div className="text-xs text-default-500">Clips</div>
                  <div className="mt-1 text-base font-bold text-foreground tabular-nums">
                    {formatCount(channel.clip_count)}
                  </div>
                </div>
              )}
            </div>

            {/* 外部リンク群（虹色の背景乱立をやめ、落ち着いた統一サーフェスへ整理） */}
            <div className="flex flex-wrap gap-2">
              <Link
                className="inline-flex items-center gap-1.5 rounded-lg bg-content2 hover:bg-content3 border border-divider px-3 py-1.5 text-xs sm:text-sm font-medium text-foreground transition-colors"
                href={`https://youtube.com/channel/${channel.id}`}
                isExternal
              >
                <span className="text-danger flex-shrink-0">
                  <YoutubeIcon size={16} />
                </span>
                <span>YouTube Channel</span>
                <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 text-default-400" />
              </Link>

              {channel.twitter && (
                <Link
                  className="inline-flex items-center gap-1.5 rounded-lg bg-content2/70 hover:bg-content2 border border-divider px-3 py-1.5 text-xs sm:text-sm font-medium text-default-700 hover:text-foreground transition-colors"
                  href={`https://x.com/${channel.twitter}`}
                  isExternal
                >
                  <span>@{channel.twitter}</span>
                  <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 text-default-400" />
                </Link>
              )}

              {musicUrl && (
                <Link
                  className="inline-flex items-center gap-1.5 rounded-lg bg-content2/70 hover:bg-content2 border border-divider px-3 py-1.5 text-xs sm:text-sm font-medium text-default-700 hover:text-foreground transition-colors"
                  href={musicUrl}
                  isExternal
                >
                  <MusicalNoteIcon className="h-4 w-4 text-default-500" />
                  <span>Music</span>
                  <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 text-default-400" />
                </Link>
              )}

              {externalLinks.map((externalLink) => (
                <Link
                  key={externalLink.url}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-content2/70 hover:bg-content2 border border-divider px-3 py-1.5 text-xs sm:text-sm font-medium text-default-700 hover:text-foreground transition-colors"
                  href={externalLink.url}
                  isExternal
                >
                  <ShoppingBagIcon className="h-4 w-4 text-default-500" />
                  <span>{externalLink.label}</span>
                  <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 text-default-400" />
                </Link>
              ))}
            </div>

            {/* 折りたたみプロフィール詳細（本文幅 <= 65ch を維持） */}
            {(channel.description || channel.published_at) && (
              <details className="group rounded-xl border border-divider bg-content2/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-2.5 text-xs sm:text-sm font-medium text-default-700 hover:text-foreground transition-colors">
                  <span>Details</span>
                  <ChevronDownIcon className="h-4 w-4 text-default-400 transition-transform duration-200 group-open:rotate-180" />
                </summary>

                <div className="border-t border-divider space-y-3 px-4 py-3.5 text-sm">
                  {channel.published_at && (
                    <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-default-600 tabular-nums">
                      <CalendarIcon className="h-4 w-4 text-default-400" />
                      <span className="font-medium text-foreground">Started:</span>
                      <span>
                        {new Date(channel.published_at).toLocaleDateString('ja-JP', {
                          year: 'numeric',
                          month: 'long',
                        })}
                        {getElapsedTime(channel.published_at)}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-default-600">
                    <LinkIcon className="h-4 w-4 text-default-400" />
                    <span className="font-medium text-foreground">Channel ID:</span>
                    <span className="break-all font-mono text-xs">{channel.id}</span>
                  </div>

                  {channel.description && (
                    <p className="whitespace-pre-wrap break-words leading-relaxed text-xs sm:text-sm text-default-600 max-w-[65ch]">
                      {renderLinkedText(channel.description)}
                    </p>
                  )}
                </div>
              </details>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
