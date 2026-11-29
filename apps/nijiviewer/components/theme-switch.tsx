'use client';

import type { SwitchProps } from '@heroui/react';
import clsx from 'clsx';
import { useTheme } from 'next-themes';
import { type FC, useEffect, useState } from 'react';

import { MoonFilledIcon, SunFilledIcon } from './icons';

export interface ThemeSwitchProps {
  className?: string;
  classNames?: SwitchProps['classNames'];
}

export const ThemeSwitch: FC<ThemeSwitchProps> = ({ className, classNames }) => {
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-8 h-8" />;
  }

  const isLight = resolvedTheme === 'light';
  const toggleTheme = (): void => {
    setTheme(isLight ? 'dark' : 'light');
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isLight ? 'dark' : 'light'} mode`}
      className={clsx(
        'w-8 h-8 rounded-lg flex items-center justify-center text-default-500 hover:text-foreground hover:bg-content2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary',
        className,
        classNames?.base,
        classNames?.wrapper,
      )}
    >
      {isLight ? <MoonFilledIcon size={20} /> : <SunFilledIcon size={20} />}
    </button>
  );
};
