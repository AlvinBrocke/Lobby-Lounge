"use client";

import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";

// Shown for a moment while Clerk finishes Google/Apple sign-in: dark like the auth pages.
export default function SSOCallback() {
  return (
    <div className="ll-dark min-h-[100dvh]">
      <AuthenticateWithRedirectCallback />
    </div>
  );
}
