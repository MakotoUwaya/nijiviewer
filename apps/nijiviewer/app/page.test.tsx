import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Video } from '@/lib/holodex';
import { mockPlaceholderVideo, mockStreamVideo } from '@/test/fixtures/holodex';

const { fetchLiveVideosMock, homeContentMock } = vi.hoisted(() => ({
  fetchLiveVideosMock: vi.fn(),
  homeContentMock: vi.fn((_props: { liveVideos: Video[] }) => null),
}));

vi.mock('@/lib/data', () => ({
  fetchLiveVideos: fetchLiveVideosMock,
}));

vi.mock('@/components/home-content', () => ({
  HomeContent: homeContentMock,
}));

import Home from './page';

describe('Home page (app/page.tsx)', () => {
  beforeEach(() => {
    fetchLiveVideosMock.mockReset();
    homeContentMock.mockClear();
  });

  it('fetches live videos for Nijisanji, sorts by viewers, and limits to top 12', async () => {
    const videos = Array.from({ length: 14 }, (_, idx) =>
      mockStreamVideo({
        id: `v${idx + 1}`,
        status: 'live',
        live_viewers: (idx + 1) * 100,
      }),
    );
    const upcoming = mockPlaceholderVideo({ id: 'u1' });

    fetchLiveVideosMock.mockResolvedValue([upcoming, ...videos]);

    const tree = await Home();
    const { render } = await import('@testing-library/react');
    render(tree);

    expect(fetchLiveVideosMock).toHaveBeenCalledWith('Nijisanji');
    expect(homeContentMock).toHaveBeenCalled();
    const [propsArg] = homeContentMock.mock.calls[0];
    expect(propsArg.liveVideos).toHaveLength(12);
    expect(propsArg.liveVideos[0].id).toBe('v14');
    expect(propsArg.liveVideos[11].id).toBe('v3');
  });

  it('treats videos without live_viewers as 0 when sorting', async () => {
    const live1 = mockStreamVideo({ id: 'v1', status: 'live' });
    delete (live1 as { live_viewers?: number }).live_viewers;
    const live2 = mockStreamVideo({
      id: 'v2',
      status: 'live',
      live_viewers: 10,
    });
    const live3 = mockStreamVideo({ id: 'v3', status: 'live' });
    delete (live3 as { live_viewers?: number }).live_viewers;

    fetchLiveVideosMock.mockResolvedValue([live1, live2, live3]);

    const tree = await Home();
    const { render } = await import('@testing-library/react');
    render(tree);

    const [propsArg] = homeContentMock.mock.calls[0];
    expect(propsArg.liveVideos[0].id).toBe('v2');
    expect(
      propsArg.liveVideos
        .map((v: { id: string }) => v.id)
        .slice(1)
        .toSorted(),
    ).toEqual(['v1', 'v3']);
  });

  it('passes an empty array when there are no live videos', async () => {
    fetchLiveVideosMock.mockResolvedValue([mockPlaceholderVideo()]);

    const tree = await Home();
    const { render } = await import('@testing-library/react');
    render(tree);

    const [propsArg] = homeContentMock.mock.calls[0];
    expect(propsArg.liveVideos).toEqual([]);
  });
});
