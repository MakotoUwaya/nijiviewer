'use client';

import { AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';
import { Button, Link, Spinner } from '@heroui/react';
import NextLink from 'next/link';
import { useEffect, useState } from 'react';

import { getFavoritesLiveVideosAction } from '@/app/actions';
import ScrollToTopButton from '@/components/scroll-to-top-button';
import Videos from '@/components/videos';
import { useAuth } from '@/context/auth-context';
import { useFavoriteLiversList } from '@/hooks/use-favorites';
import type { Video } from '@/lib/holodex';

export default function FavoritesPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { favorites, isLoading: isFavLoading } = useFavoriteLiversList();
  const [videos, setVideos] = useState<Video[]>([]);
  const [isVideosLoading, setIsVideosLoading] = useState(false);

  useEffect(() => {
    const fetchVideos = async () => {
      if (favorites.length === 0) {
        setVideos([]);
        return;
      }
      setIsVideosLoading(true);
      try {
        const ids = favorites.map((f) => f.liver_id);
        const data = await getFavoritesLiveVideosAction(ids);
        setVideos(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsVideosLoading(false);
      }
    };

    if (!isFavLoading) {
      fetchVideos();
    }
  }, [favorites, isFavLoading]);

  if (isAuthLoading || isFavLoading || isVideosLoading) {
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
      <section className="flex flex-col w-full gap-6 py-6 sm:py-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-divider">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              Favorite Live Videos
            </h1>
            <p className="text-xs sm:text-sm text-default-500 mt-0.5">
              登録したお気に入りライバーの配信・予定枠
            </p>
          </div>
          <Button
            as={NextLink}
            href="/favorites/edit"
            color="primary"
            variant="flat"
            size="sm"
            className="font-semibold self-start sm:self-auto"
            startContent={<AdjustmentsHorizontalIcon className="w-4 h-4" />}
          >
            Manage Favorites
          </Button>
        </header>

        <div className="rounded-xl border border-divider bg-content1 py-14 px-6 text-center text-sm text-default-600 leading-relaxed">
          お気に入りのライバーがいません。
          <br />
          <Link as={NextLink} href="/favorites/edit" className="mt-2 text-primary font-medium">
            Manage Favorites
          </Link>
          から追加してください。
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col w-full gap-6 py-6 sm:py-8">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-divider">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Favorite Live Videos
          </h1>
          <p className="text-xs sm:text-sm text-default-500 mt-0.5 tabular-nums">
            登録中 {favorites.length} 名の配信・予定スケジュール
          </p>
        </div>
        <Button
          as={NextLink}
          href="/favorites/edit"
          color="primary"
          variant="flat"
          size="sm"
          className="font-semibold self-start sm:self-auto"
          startContent={<AdjustmentsHorizontalIcon className="w-4 h-4" />}
        >
          Manage Favorites
        </Button>
      </header>

      <Videos videos={videos} />
      <ScrollToTopButton />
    </section>
  );
}
