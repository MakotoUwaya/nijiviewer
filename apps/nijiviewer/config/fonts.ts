import { Fira_Code as FontMono, Inter as FontSans, Noto_Sans_JP as FontJp } from 'next/font/google';

export const fontSans = FontSans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const fontJp = FontJp({
  weight: ['400', '500', '600', '700'],
  preload: false,
  variable: '--font-jp',
  display: 'swap',
});

export const fontMono = FontMono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});
