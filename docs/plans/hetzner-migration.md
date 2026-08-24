# Hosting: move off the shared DigitalOcean droplet to Hetzner

> Status: **decided 2026-08-24, not scheduled.** Do it when there is a free day.
> DigitalOcean is bumped a tier in the meantime so the box stops swapping.
> This note lives here because LifePress shares the machine — the same plan is
> recorded in `total-return-hq/deploy/README.md`.

## Why

LifePress runs on Mitch's DigitalOcean droplet alongside Total Return HQ, three
WordPress sites, MySQL, and Apache. It is a 1 vCPU / 961MB box, and it was
measured thrashing:

- ~73MB free, **1.5GB of swap in use**, **63% iowait**
- the same cold page in Total Return HQ takes 15.9s there and 7.3s on a laptop
  running identical code — that gap is swap, not application logic

LifePress's own share, measured with PSS (shared pages counted once):

| | PSS |
|---|---|
| dockerd | 52.8 MB |
| containerd | 26.8 MB |
| container shims (3) | 67.3 MB |
| **Docker runtime total** | **~147 MB** |
| lifepress-web | 29.7 MB |
| lifepress-worker | 25.5 MB |
| postgres (12 idle connections) | ~40 MB |

The container runtime costs more than the two app processes combined. That is
an argument for a bigger box, **not** for de-containerising: Hetzner buys ~1GB
per euro, and reproducible deploys are worth more than 147MB while the project
is being actively built.

## Target

Hetzner CX22 — 2 vCPU / 4GB / 40GB, about €4/mo — versus $24/mo for
DigitalOcean's comparable 4GB tier. Roughly 4x the memory and 2x the CPU for
less than the current bill. Verify current pricing before committing.

Pick a **US location** (Ashburn or Hillsboro). The cheaper ARM (CAX) instances
are EU-only and the added latency would eat the gain. Hetzner sometimes asks
for ID verification at signup, so do not start that on cutover day.

## Scope

Everything on the droplet has to move, not just LifePress: Apache with five
vhosts and their Let's Encrypt certs, three WordPress sites on php7.4-fpm,
MySQL, Docker + Postgres + LifePress, the Total Return HQ Node app with its
systemd unit and snapshot timer, R2 credentials, `.env` files. Budget a day,
mostly DNS cutover and TLS re-issuance.

**Do not reap `php7.4-fpm` as dead weight** — three WordPress vhosts point at
its socket via per-vhost `SetHandler`. (Also note the droplet was migrated from
`mpm_prefork` + `mod_php` to `mpm_event` + `php8.3-fpm` with HTTP/2 on
2026-08-24; only `beta.n2n.net` and `/var/www/html` were ever on mod_php.)

## Lower-risk first step

If the full migration keeps getting deferred, **move only LifePress.** It is
fully containerised, so it is the easiest thing to lift, and taking its ~250MB
plus Docker's ~147MB off the box relieves most of the pressure without touching
WordPress or any certificate. Two bills, but Hetzner is cheap enough that it
barely registers, and it buys isolation: a LifePress memory spike stops being
able to take the other sites down.

## Independent of this

The memory tuning identified on 2026-08-24 is worth doing regardless of where
this runs — pool caps (three unbounded pools per service, 60-connection
ceiling), Postgres `shared_buffers` 128MB→32MB and `effective_cache_size`
4GB→256MB, and Docker log rotation. `effective_cache_size` especially: it is a
wrong planner hint, not just wasted RAM, and it misleads the planner on any box.
