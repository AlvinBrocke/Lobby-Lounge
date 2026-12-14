// Inbox behind every "Submit a request" link on /blog and /help.
export const SUPPORT_EMAIL = "hello@lobbylounge.com";

export const supportHref = (subject = "Support request") =>
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;

// HubSpot booking page behind every "Talk to sales" link.
export const SALES_URL = "https://meetings-na2.hubspot.com/lobby";

// Absolute origin for the sitemap. Set NEXT_PUBLIC_SITE_URL once a custom
// domain is live; until then the Vercel URL quoted in the Help Center is used.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.lobbyloungemusic.com").replace(/\/$/, "");

// Public pages that get the logo cover (first load and page transitions). The app
// (dashboard, playlists…) never does. Plain module so the root layout's inline
// script and the client component share it.
export const PUBLIC_PAGE = /^\/(?:$|blog|help|privacy|terms|cookies|signin|signup|forgot-password)(?:\/|$)/;

// Runs in <head> before first paint: marks <html data-ll-intro> on the first public
// page of the session, so CSS shows the cover straight away (no flash of the page).
export const introScript = `try{if(${PUBLIC_PAGE}.test(location.pathname)&&!sessionStorage.getItem("ll-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-ll-intro","")}catch(e){}`;
