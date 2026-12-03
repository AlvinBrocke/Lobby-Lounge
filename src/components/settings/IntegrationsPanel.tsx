"use client";

import { useState } from "react";
import { useAction, useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const button =
  "inline-flex items-center px-3.5 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-wait";

const API_BASE = `${process.env.NEXT_PUBLIC_CONVEX_SITE_URL}/tmm/v1`;

function formatDate(ms: number) {
  return new Date(ms).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

/**
 * Settings → Integrations: API keys that let TuneMyMusic import a library into
 * the venue (convex/tmm.ts). A key is shown once, right after it's created.
 */
export function IntegrationsPanel() {
  const { isAuthenticated } = useConvexAuth();
  const tokens = useQuery(api.apiTokens.list, isAuthenticated ? {} : "skip");
  const create = useAction(api.apiTokens.create);
  const revoke = useMutation(api.apiTokens.revoke);
  const [fresh, setFresh] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);

  async function generate() {
    setPending(true);
    try {
      setFresh((await create({ label: "TuneMyMusic" })).token);
      setCopied(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>TuneMyMusic</CardTitle>
        <CardDescription>
          Move playlists and favourites from another music service into Lobby
          Lounge. Keys can create and delete your playlists, so share them only
          with TuneMyMusic. They expire after 90 days.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {fresh && (
          <div
            role="status"
            className="rounded-lg border border-primary/30 bg-primary/5 p-3 flex flex-col gap-2"
          >
            <p className="text-xs font-bold text-foreground">
              Copy this key now. You won&apos;t be able to see it again.
            </p>
            <code className="text-xs break-all text-foreground">{fresh}</code>
            <button
              type="button"
              className="self-start text-xs font-bold text-primary hover:underline"
              onClick={async () => {
                await navigator.clipboard.writeText(fresh);
                setCopied(true);
              }}
            >
              {copied ? "Copied" : "Copy key"}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={generate}
          disabled={pending}
          className={`${button} self-start`}
        >
          {pending ? "Creating…" : "Create API key"}
        </button>

        {tokens === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : tokens.length === 0 ? (
          <p className="text-xs text-muted-foreground">No keys yet.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-foreground/5">
            {tokens.map((t) => {
              const expired = t.expiresAt <= Date.now();
              return (
                <li key={t._id} className="flex items-center gap-3 py-2.5">
                  <div className="flex-1 min-w-0 text-xs">
                    <div className="font-bold text-foreground">{t.label}</div>
                    <div className="text-muted-foreground">
                      Created {formatDate(t._creationTime)} ·{" "}
                      {expired
                        ? "Expired"
                        : `Expires ${formatDate(t.expiresAt)}`}
                      {t.lastUsedAt
                        ? ` · Last used ${formatDate(t.lastUsedAt)}`
                        : " · Never used"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => revoke({ id: t._id })}
                    className="text-xs font-bold text-destructive hover:underline shrink-0"
                  >
                    Revoke
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
