# LifePress 2.0 — Option A: Laravel 13 + Fedify Sidecar (NOT CHOSEN — backup)

> Status: evaluated and fully designed July 2026, then **not chosen** — Mitch went all-in TypeScript
> (see the main plan). Preserved here in case the TS route stalls or the trade-offs shift.
> The architecture below is the Ghost model: Laravel owns the product, a small Fedify service owns federation.

## Why this option existed

- Laravel is Mitch's max-productivity stack; Laravel 13 has first-party or blessed answers for
  everything except federation: scheduler/queues/Horizon (polling), Socialite + SocialiteProviders
  (Strava/Trakt/Mastodon OAuth), revolution/laravel-bluesky (AT Proto), Saloon v4 (service adapters),
  Blade + Livewire 4 (no Node in the self-host runtime), Filament 5 (admin), Cashier (billing), Scout (search).
- PHP has no mature ActivityPub framework (landrok/activitypub is vocab+WebFinger only; Laravel AP
  packages embryonic; api-platform/activity-pub dead since 2021). Fedify (TS) is the only mature one.
- Ghost — itself all-Node — still runs federation as a separate multi-tenant Fedify service
  (TryGhost/ActivityPub) behind a path-routing proxy. That architecture is production-proven for
  one-service-many-actors, exactly the username.lifepress.me model.

## Why it lost

- Cross-language contract (PHP ↔ TS) where Ghost's is TS ↔ TS: real friction for a solo founder and contributors.
- Single-language TS maximizes the OSS contributor pool and lets federation be first-class, not proxied.
- If the product evolves toward the reader/client concept (realtime, interaction-heavy), Node/TS fits better.

## Architecture

Caddy edge router splits by path:

- `/.well-known/webfinger`, `/.well-known/nodeinfo`, `/ap/*` (actors, inboxes, outbox, objects) → **federation** (Fedify + Hono, Node 22)
- everything else (`/@{username}` HTML, dashboard, auth, RSS out) → **app** (Laravel 13 on FrankenPHP)

Actor `id` = `https://{host}/ap/users/{username}`; actor/object `url` points at Laravel HTML pages —
no content-negotiation gymnastics. Sidecar serves many actors keyed by host+username (Ghost model);
owns only key pairs + followers; resolves profiles from Laravel (KV-cached, 5-min TTL).

### Laravel ↔ sidecar contract (small, versioned, in-repo `contract.md` + JSON Schema)

- **Redis Streams `lifepress.ap.outbox`** (Laravel → sidecar), consumer group `federation`:
  `item.published` (full AS2 object + audience → sidecar wraps in Create, signs, fan-outs),
  `item.updated` → Update, `item.deleted` → Delete + Tombstone,
  `actor.created|updated|deleted` (provision keys / bust cache + Update(Person) / Delete(Person)).
  Envelope: `{event, idempotency_key, user_id, username, payload}`.
- **Redis Streams `lifepress.ap.events`** (sidecar → Laravel), consumed by long-running
  `php artisan ap:listen` under Horizon: `follower.added|removed` (Laravel mirrors into a `followers`
  display table), `delivery.failed` (telemetry).
- **Internal HTTP** (HMAC `X-Lifepress-Signature: sha256=...` over timestamp+body, shared
  `LIFEPRESS_INTERNAL_SECRET`): sidecar→Laravel `GET /internal/actors/{username}?host=...`,
  `GET /internal/items/{public_id}`; Laravel→sidecar `GET /internal/health`,
  `POST /internal/actors/{username}/keys/rotate`.
- Fedify's own Redis KV (`fedify:kv:`) and MQ (`fedify:mq:`) handle delivery retries internally — not part of the contract.

### New-item flow

1. Poller ingests / user posts → `items` row → `ItemPublished` event.
2. Listener (if federation enabled + `visibility=public`) XADDs `item.published`; stamps `items.federated_at` on ack.
3. Sidecar builds `Create{Note|Video|...}` (`id=https://host/ap/users/x/activities/{ulid}`), persists to
   `federation.activities`, `ctx.sendActivity()` → Fedify queues per-inbox deliveries (shared-inbox aware, retries).
4. Inbound: v1 handles Follow/Undo(Follow) (auto-Accept), logs Like/Announce to `federation.interactions`, ignores the rest.

## Data model

Postgres, two schemas: `public` (Laravel), `federation` (sidecar, Drizzle — Hollo as reference).

- `users` — username citext unique (AP handle + subdomain), profile, `settings jsonb` (theme, federation_enabled)
- `connections` — generalized old `feeds`: `service`, `config jsonb`, encrypted token casts,
  `status`, `poll_interval_seconds` (default 900), `next_poll_at`, `etag`/`last_modified`,
  `consecutive_failures`, `last_error`; index `(status, next_poll_at)`
- `items` — `public_id` ULID unique, `user_id`, `connection_id` (null = native), `service`,
  `verb` (starred/pushed/ran/watched/note/link/photo…), `object_type` (AS2), **`object jsonb`
  (full AS2, source of truth)**, render columns (`title`, `summary`, `body_html`, `url`, `image_url`),
  `external_id` + `content_hash` dedup, `status`, `visibility`, `is_native`, `published_at`,
  `fetched_at`, `ap_activity_id`, `federated_at`;
  `UNIQUE(user_id, service, external_id)`; timeline index `(user_id, status, published_at DESC, id DESC)`;
  GIN on `object`; tsvector generated column (Scout database driver)
- `tags`/`item_tag` (per-user), `media` (uploads via Flysystem), `followers` (display mirror)
- Sidecar (`federation` schema): `actors` (user_id, username, host, ap_id, RSA + Ed25519 keys),
  `followers` (source of truth), `activities` (outbox log, idempotency), `interactions`

## Ingestion pipeline

- `app/Connectors/` — `Connector` (fetch) + `Normalizer` (RawItem → AS2 + verb) contracts,
  `ConnectorManager` (Laravel Manager pattern) with `register()` for third-party Composer packages
- Saloon v4 connector per API service (rate-limit plugin, retry, token refresh);
  Socialite + SocialiteProviders (Strava, Trakt, Mastodon; GitHub core); revolution/laravel-bluesky
- **RSS connector (SimplePie 1.9) is the universal floor** — Letterboxd/YouTube/Mastodon work via
  feeds with zero API keys; API connectors are upgrades
- Scheduler (`schedule:work`) every minute → due connections → `PollConnection` jobs on `ingest`
  queue (Horizon; `RateLimited` middleware per service); conditional GET; adaptive interval
  (15 min → 1–6 h quiet decay); exponential backoff → `errored` surfaced in dashboard
- Dedup: upsert on `UNIQUE(user_id, service, external_id)`; `content_hash` mismatch = edit → optional `item.updated`
- Hooks: `pre_db` → `IngestPipeline` (Laravel Pipeline: ServiceNormalizer → ExtractLeadImage →
  ExtractTags → SanitizeHtml → registered pipes) + `Lifepress::extendIngest('github', MyPipe::class)`;
  `pre_display` → Blade component convention `items/verb-{verb}` → `items/service-{service}` →
  `items/default`, theme-overridable; oEmbed via cached lookup
- Raw service data preserved under `lifepress:` JSON-LD extension context

## Frontend

- Public timeline: Blade + Alpine + Tailwind, cursor pagination on `(published_at, id)`,
  `/@user/tag/{tag}`, `/@user/service/{service}`, Scout search, outbound feeds via spatie/laravel-feed;
  themes = `resources/themes/{name}/` view namespaces with fallback to default
- Dashboard: Livewire 4 (connections CRUD + poll status, moderation, followers, profile/theme settings)
- Composer: Livewire tabs note/link/photo → `items` row (`service='native'`) → same publish path
- Filament 5 for instance-admin plane only

## Self-host packaging

compose: `caddy` (edge, Caddyfile routes /ap/* + well-known → federation), `app` (dunglas/frankenphp,
Octane), `worker` (`php artisan horizon`), `scheduler` (`schedule:work`), `federation` (node:22-alpine),
`postgres:17`, `redis` (valkey). Single shared `.env`: `APP_URL`, `LIFEPRESS_MODE=single|multi`,
`LIFEPRESS_INTERNAL_SECRET`, `DB_*`, `REDIS_*`, optional per-service OAuth keys, `FEDERATION_ENABLED`.
Single-user mode: registration off, `/` = the timeline, first-boot wizard. `FEDERATION_ENABLED=false`
drops the sidecar container entirely. Hosted = `Route::domain('{username}.lifepress.me')` + Cashier.

## Milestones

| | Scope | Demoable outcome |
|---|---|---|
| M0 skeleton (1–2 wk) | Laravel app, auth, migrations, compose, Horizon, CI | compose up → login → empty timeline |
| M1 ingest + timeline (2–3 wk) | Connectors (RSS + GitHub + Strava), poller, dedup, AS2 normalization, public timeline, default theme, RSS out | Real mixed timeline at /@mitch |
| M2 microblog (1–2 wk) | Composer, media, moderation, search, theming | Photo note interleaves with GitHub stars |
| M3 federation (3–4 wk, risk bulge) | Fedify sidecar + Caddy routing + contract + followers dashboard + Update/Delete + Bridgy Fed docs | Follow @mitch@lifepress.me from Mastodon |
| M4 hosted (2–3 wk) | Subdomain routing, signup + Cashier, Filament admin, quotas, remaining connectors | Paid signup at username.lifepress.me |

## Risks

1. Contract complexity — keep tiny (5 outbox + 3 inbox events, 2 HTTP endpoints), JSON Schema
   + integration test running both containers through follow→post→deliver
2. Sidecar ops burden — compose owns wiring; `php artisan lifepress:doctor`; federation optional
3. AS2 normalization edge cases — per-service snapshot fixtures; plain-valid Notes first
4. Service API instability — RSS floor + isolated adapters
5. Federation blast radius — Fedify backoff + shared inboxes, telemetry, per-user toggle + instance kill-switch

## Ecosystem facts backing this option (verified July 2026)

- Laravel 13 (Mar 2026, PHP 8.3+); FrankenPHP/Octane single-container images are the self-host pattern
- Skip tenancy packages (stancl v4 still unstable; spatie fine but unneeded) — single DB + user_id scoping + subdomain routing
- SocialiteProviders covers Strava/Trakt/Mastodon; revolution/laravel-bluesky v1.2 (AT Proto OAuth + API)
- Feed parsing is Laravel-land's weakest link: SimplePie 1.9 (sporadic), feed-io (org handoff), laminas-feed (no JSON Feed)
- landrok/activitypub v0.8.1 = AS2 vocab + WebFinger + sig verification, no delivery pipeline
- dansup/laravel-activitypub (Pixelfed author) is a placeholder — worth re-checking if this option is ever revived
