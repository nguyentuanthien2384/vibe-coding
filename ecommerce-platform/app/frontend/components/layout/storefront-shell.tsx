import type { ReactNode } from 'react';

interface StorefrontShellProps {
  children: ReactNode;
}

/**
 * Passthrough wrapper retained for backward compatibility; shared chrome
 * (Header, Footer, CartDrawer, Toast) is mounted once in RootStorefrontShell.
 */
export function StorefrontShell({ children }: StorefrontShellProps) {
  return <>{children}</>;
}
