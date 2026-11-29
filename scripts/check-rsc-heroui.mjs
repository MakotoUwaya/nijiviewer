import fs from 'node:fs';
import path from 'node:path';

/**
 * Next.js App Router の Server Component（先頭に 'use client' が無いファイル）から
 * `@heroui/react` が直接インポートされていないか検査する。
 * HeroUI のバレルは内部で React.createContext を呼ぶため、RSC から直接読み込むと next build 時に失敗する。
 */
const targetDir = path.resolve(process.cwd(), process.argv[2] ?? 'app');
const violations = [];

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
    const trimmed = content.trimStart();
    const isClientComponent =
      trimmed.startsWith("'use client'") || trimmed.startsWith('"use client"');
    if (isClientComponent) {
      continue;
    }
    if (/from\s+['"]@heroui\/react['"]/.test(content)) {
      violations.push(path.relative(process.cwd(), fullPath));
    }
  }
};

walk(targetDir);

if (violations.length > 0) {
  console.error(
    "Error: Server Component から '@heroui/react' を直接インポートしています（next build で createContext エラーになります）。'use client' 付きの Client Component 経由にしてください:",
  );
  for (const file of violations) {
    console.error(`  - ${file}`);
  }
  process.exit(1);
}
