import { action, internalMutation, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { assertOwner, requireBillingAdmin } from "./lib/auth";
import { TOKEN_TTL_MS, hashToken, newToken } from "./lib/apiAuth";

/**
 * Partner API tokens (Settings → Integrations). Same people as billing: the
 * owner or an org admin, never curators. Tokens act on the venue owner's rows.
 */

/** Creates a token and returns its plaintext. The only time it's ever readable. */
export const create = action({
  args: { label: v.string() },
  handler: async (ctx, { label }): Promise<{ token: string; expiresAt: number }> => {
    const clerkUserId = await requireBillingAdmin(ctx);
    const createdBy = (await ctx.auth.getUserIdentity())!.subject;
    // Generated here, not in the mutation: only actions get unseeded randomness.
    const token = newToken();
    const expiresAt = Date.now() + TOKEN_TTL_MS;
    await ctx.runMutation(internal.apiTokens.insert, {
      clerkUserId,
      createdBy,
      label: label.trim().slice(0, 60) || "TuneMyMusic",
      tokenHash: await hashToken(token),
      expiresAt,
    });
    return { token, expiresAt };
  },
});

export const insert = internalMutation({
  args: { clerkUserId: v.string(), createdBy: v.string(), label: v.string(), tokenHash: v.string(), expiresAt: v.number() },
  handler: async (ctx, args) => {
    await ctx.db.insert("apiTokens", args);
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    const clerkUserId = await requireBillingAdmin(ctx);
    const rows = await ctx.db
      .query("apiTokens")
      .withIndex("by_clerk_user", (q) => q.eq("clerkUserId", clerkUserId))
      .order("desc")
      .collect();
    return rows.map(({ tokenHash: _hash, ...row }) => row);
  },
});

export const revoke = mutation({
  args: { id: v.id("apiTokens") },
  handler: async (ctx, { id }) => {
    const clerkUserId = await requireBillingAdmin(ctx);
    assertOwner(await ctx.db.get(id), clerkUserId, "Token");
    await ctx.db.delete(id);
  },
});

/**
 * The venue a token acts for, or null when it's unknown or expired. A mutation
 * (not a query) so it can record `lastUsedAt`, at most once a minute.
 */
export const resolve = internalMutation({
  args: { tokenHash: v.string() },
  handler: async (ctx, { tokenHash }): Promise<string | null> => {
    const row = await ctx.db
      .query("apiTokens")
      .withIndex("by_hash", (q) => q.eq("tokenHash", tokenHash))
      .unique();
    const now = Date.now();
    if (!row || row.expiresAt <= now) return null;
    if (!row.lastUsedAt || now - row.lastUsedAt > 60_000) await ctx.db.patch(row._id, { lastUsedAt: now });
    return row.clerkUserId;
  },
});
