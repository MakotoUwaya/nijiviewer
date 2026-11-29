'use client';

import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Button, Spinner } from '@heroui/react';
import NextLink from 'next/link';
import { useEffect, useState } from 'react';

import { getChannelsAction } from '@/app/actions';
import ScrollToTopButton from '@/components/scroll-to-top-button';
import { SearchResultList } from '@/components/search-result';
import { useAuth } from '@/context/auth-context';
import { useFavoriteLiversList } from '@/hooks/use-favorites';
import type { Channel } from '@/lib/holodex';

export default function FavoritesEditPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { favorites, isLoading: isFavLoading } = useFavoriteLiversList();
  const [channels, setChannels] = useState<Channel[]>([]);
  const [isChannelsLoading, setIsChannelsLoading] = useState(false);

  useEffect(() => {
    const fetchChannels = async () => {
      if (favorites.length === 0) {
        setChannels([]);
        return;
      }
      setIsChannelsLoading(true);
      try {
        const ids = favorites.map((f) => f.liver_id);
        const data = await getChannelsAction(ids);
        setChannels(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsChannelsLoading(false);
      }
    };

    if (!isFavLoading) {
      fetchChannels();
    }
  }, [favorites, isFavLoading]);

  if (isAuthLoading || isFavLoading || isChannelsLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-12">
        <div className="rounded-xl border border-divider bg-content1 py-12 px-6 text-center text-sm text-default-600">
          ログインしてお気に入り機能を利用しましょう。
        </div>
      </div>
    );
  }

  if (favorites.length === 0) {
    return (
      <div className="py-12">
        <div className="rounded-xl border border-divider bg-content1 py-12 px-6 text-center text-sm text-default-600">
          お気に入りのライバーがいません。
        </div>
      </div>
    );
  }

  return (
    <div className="w-full py-6 sm:py-8 space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-divider">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Manage Favorite Livers
          </h1>
          <p className="text-xs sm:text-sm text-default-500 mt-0.5 tabular-nums">
            現在 {channels.length} 名をお気に入り登録中
          </p>
        </div>
        <Button
          as={NextLink}
          href="/favorites"
          size="sm"
          variant="flat"
          className="self-start sm:self-auto bg-content2 text-foreground font-medium"
          startContent={<ArrowLeftIcon className="w-4 h-4" />}
        >
          配信一覧に戻る
        </Button>
      </header>

      <SearchResultList channels={channels} />
      <ScrollToTopButton />
    </div>
  );
}
