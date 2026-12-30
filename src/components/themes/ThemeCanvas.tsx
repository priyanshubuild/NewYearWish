import { Suspense, lazy } from 'react';
import type { ThemeId } from '../../../shared/validation';

const ReadyTheme = lazy(() =>
  import('./ReadyTheme').then((mod) => ({ default: mod.ReadyTheme }))
);
const RoseTheme = lazy(() =>
  import('./RoseTheme').then((mod) => ({ default: mod.RoseTheme }))
);

interface ThemeCanvasProps {
  theme: ThemeId | string;
  name?: string;
  message?: string;
  compact?: boolean;
  className?: string;
}

export function ThemeCanvas({
  theme,
  name,
  message,
  compact = false,
  className = '',
}: ThemeCanvasProps) {
  return (
    <Suspense fallback={<div className="theme-fallback" aria-hidden="true" />}>
      {theme === 'rose' ? (
        <RoseTheme
          name={name}
          message={message}
          compact={compact}
          className={className}
        />
      ) : (
        <ReadyTheme
          name={
            theme === 'lanterns'
              ? 'lanterns'
              : theme === 'bloom' || theme === 'letter-blooms'
                ? 'bloom'
                : 'fireworks'
          }
          className={className}
        />
      )}
    </Suspense>
  );
}
