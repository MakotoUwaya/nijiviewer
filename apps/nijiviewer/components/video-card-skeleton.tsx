'use client';

import { Card, Skeleton } from '@heroui/react';
import type { JSX } from 'react';

export default function VideoCardSkeleton(): JSX.Element {
  return (
    <div className="w-full h-full">
      <Card className="h-full flex flex-col bg-content1 border border-divider shadow-none rounded-xl overflow-hidden">
        <Skeleton className="w-full aspect-video">
          <div className="w-full aspect-video bg-content2" />
        </Skeleton>
        <div className="flex flex-col gap-2.5 p-3">
          <Skeleton className="w-11/12 rounded-md">
            <div className="h-4 rounded-md bg-content2" />
          </Skeleton>
          <Skeleton className="w-3/4 rounded-md">
            <div className="h-4 rounded-md bg-content2" />
          </Skeleton>
          <div className="flex items-center gap-2.5 pt-1">
            <Skeleton className="w-8 h-8 rounded-full flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-content2" />
            </Skeleton>
            <div className="flex-1 space-y-1.5">
              <Skeleton className="w-2/3 rounded-md">
                <div className="h-3 rounded-md bg-content2" />
              </Skeleton>
              <Skeleton className="w-1/2 rounded-md">
                <div className="h-2.5 rounded-md bg-content2" />
              </Skeleton>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
