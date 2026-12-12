/**
 * サーバー側での Referer 付与が必須なドメインのサフィックス一覧
 * YouTube / Google / Holodex 等の通常画像はブラウザから直接読み込むことで
 * Vercel Fast Origin Transfer の消費を抑える。
 */
export const PROXY_ALLOWED_HOST_SUFFIXES = ['hdslb.com', 'bilibili.com'] as const;

/**
 * 指定されたホスト名が `/api/image-proxy` の許可対象かどうかを判定する
 * （サブドメイン含むドット境界一致のみ許可）
 */
export function isProxyAllowedHost(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return PROXY_ALLOWED_HOST_SUFFIXES.some(
    (suffix) => normalized === suffix || normalized.endsWith(`.${suffix}`),
  );
}

/**
 * 必要に応じて画像URLをプロキシURLに変換する関数
 * Referer 検証によりブラウザ直接読み込みができない一部ドメインのみ `/api/image-proxy` を経由し、
 * それ以外の外部画像はそのまま返す。
 */
export function getImageUrl(url: string): string {
  if (!url) {
    return '';
  }

  // データURIや既にプロキシ済みのURL、相対パスはそのまま返す
  if (
    url.startsWith('data:') ||
    url.startsWith('/api/image-proxy') ||
    url.startsWith('/') ||
    url.startsWith('./') ||
    url.startsWith('../')
  ) {
    return url;
  }

  try {
    const urlObj = new URL(url);

    // プロキシが必要な許可ドメインのみ `/api/image-proxy` を経由する
    if (
      (urlObj.protocol === 'http:' || urlObj.protocol === 'https:') &&
      isProxyAllowedHost(urlObj.hostname)
    ) {
      return `/api/image-proxy?url=${encodeURIComponent(url)}`;
    }

    return url;
  } catch (_e) {
    // URLでない場合はそのまま返す
    return url;
  }
}
