'use client';

/**
 * Client-side providers wrapper.
 * Includes AuthProvider for authentication state.
 */

import { AuthProvider } from '@/lib/auth';

export function Providers({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
