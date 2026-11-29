'use client';

import {
  ArrowTopRightOnSquareIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  MagnifyingGlassIcon,
  VideoCameraIcon,
} from '@heroicons/react/24/outline';
import {
  Accordion,
  AccordionItem,
  Avatar,
  Button,
  Card,
  CardBody,
  Input,
  Link,
  type Selection,
} from '@heroui/react';
import NextLink from 'next/link';
import { useMemo, useState } from 'react';

import { FavoriteButton } from '@/components/favorite-button';
import { TwitterIcon, YoutubeIcon } from '@/components/icons';
import type { Channel, Organization } from '@/lib/holodex';
import { getChannelGroup } from '@/lib/holodex';
import { getImageUrl } from '@/lib/image-utils';

interface ChannelListProps {
  organization: Organization;
  channels: Channel[];
}

interface GroupedChannels {
  groupName: string;
  channels: Channel[];
}

function formatSubscriberCount(countStr?: string): string {
  if (!countStr) return '';
  const count = Number.parseInt(countStr, 10);
  if (Number.isNaN(count)) return countStr;
  if (count >= 10000) {
    const man = count / 10000;
    return `${man >= 100 ? Math.floor(man) : Number(man.toFixed(1))}万人`;
  }
  if (count >= 1000) {
    return `${Number((count / 1000).toFixed(1))}千人`;
  }
  return `${count.toLocaleString()}人`;
}

export default function ChannelList({ organization, channels }: ChannelListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // チャンネルの検索フィルタリング
  const filteredChannels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return channels;
    return channels.filter((channel) => {
      const nameMatch = channel.name.toLowerCase().includes(query);
      const enNameMatch = channel.english_name?.toLowerCase().includes(query) ?? false;
      const groupMatch = channel.group?.toLowerCase().includes(query) ?? false;
      const suborgMatch = channel.suborg?.toLowerCase().includes(query) ?? false;
      return nameMatch || enNameMatch || groupMatch || suborgMatch;
    });
  }, [channels, searchQuery]);

  // API が返したグループ初出順とグループ内順序を保持して集約
  const groupedList: GroupedChannels[] = useMemo(() => {
    const map = new Map<string, Channel[]>();

    for (const channel of filteredChannels) {
      const groupName = channel.group?.trim() || getChannelGroup(channel) || 'Other';
      const existing = map.get(groupName);
      if (existing) {
        existing.push(channel);
      } else {
        map.set(groupName, [channel]);
      }
    }

    return Array.from(map, ([groupName, groupChannels]) => ({
      groupName,
      channels: groupChannels,
    }));
  }, [filteredChannels]);

  const allGroupKeys = useMemo(() => groupedList.map((g) => g.groupName), [groupedList]);
  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set(allGroupKeys));

  const handleExpandAll = () => {
    setSelectedKeys(new Set(allGroupKeys));
  };

  const handleCollapseAll = () => {
    setSelectedKeys(new Set());
  };

  return (
    <div className="space-y-6">
      {/* 組織ヘッダー・絞り込み */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-divider">
        <div className="flex items-center gap-3.5">
          <Avatar
            alt={organization.name}
            className="w-11 h-11 flex-shrink-0"
            src={getImageUrl(
              `https://holodex.net/statics/channelImg/${organization.channelId}/100.png`,
            )}
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {organization.name}
            </h1>
            <p className="text-xs sm:text-sm text-default-500 tabular-nums">
              全 {channels.length} チャンネル
              {searchQuery && ` (絞り込み: ${filteredChannels.length} 件)`}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
          <Input
            placeholder="ライバー名・グループ名で検索..."
            value={searchQuery}
            onValueChange={setSearchQuery}
            isClearable
            onClear={() => setSearchQuery('')}
            startContent={<MagnifyingGlassIcon className="w-4 h-4 text-default-400" />}
            size="sm"
            className="w-full sm:w-64"
            classNames={{
              inputWrapper:
                'bg-content2 hover:bg-content3/80 group-data-[focus=true]:bg-content1 border border-divider shadow-none rounded-lg h-9 min-h-9',
            }}
          />

          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              size="sm"
              variant="flat"
              className="bg-content2 text-default-700 font-medium"
              startContent={<ChevronDownIcon className="w-3.5 h-3.5" />}
              onPress={handleExpandAll}
            >
              すべて展開
            </Button>
            <Button
              size="sm"
              variant="flat"
              className="bg-content2 text-default-700 font-medium"
              startContent={<ChevronUpIcon className="w-3.5 h-3.5" />}
              onPress={handleCollapseAll}
            >
              すべて折りたたむ
            </Button>
          </div>
        </div>
      </header>

      {/* グループ別ライバー一覧 */}
      {groupedList.length === 0 ? (
        <div className="rounded-xl border border-divider bg-content1 text-center py-14 text-sm text-default-500">
          該当するチャンネルが見つかりませんでした
        </div>
      ) : (
        <Accordion
          selectionMode="multiple"
          selectedKeys={selectedKeys}
          onSelectionChange={setSelectedKeys}
          variant="splitted"
          className="px-0 gap-3"
        >
          {groupedList.map((group) => (
            <AccordionItem
              key={group.groupName}
              aria-label={group.groupName}
              title={
                <div className="flex items-baseline gap-2.5">
                  <span className="font-bold text-base text-foreground">{group.groupName}</span>
                  <span className="text-xs font-medium text-default-500 tabular-nums">
                    {group.channels.length} 名
                  </span>
                </div>
              }
              classNames={{
                base: 'border border-divider bg-content1 shadow-none rounded-xl',
                title: 'text-foreground',
                trigger: 'py-3.5 px-4',
                content: 'pt-0 pb-4 px-4',
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 mt-1">
                {group.channels.map((channel) => (
                  <Card
                    key={channel.id}
                    className="bg-background/60 border border-divider hover:border-default-300 dark:hover:border-default-200 shadow-none rounded-xl transition-colors duration-150"
                  >
                    <CardBody className="p-3.5">
                      <div className="flex items-start gap-3">
                        <Avatar
                          alt={channel.name}
                          src={getImageUrl(channel.photo)}
                          className="w-12 h-12 flex-shrink-0 rounded-full"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <Link
                              as={NextLink}
                              href={`/liver/${channel.id}`}
                              className="font-bold text-sm text-foreground hover:text-primary truncate"
                              title={channel.name}
                            >
                              {channel.name}
                            </Link>
                            <FavoriteButton liverId={channel.id} className="w-6 h-6 min-w-6" />
                          </div>

                          {channel.english_name && channel.english_name !== channel.name && (
                            <p
                              className="text-xs text-default-500 truncate"
                              title={channel.english_name}
                            >
                              {channel.english_name}
                            </p>
                          )}

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-default-500 tabular-nums">
                            {channel.subscriber_count && (
                              <span>登録者 {formatSubscriberCount(channel.subscriber_count)}</span>
                            )}
                            {channel.video_count != null && (
                              <span className="inline-flex items-center gap-1">
                                <VideoCameraIcon className="w-3.5 h-3.5" />
                                {Number(channel.video_count).toLocaleString()} 本
                              </span>
                            )}
                          </div>

                          <div className="mt-2.5 pt-2 border-t border-divider/60 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <Link
                                href={`https://www.youtube.com/channel/${channel.id}`}
                                isExternal
                                aria-label={`${channel.name} の YouTube チャンネル`}
                                className="text-default-400 hover:text-danger transition-colors"
                              >
                                <YoutubeIcon size={15} />
                              </Link>
                              {channel.twitter && (
                                <Link
                                  href={`https://twitter.com/${channel.twitter}`}
                                  isExternal
                                  aria-label={`${channel.name} の X (Twitter)`}
                                  className="text-default-400 hover:text-foreground transition-colors"
                                >
                                  <TwitterIcon size={15} />
                                </Link>
                              )}
                            </div>

                            <Link
                              as={NextLink}
                              href={`/liver/${channel.id}`}
                              className="text-xs font-medium text-primary flex items-center gap-0.5 hover:underline"
                            >
                              配信一覧
                              <ArrowTopRightOnSquareIcon className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
            </AccordionItem>
          ))}
        </Accordion>
      )}
    </div>
  );
}
