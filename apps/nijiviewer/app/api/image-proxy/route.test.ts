import { http, HttpResponse } from 'msw';
import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { server } from '@/test/msw/server';

import { GET } from './route';

const buildRequest = (
  params?: Record<string, string>,
  headers: Record<string, string> = { 'sec-fetch-site': 'same-origin' },
): NextRequest => {
  const url = new URL('http://localhost/api/image-proxy');
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }
  }
  return new NextRequest(url, { headers });
};

interface UpstreamCapture {
  referer: string | null;
}

const arrangeUpstreamImage = (
  url: string,
  options: { contentType?: string; bytes?: Uint8Array; contentLength?: string } = {},
): UpstreamCapture => {
  const captured: UpstreamCapture = { referer: null };
  const bytes = options.bytes ?? new Uint8Array([1]);
  const contentType = options.contentType ?? 'image/png';
  server.use(
    http.get(url, ({ request }) => {
      captured.referer = request.headers.get('Referer');
      const headers: Record<string, string> = { 'Content-Type': contentType };
      if (options.contentLength) {
        headers['Content-Length'] = options.contentLength;
      }
      return HttpResponse.arrayBuffer(bytes.buffer, { headers });
    }),
  );
  return captured;
};

describe('GET /api/image-proxy', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('same-origin protection', () => {
    it('returns 403 when Sec-Fetch-Site, Origin, and Referer are all absent', async () => {
      const res = await GET(buildRequest({ url: 'https://i0.hdslb.com/cat.png' }, {}));
      expect(res.status).toBe(403);
      await expect(res.json()).resolves.toEqual({ error: 'Forbidden' });
    });

    it('returns 403 when Sec-Fetch-Site is cross-site', async () => {
      const res = await GET(
        buildRequest(
          { url: 'https://i0.hdslb.com/cat.png' },
          { 'sec-fetch-site': 'cross-site', referer: 'https://evil.example/' },
        ),
      );
      expect(res.status).toBe(403);
    });

    it('returns 403 when Referer host does not match request host', async () => {
      const res = await GET(
        buildRequest({ url: 'https://i0.hdslb.com/cat.png' }, { referer: 'https://evil.example/' }),
      );
      expect(res.status).toBe(403);
    });

    it('allows requests with matching Referer host even without Sec-Fetch-Site', async () => {
      const upstreamUrl = 'https://i0.hdslb.com/cat.png';
      arrangeUpstreamImage(upstreamUrl);

      const res = await GET(
        buildRequest(
          { url: upstreamUrl },
          { host: 'nijiviewer.example.com', referer: 'https://nijiviewer.example.com/live' },
        ),
      );
      expect(res.status).toBe(200);
    });
  });

  it('returns 400 when url param is missing', async () => {
    const res = await GET(buildRequest());
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({
      error: 'URL parameter is required',
    });
  });

  it('returns 400 when the URL string is malformed', async () => {
    const res = await GET(buildRequest({ url: 'not a url' }));
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({
      error: 'Invalid URL',
    });
  });

  it('returns 400 for non-http(s) protocols', async () => {
    const res = await GET(buildRequest({ url: 'file:///etc/passwd' }));
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({ error: 'Invalid protocol' });
  });

  it.each([
    ['arbitrary host', 'https://example.com/cat.png'],
    ['YouTube thumbnail', 'https://i.ytimg.com/vi/abc/sddefault.jpg'],
    ['lookalike domain', 'https://evil-hdslb.com/cat.png'],
    ['internal IP', 'http://169.254.169.254/latest/meta-data/'],
  ])('returns 403 for disallowed host (%s)', async (_label, upstreamUrl) => {
    const res = await GET(buildRequest({ url: upstreamUrl }));
    expect(res.status).toBe(403);
    await expect(res.json()).resolves.toEqual({ error: 'Host not allowed' });
  });

  it('proxies an allowed Bilibili image with strong CDN caching and no wildcard CORS', async () => {
    const upstreamUrl = 'https://i0.hdslb.com/cat.png';
    const bytes = new Uint8Array([1, 2, 3, 4]);
    const captured = arrangeUpstreamImage(upstreamUrl, { bytes });

    const res = await GET(buildRequest({ url: upstreamUrl }));
    expect(res.status).toBe(200);
    expect(captured.referer).toBe('https://www.bilibili.com/');
    expect(res.headers.get('Content-Type')).toBe('image/png');
    expect(res.headers.get('Cache-Control')).toContain('max-age=86400');
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=604800');
    expect(res.headers.get('Vercel-CDN-Cache-Control')).toContain('s-maxage=604800');
    expect(res.headers.get('Access-Control-Allow-Origin')).toBeNull();
    const buf = await res.arrayBuffer();
    expect(new Uint8Array(buf)).toEqual(bytes);
  });

  it('passes through application/octet-stream as-is', async () => {
    const upstreamUrl = 'https://www.bilibili.com/no-type.bin';
    arrangeUpstreamImage(upstreamUrl, {
      contentType: 'application/octet-stream',
    });

    const res = await GET(buildRequest({ url: upstreamUrl }));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('application/octet-stream');
  });

  it('rejects responses whose Content-Type is not an image', async () => {
    const upstreamUrl = 'https://i0.hdslb.com/page.html';
    server.use(
      http.get(upstreamUrl, () =>
        HttpResponse.text('<html />', {
          headers: { 'Content-Type': 'text/html' },
        }),
      ),
    );

    const res = await GET(buildRequest({ url: upstreamUrl }));
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toEqual({
      error: 'URL did not return an image',
    });
  });

  it('returns 413 when upstream Content-Length exceeds 5 MB', async () => {
    const upstreamUrl = 'https://i0.hdslb.com/huge.png';
    arrangeUpstreamImage(upstreamUrl, {
      contentLength: String(6 * 1024 * 1024),
    });

    const res = await GET(buildRequest({ url: upstreamUrl }));
    expect(res.status).toBe(413);
    await expect(res.json()).resolves.toEqual({ error: 'Image too large' });
  });

  it('returns the upstream status when fetch responds with a non-OK status', async () => {
    const upstreamUrl = 'https://i0.hdslb.com/missing.png';
    server.use(http.get(upstreamUrl, () => HttpResponse.text('not found', { status: 404 })));

    const res = await GET(buildRequest({ url: upstreamUrl }));
    expect(res.status).toBe(404);
    await expect(res.json()).resolves.toEqual({
      error: 'Failed to fetch image',
    });
  });

  it('returns 500 when the upstream fetch fails', async () => {
    const upstreamUrl = 'https://i0.hdslb.com/error.png';
    server.use(http.get(upstreamUrl, () => HttpResponse.error()));

    const res = await GET(buildRequest({ url: upstreamUrl }));
    expect(res.status).toBe(500);
    await expect(res.json()).resolves.toEqual({
      error: 'Internal server error',
    });
    expect(console.error).toHaveBeenCalled();
  });
});
