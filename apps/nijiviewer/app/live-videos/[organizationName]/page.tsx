import { UserGroupIcon } from '@heroicons/react/24/outline';
import NextImage from 'next/image';
import NextLink from 'next/link';
import type { JSX } from 'react';

import Videos from '@/components/videos';
import { organizationMap } from '@/const/organizations';
import { fetchLiveVideos } from '@/lib/data';
import { getImageUrl } from '@/lib/image-utils';

type Props = {
  params: Promise<{ organizationName: string }>;
};

export default async function LiveVideosPage({ params }: Props): Promise<JSX.Element> {
  const { organizationName } = await params;
  const decodedOrg = decodeURIComponent(organizationName);
  const currentOrg = organizationMap.find((o) => o.id === decodedOrg);

  if (!currentOrg) {
    return <>Request Error</>;
  }

  const videos = await fetchLiveVideos(decodedOrg);

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-divider">
        <div className="flex items-center gap-3">
          <NextImage
            alt={currentOrg.name}
            width={40}
            height={40}
            unoptimized
            className="w-10 h-10 rounded-full object-cover bg-content2 border border-divider flex-shrink-0"
            src={getImageUrl(
              `https://holodex.net/statics/channelImg/${currentOrg.channelId}/100.png`,
            )}
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {currentOrg.name}
            </h1>
            <p className="text-xs sm:text-sm text-default-500">ライブ配信・配信予定スケジュール</p>
          </div>
        </div>

        <NextLink
          href={`/channels/${encodeURIComponent(currentOrg.id)}`}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg bg-content2 hover:bg-content3 border border-divider text-xs sm:text-sm text-foreground font-medium transition-colors"
        >
          <UserGroupIcon className="w-4 h-4 text-default-500" />
          <span>所属ライバー一覧</span>
        </NextLink>
      </header>

      <Videos videos={videos} />
    </div>
  );
}
