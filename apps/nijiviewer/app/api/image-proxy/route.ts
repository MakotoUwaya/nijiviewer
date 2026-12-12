import { type NextRequest, NextResponse } from 'next/server';

import { isProxyAllowedHost } from '@/lib/image-utils';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const getExpectedHost = (request: NextRequest): string => {
  const forwardedHost = request.headers.get('x-forwarded-host');
  if (forwardedHost) {
    return forwardedHost.split(',')[0].trim().toLowerCase();
  }
  const host = request.headers.get('host');
  if (host) {
    return host.trim().toLowerCase();
  }
  return request.nextUrl.host.toLowerCase();
};

const matchesHost = (headerValue: string, expectedHost: string): boolean => {
  try {
    return new URL(headerValue).host.toLowerCase() === expectedHost;
  } catch {
    return false;
  }
};

/**
 * 自サイトからのリクエストのみ許可する（外部サイトからの直リンクやボット直叩きを遮断）
 */
const isSameOriginRequest = (request: NextRequest): boolean => {
  const expectedHost = getExpectedHost(request);
  const secFetchSite = request.headers.get('sec-fetch-site')?.toLowerCase();
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');

  if (secFetchSite && secFetchSite !== 'same-origin') {
    return false;
  }

  if (origin && !matchesHost(origin, expectedHost)) {
    return false;
  }

  if (referer && !matchesHost(referer, expectedHost)) {
    return false;
  }

  // Sec-Fetch-Site: same-origin、または自ホスト一致の Origin / Referer のいずれかを必須とする
  return secFetchSite === 'same-origin' || Boolean(origin) || Boolean(referer);
};

export async function GET(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const imageUrl = searchParams.get('url');

  if (!imageUrl) {
    return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 });
  }

  let url: URL;
  try {
    url = new URL(imageUrl);
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
  }

  // セキュリティ上の理由から、http/https 以外は拒否
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    return NextResponse.json({ error: 'Invalid protocol' }, { status: 400 });
  }

  // 許可ドメイン以外は拒否（オープンプロキシ / SSRF 対策）
  if (!isProxyAllowedHost(url.hostname)) {
    return NextResponse.json({ error: 'Host not allowed' }, { status: 403 });
  }

  try {
    const fetchHeaders: Record<string, string> = {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/139.0.0.0 Safari/537.36',
      Accept: 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      Referer: 'https://www.bilibili.com/',
    };

    const response = await fetch(url.toString(), {
      headers: fetchHeaders,
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch image' }, { status: response.status });
    }

    const contentLengthHeader = response.headers.get('Content-Length');
    if (contentLengthHeader) {
      const contentLength = Number(contentLengthHeader);
      if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_BYTES) {
        return NextResponse.json({ error: 'Image too large' }, { status: 413 });
      }
    }

    const contentType = response.headers.get('Content-Type') || '';

    // 取得したコンテンツが画像でない場合はエラーを返す（SSRF対策の一環）
    if (!contentType.startsWith('image/') && contentType !== 'application/octet-stream') {
      return NextResponse.json({ error: 'URL did not return an image' }, { status: 400 });
    }

    const imageBuffer = await response.arrayBuffer();
    if (imageBuffer.byteLength > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: 'Image too large' }, { status: 413 });
    }

    return new NextResponse(imageBuffer, {
      headers: {
        'Content-Type': contentType || 'image/jpeg',
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
        'CDN-Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=86400',
        'Vercel-CDN-Cache-Control': 'public, s-maxage=604800, stale-while-revalidate=86400',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('Image proxy error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
