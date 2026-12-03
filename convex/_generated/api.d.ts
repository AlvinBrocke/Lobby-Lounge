/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as activity from "../activity.js";
import type * as announcements from "../announcements.js";
import type * as apiTokens from "../apiTokens.js";
import type * as artists from "../artists.js";
import type * as billing from "../billing.js";
import type * as codeLookup from "../codeLookup.js";
import type * as crons from "../crons.js";
import type * as http from "../http.js";
import type * as jamendo from "../jamendo.js";
import type * as lib_activity from "../lib/activity.js";
import type * as lib_apiAuth from "../lib/apiAuth.js";
import type * as lib_auth from "../lib/auth.js";
import type * as lib_billing from "../lib/billing.js";
import type * as lib_brand from "../lib/brand.js";
import type * as lib_codeLookup from "../lib/codeLookup.js";
import type * as lib_curated from "../lib/curated.js";
import type * as lib_energy from "../lib/energy.js";
import type * as lib_openapiSpec from "../lib/openapiSpec.js";
import type * as lib_sound from "../lib/sound.js";
import type * as lib_stripe from "../lib/stripe.js";
import type * as lib_text from "../lib/text.js";
import type * as openapi from "../openapi.js";
import type * as playlists from "../playlists.js";
import type * as scheduleBlocks from "../scheduleBlocks.js";
import type * as tmm from "../tmm.js";
import type * as trackReactions from "../trackReactions.js";
import type * as tracks from "../tracks.js";
import type * as userProfiles from "../userProfiles.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  activity: typeof activity;
  announcements: typeof announcements;
  apiTokens: typeof apiTokens;
  artists: typeof artists;
  billing: typeof billing;
  codeLookup: typeof codeLookup;
  crons: typeof crons;
  http: typeof http;
  jamendo: typeof jamendo;
  "lib/activity": typeof lib_activity;
  "lib/apiAuth": typeof lib_apiAuth;
  "lib/auth": typeof lib_auth;
  "lib/billing": typeof lib_billing;
  "lib/brand": typeof lib_brand;
  "lib/codeLookup": typeof lib_codeLookup;
  "lib/curated": typeof lib_curated;
  "lib/energy": typeof lib_energy;
  "lib/openapiSpec": typeof lib_openapiSpec;
  "lib/sound": typeof lib_sound;
  "lib/stripe": typeof lib_stripe;
  "lib/text": typeof lib_text;
  openapi: typeof openapi;
  playlists: typeof playlists;
  scheduleBlocks: typeof scheduleBlocks;
  tmm: typeof tmm;
  trackReactions: typeof trackReactions;
  tracks: typeof tracks;
  userProfiles: typeof userProfiles;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
