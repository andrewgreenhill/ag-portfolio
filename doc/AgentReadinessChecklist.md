# Agent Readiness Checklist

Source: https://isitagentready.com/andrewgreenhill.dev

## Recommendation Progress

- [x] 1. robots.txt: Added root-level robots file and verified 200 text/plain.
- [x] 2. sitemap.xml: Added root-level sitemap and linked it from robots.txt.
- [x] 3. Link headers on homepage: Cloudflare response header rule added; check now passes.
- [x] 4. DNS for AI Discovery (DNS-AID): HTTPS records and DNSSEC enabled; check now passes.
- [ ] 5. Markdown negotiation: blocked for now by Cloudflare Pro plan requirement (deferred).
- [x] 6. Content Signals in robots.txt: `Content-Signal` directive added and check now passes.
- [x] 7. API Catalog: `/.well-known/api-catalog` published and check now passes.
- [ ] 8-14) Remaining recommendations pending implementation (to be added here in exact order from your report).

## Recommendation 7 Details

- Title: API Catalog
- Goal: Publish an API catalog for automated API discovery (RFC 9727).
- Issue: API Catalog not found.
- Fix summary: publish `/.well-known/api-catalog` with `application/linkset+json` content that includes `linkset` entries containing `anchor`, `service-desc`, `service-doc`, and `status` links.
- Skill: https://isitagentready.com/.well-known/agent-skills/api-catalog/SKILL.md
- Docs: https://www.rfc-editor.org/rfc/rfc9727 and https://www.rfc-editor.org/rfc/rfc9264

### Implemented in Repo

- Added `public/.well-known/api-catalog` with RFC-style `linkset` JSON.
- Updated `public/.well-known/api-catalog.json` to match `linkset` format for compatibility.
- Added `public/.well-known/openapi.json` for `service-desc` relation.
- Added `public/healthz.json` for `status` relation.
- Added `public/.nojekyll` so GitHub Pages serves `.well-known/*` files instead of filtering them.
- Updated deploy script to publish dotfiles (`--dotfiles`) so `.well-known/*` and `.nojekyll` are actually pushed to `gh-pages`.

### Verification for Recommendation 7

- Confirm `GET /.well-known/api-catalog` returns 200.
- Confirm response can be parsed as linkset JSON with `anchor`, `service-desc`, `service-doc`, and `status` entries.
- Re-run scanner and confirm `checks.discovery.apiCatalog.status` is `pass`.

### Completion Status

- Live `/.well-known/api-catalog` now returns 200 on the custom domain.
- Re-scan outcome: `checks.discovery.apiCatalog.status = pass`.

## Recommendation 6 Details

- Title: Content Signals in robots.txt
- Goal: Declare AI content usage preferences with Content Signals in robots.txt.
- Issue: No Content Signals found in robots.txt.
- Fix summary: add `Content-Signal` directives in `robots.txt` defining preferences for `ai-train`, `search`, and `ai-input`.
- Skill: https://isitagentready.com/.well-known/agent-skills/content-signals/SKILL.md
- Docs: https://contentsignals.org/ and https://datatracker.ietf.org/doc/draft-romm-aipref-contentsignals/

### Implemented in Repo

- Added `Content-Signal: ai-train=no, search=yes, ai-input=yes` to `public/robots.txt`.

### Verification for Recommendation 6

- Confirm `GET /robots.txt` returns 200 and contains a `Content-Signal:` directive line.
- Re-run scanner and confirm `checks.botAccessControl.contentSignals.status` is `pass`.

### Completion Status

- First deployed on 2026-08-09 with `ai-input=no`. Changed to `ai-input=yes` on 2026-12-31, so that AI tools may use the portfolio in their answers (needs redeploying).
- Re-scan outcome: `checks.botAccessControl.contentSignals.status = pass`.

## Recommendation 5 Details

- Title: Markdown Negotiation
- Goal: Return HTML responses as markdown when agents request it.
- Issue: Site does not support Markdown for Agents.
- Fix summary: Enable Markdown for Agents so requests with `Accept: text/markdown` return markdown with `Content-Type: text/markdown`, while normal browser requests continue receiving HTML.
- Skill: https://isitagentready.com/.well-known/agent-skills/markdown-negotiation/SKILL.md
- Docs: https://developers.cloudflare.com/fundamentals/reference/markdown-for-agents/

### Audit Summary

- Scanner request: `GET /` with `Accept: text/markdown`
- Current response: `200` with `Content-Type: text/html; charset=utf-8`
- Conclusion: markdown content negotiation is not enabled yet.

### Required Hosting/CDN Step (Cloudflare)

- Preferred (zone-wide): enable **Markdown for Agents** under Cloudflare AI Crawl Control for the zone.
- Alternative (scoped): create a Configuration Rule and set **Markdown for Agents = On** for host `andrewgreenhill.dev` and path `/` (or broader path scope).
- No repo application code change is required for this recommendation when Cloudflare conversion is used.

### Current Constraint

- Cloudflare dashboard currently requires a Pro plan to enable Markdown for Agents for this zone.
- Project decision: do not upgrade plan at this time, so recommendation #5 is deferred.

### Non-upgrade Alternatives (Future)

- Implement a custom edge conversion flow (for example via Cloudflare Workers) that serves markdown when `Accept: text/markdown` is requested.
- Migrate hosting/path handling to a platform where markdown negotiation can be configured without paid plan constraints.

### Verification for Recommendation 5

- Direct request check:
  - Request header: `Accept: text/markdown`
  - Expected response header: `Content-Type: text/markdown; charset=utf-8`
  - Optional header: `x-markdown-tokens`
- Re-run scanner and confirm `checks.contentAccessibility.markdownNegotiation.status` is `pass`.

## Recommendation 3 Details

- Title: Link headers
- Goal: Include Link response headers for agent discovery (RFC 8288)
- Issue: No Link headers found on homepage
- Fix summary: Add Link response headers on `/` that point to agent-useful resources.
- Skill: https://isitagentready.com/.well-known/agent-skills/link-headers/SKILL.md
- Docs: https://www.rfc-editor.org/rfc/rfc8288 and https://www.rfc-editor.org/rfc/rfc9727#section-3

### Implemented in Repo

- Added API catalog target at `/.well-known/api-catalog.json`.
- Added service documentation target at `/docs/api.md`.

### Required Hosting/CDN Step (Cloudflare)

- Add response header on path `/`:
  - Name: `Link`
  - Value: `</.well-known/api-catalog.json>; rel="api-catalog", </docs/api.md>; rel="service-doc"`
- This header is required in the HTTP response itself; HTML `<link>` tags are not sufficient for this check.

### Completion Status

- Cloudflare proxy enabled for site traffic.
- Link response header rule deployed at Cloudflare.
- Current scan status: pass.

## Post-Deploy Scan

- Scan run: 2026-08-08
- Level: Basic Web Presence
- robots.txt: pass (robots.txt exists with valid format)
- sitemap.xml: pass (sitemap.xml exists with valid structure)
- link headers: fail (No Link headers found on homepage)

## Post-Deploy Scan (After Recommendation #3 Repo Changes)

- Scan run: 2026-08-08
- Level: Basic Web Presence
- link headers: fail (No Link headers found on homepage)
- Direct check: `GET /` returns 200 but no `Link` response header.
- Outcome: repo-side targets are published; CDN response header rule is still required.

## Post-Deploy Scan (After Cloudflare Rule + Proxy)

- Scan run: 2026-08-09
- Level: Basic Web Presence
- robots.txt: pass
- sitemap.xml: pass
- link headers: pass
- dns-aid: fail (DNS for AI Discovery (DNS-AID) well-known entrypoint records not found)

## Recommendation 4 Details

- Title: DNS for AI Discovery (DNS-AID)
- Goal: Publish DNS for AI Discovery (DNS-AID) records for DNS-based agent discovery.
- Issue: DNS for AI Discovery (DNS-AID) well-known entrypoint records not found.
- Fix summary: publish SVCB/HTTPS records under the `_agents` namespace and ensure DNSSEC is enabled for authenticated responses.
- Skill: https://isitagentready.com/.well-known/agent-skills/dns-aid/SKILL.md
- Docs: https://datatracker.ietf.org/doc/draft-mozleywilliams-dnsop-dnsaid/ and https://www.rfc-editor.org/rfc/rfc9460

### Audit Summary

- Resolver checks for `_index._agents`, `_a2a._agents`, and `_mcp._agents` returned NXDOMAIN for SVCB/HTTPS/TXT.
- Conclusion from scanner: DNS-AID well-known entrypoint records not found.

### Required DNS Changes (Cloudflare DNS)

- Add at least one ServiceMode service binding record under `_agents`.
- Recommended starting records:
  - Type: `HTTPS`
  - Name: `_index._agents`
  - Priority: `1`
  - Target: `andrewgreenhill.dev`
  - SvcParams: `alpn="h2,h3" port="443"`
- Optional additional discovery records:
  - Type: `HTTPS`, Name: `_a2a._agents`, Priority: `1`, Target: `andrewgreenhill.dev`, SvcParams: `alpn="h2,h3" port="443"`
  - Type: `HTTPS`, Name: `_mcp._agents`, Priority: `1`, Target: `andrewgreenhill.dev`, SvcParams: `alpn="h2,h3" port="443"`
- Ensure DNSSEC is enabled in Cloudflare for the zone.

### Verification for Recommendation 4

- Re-run scanner and confirm `checks.discoverability.dnsAid.status` is `pass`.
- Optional quick DNS-over-HTTPS spot checks:
  - `_index._agents.andrewgreenhill.dev` type `65` (HTTPS) should return at least one answer.
  - `_a2a._agents.andrewgreenhill.dev` type `65` should return an answer if configured.
  - `_mcp._agents.andrewgreenhill.dev` type `65` should return an answer if configured.

### Completion Status

- Added HTTPS DNS records for `_index._agents`, `_a2a._agents`, and `_mcp._agents` in Cloudflare.
- Enabled DNSSEC and confirmed DS publication for `andrewgreenhill.dev`.
- Re-scan outcome: DNS-AID check passed.

## Notes

- Recommendation #2 was inferred from scan check ordering and status details from the public scan API.
- This project is currently a static Vite site, so some protocol/auth recommendations may be phased in later.
- For GitHub Pages origin deployments, Link response headers are best added at Cloudflare via Transform Rules or a Worker.
- DNS-AID and DNSSEC are infrastructure-level changes in Cloudflare DNS, not Git repo content changes.
