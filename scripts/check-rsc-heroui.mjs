import fs from 'node:fs';
import path from 'node:path';

/**
 * Next.js App Router の Server Component（先頭に 'use client' が無いファイル）から
 * `@heroui/*` が直接インポート／再エクスポートされていないか検査する。
 * HeroUI は内部で React.createContext を呼ぶため、RSC から直接読み込むと next build 時に失敗する。
 */
const targetDir = path.resolve(process.cwd(), process.argv[2] ?? 'app');
const violations = [];

/** コメント（行コメント・ブロックコメント）を除去して誤検知を防ぐ */
const stripComments = (source) =>
  source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/.*$/gm, '$1');

const hasDirectHeroUiImport = (source) => {
  const cleaned = stripComments(source);
  // import type はランタイムに影響しないため除外しつつ、値 import / export ... from '@heroui/*' / 副作用 import を検知
  const importOrExportFrom =
    /^\s*(?:import(?!\s+type\b)|export(?!\s+type\b))[\s\S]*?\bfrom\s+['"]@heroui\/[^'"]+['"]/gm;
  const sideEffectImport = /^\s*import\s+['"]@heroui\/[^'"]+['"]/gm;
  return importOrExportFrom.test(cleaned) || sideEffectImport.test(cleaned);
};

const walk = (dir) => {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }
    if (!/\.(ts|tsx)$/.test(entry.name) || /\.(test|spec)\.(ts|tsx)$/.test(entry.name)) {
      continue;
    }
    const content = fs.readFileSync(fullPath, 'utf8');
    const trimmed = stripComments(content).trimStart();
    const isClientComponent =
      trimmed.startsWith("'use client'") || trimmed.startsWith('"use client"');
    if (isClientComponent) {
      continue;
    }
    if (hasDirectHeroUiImport(content)) {
      violations.push(path.relative(process.cwd(), fullPath));
    }
  }
};

walk(targetDir);

if (violations.length > 0) {
  console.error(
    "Error: Server Component から '@heroui/*' を直接インポートしています（next build で createContext エラーになります）。'use client' 付きの Client Component 経由にしてください:",
  );
  for (const file of violations) {
    console.error(`  - ${file}`);
  }
  process.exit(1);
}
