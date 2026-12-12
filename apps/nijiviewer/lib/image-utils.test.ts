import { describe, expect, it } from 'vitest';

import { getImageUrl, isProxyAllowedHost } from './image-utils';

describe('isProxyAllowedHost', () => {
  it.each([
    ['hdslb.com', true],
    ['i0.hdslb.com', true],
    ['I0.HDSLB.COM', true],
    ['bilibili.com', true],
    ['www.bilibili.com', true],
    ['evil-hdslb.com', false],
    ['notbilibili.com', false],
    ['i.ytimg.com', false],
    ['yt3.ggpht.com', false],
    ['holodex.net', false],
  ])('judges %s as %s', (hostname, expected) => {
    expect(isProxyAllowedHost(hostname)).toBe(expected);
  });
});

describe('getImageUrl', () => {
  it('returns empty string for empty input', () => {
    expect(getImageUrl('')).toBe('');
  });

  it('passes through data URIs, relative paths, and already-proxied URLs', () => {
    expect(getImageUrl('data:image/png;base64,abc')).toBe('data:image/png;base64,abc');
    expect(getImageUrl('/images/logo.png')).toBe('/images/logo.png');
    expect(getImageUrl('./avatar.png')).toBe('./avatar.png');
    expect(getImageUrl('../avatar.png')).toBe('../avatar.png');
    expect(getImageUrl('/api/image-proxy?url=https%3A%2F%2Fi0.hdslb.com%2Fa.jpg')).toBe(
      '/api/image-proxy?url=https%3A%2F%2Fi0.hdslb.com%2Fa.jpg',
    );
  });

  it('returns direct URL for YouTube and Holodex images without proxying', () => {
    const ytThumb = 'https://i.ytimg.com/vi/abc123/sddefault.jpg';
    const ytAvatar = 'https://yt3.ggpht.com/channel-avatar=s88';
    const holodexImg = 'https://holodex.net/statics/channelImg/UC123/100.png';

    expect(getImageUrl(ytThumb)).toBe(ytThumb);
    expect(getImageUrl(ytAvatar)).toBe(ytAvatar);
    expect(getImageUrl(holodexImg)).toBe(holodexImg);
  });

  it('routes Bilibili-family images through /api/image-proxy', () => {
    const bilibiliAvatar = 'https://i0.hdslb.com/bfs/face/example.jpg';
    expect(getImageUrl(bilibiliAvatar)).toBe(
      `/api/image-proxy?url=${encodeURIComponent(bilibiliAvatar)}`,
    );
  });

  it('does not proxy lookalike domains', () => {
    const lookalike = 'https://evil-hdslb.com/image.png';
    expect(getImageUrl(lookalike)).toBe(lookalike);
  });

  it('returns non-URL strings as-is', () => {
    expect(getImageUrl('not a url')).toBe('not a url');
  });
});
