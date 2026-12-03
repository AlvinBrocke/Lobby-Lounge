import { httpRouter } from "convex/server";
import { stripeWebhook } from "./billing";
import * as openapi from "./openapi";
import * as tmm from "./tmm";

const http = httpRouter();

// Stripe → Dashboard → Developers → Webhooks: point the endpoint at
// `<NEXT_PUBLIC_CONVEX_SITE_URL>/stripe/webhook`. See CLAUDE.md → "Billing (Stripe)".
http.route({ path: "/stripe/webhook", method: "POST", handler: stripeWebhook });

// TuneMyMusic partner API. Reference: docs/tmm-api.md.
const v1 = "/tmm/v1";
http.route({ path: `${v1}/playlists`, method: "GET", handler: tmm.listPlaylistsHttp });
http.route({ path: `${v1}/playlists`, method: "POST", handler: tmm.createPlaylistHttp });
http.route({ path: `${v1}/playlists`, method: "DELETE", handler: tmm.deletePlaylistsHttp });
// `/tmm/v1/playlists/<id>/tracks`; the handler parses the id.
http.route({ pathPrefix: `${v1}/playlists/`, method: "POST", handler: tmm.addPlaylistTracksHttp });
http.route({ pathPrefix: `${v1}/playlists/`, method: "DELETE", handler: tmm.removePlaylistTracksHttp });
http.route({ path: `${v1}/favorites/tracks`, method: "POST", handler: tmm.addFavoriteTracksHttp });
http.route({ path: `${v1}/favorites/tracks`, method: "DELETE", handler: tmm.removeFavoriteTracksHttp });
http.route({ path: `${v1}/favorites/artists`, method: "POST", handler: tmm.addFavoriteArtistsHttp });
http.route({ path: `${v1}/favorites/albums`, method: "POST", handler: tmm.addFavoriteAlbumsHttp });
http.route({ path: `${v1}/favorites/counts`, method: "GET", handler: tmm.favoriteCountsHttp });
http.route({ path: `${v1}/search`, method: "GET", handler: tmm.searchHttp });
http.route({ path: `${v1}/tracks/by-isrc`, method: "GET", handler: tmm.trackByIsrcHttp });
http.route({ path: `${v1}/albums/by-upc`, method: "GET", handler: tmm.albumByUpcHttp });
// CORS preflights, so browser-based clients can call the routes above.
for (const path of ["/playlists", "/favorites/tracks", "/favorites/artists", "/favorites/albums", "/favorites/counts", "/search", "/tracks/by-isrc", "/albums/by-upc"]) {
  http.route({ path: `${v1}${path}`, method: "OPTIONS", handler: tmm.preflightHttp });
}
http.route({ pathPrefix: `${v1}/playlists/`, method: "OPTIONS", handler: tmm.preflightHttp });
// Public docs: Swagger UI and the raw spec (convex/openapi.ts).
http.route({ path: `${v1}/docs`, method: "GET", handler: openapi.docsHttp });
http.route({ path: `${v1}/openapi.yaml`, method: "GET", handler: openapi.specHttp });

export default http;
