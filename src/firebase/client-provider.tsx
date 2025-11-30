
'use client';
import { initializeFirebase } from '.';
// Important: This provider is used to share the Firebase App
// with all the other providers and avoid re-initializing it.
// It should never be used directly by components.
// It is used in the RootLayout to wrap the other providers.

let app: ReturnType<typeof initializeFirebase>;

export function FirebaseClientProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!app) {
    app = initializeFirebase();
  }
  return <>{children}</>;
}
