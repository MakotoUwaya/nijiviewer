import { Suspense } from 'react';

import { Search } from '@/components/search';
import { SearchResultList } from '@/components/search-result';
import { searchChannels } from '@/lib/data';

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function LiverSearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const channels = q ? await searchChannels(q) : [];

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-divider">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Liver List
          </h1>
          <p className="text-xs sm:text-sm text-default-500">
            ライバー名・英語表記からチャンネルを検索し、配信アーカイブやお気に入りへ登録できます。
          </p>
        </div>

        <div className="w-full md:w-80 flex-shrink-0">
          <Suspense fallback={<div className="h-10 w-full bg-content2 rounded-lg animate-pulse" />}>
            <Search placeholder="ライバー名で検索..." />
          </Suspense>
        </div>
      </header>

      {q ? (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
              {`Search Results for "${q}"`}
            </h2>
            {channels.length > 0 && (
              <span className="text-xs font-medium text-default-500 tabular-nums">
                {channels.length}件
              </span>
            )}
          </div>

          {channels.length === 0 ? (
            <div className="rounded-xl border border-divider bg-content1 py-14 px-6 text-center text-sm text-default-500">
              No livers found
            </div>
          ) : (
            <SearchResultList channels={channels} />
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-divider bg-content1 py-14 px-6 text-center text-sm text-default-500">
          検索バーにライバー名を入力して Enter キーで検索してください。
        </div>
      )}
    </div>
  );
}
