import type { JSX } from 'react';

export default function LiverSearchLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return <section className="w-full py-6 sm:py-8">{children}</section>;
}
