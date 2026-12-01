# Distributed Locks — full EN/VI pair audit (2026-11-29)

- Pair: content/docs/distributed-systems/distributed-locks.mdx + .vi.mdx
- Tracker: [#116](https://github.com/thucne/software-development-atlas/issues/116), [Wave 1 #119](https://github.com/thucne/software-development-atlas/issues/119)
- Status: full-pair review and scoped corrections submitted; **not certified until exact PR-head and merged-main CI pass**.

## Whole-pair review

Read both complete lessons, including frontmatter; hypothetical Redis/GC-pause opening; rule of thumb and TL;DR; lease term box; process mutex versus distributed ownership; etcd, ZooKeeper and Hazelcast provider examples; lease expiry and stale execution; Redis release semantics; fencing-token model and sequence diagram; owner-aware unlock; consensus boundary; database row-lock alternatives; idempotency distinction; contention/watch behavior; lock granularity table; critical-section guidance; second hypothetical stale-worker scenario; self-check; review checklist; agent rule; internal links; and sources.

The Vietnamese companion was reviewed section by section as a lesson rather than a literal translation. Explanatory prose, failure scenarios, diagrams, tables, self-checks, review criteria and agent rules were rewritten to use natural Vietnamese verbs and sentence structure; standard API/protocol terms remain only where they identify exact mechanisms. The final pass translates the stale-holder heading, sequence-diagram labels, and practical-rule label instead of leaving English fragments in Vietnamese teaching text.

## Important claims checked against primary sources

- **Lease expiry is not process cancellation:** a holder can pause or lose its session, the lease can expire, and the old process can later resume. A lock service cannot make an external storage system reject that stale work by itself.
- **etcd lock API:** acquisition returns a unique key attached to the caller's lease; the key exists while the caller owns the lock and can be used with etcd transactions to guard etcd updates. It is an ownership key, not automatically a generic monotonic fencing epoch understood by an unrelated database or object store.
- **ZooKeeper recipe:** contenders create ephemeral sequential nodes and watch only the immediately preceding node, avoiding a herd wake-up of every waiter.
- **Hazelcast 5.7:** FencedLock is documented as linearizable and issues monotonically increasing fencing tokens, but the same documentation warns that CP Subsystem defaults to unsafe mode with weaker consistency. The lesson now states that the CP Subsystem must be enabled in member configuration before relying on its CP guarantees.
- **Redis owner values:** Redis documents a random owner value for safe compare-and-delete release and states clock-drift / lock-validity assumptions. A random value is not a monotonic fencing token. The Redis recipe does not itself enforce stale-write rejection at an external resource; resource-side ordered fencing or conditional version enforcement remains necessary.
- **Fencing:** the target resource must atomically reject a token older than the greatest accepted token. Client-side lease timers and local lock objects are not an authority check.
- **Idempotency:** lock ownership reduces overlap; it does not make retries or external side effects exactly once. Duplicate-effect protection remains a separate property of the logical operation.

## Primary references

- [etcd v3.7 — API reference: concurrency](https://etcd.io/docs/v3.7/dev-guide/api_concurrency_reference_v3/)
- [etcd v3.7 — How to create locks](https://etcd.io/docs/v3.7/tasks/developer/how-to-create-locks/)
- [Apache ZooKeeper 3.7 — Recipes and Solutions](https://zookeeper.apache.org/doc/r3.7.2/recipes.html)
- [Hazelcast 5.7 — FencedLock and CP Subsystem mode](https://docs.hazelcast.com/hazelcast/5.7/data-structures/fencedlock)
- [Redis — Distributed Locks](https://redis.io/docs/latest/develop/use/patterns/distributed-locks/)

## Freshness, assumptions, and validation

- Both lesson frontmatter dates and source-review dates are synchronized to 2026-11-29; both rolling changelogs and the site footer are updated.
- The Redis TTL / 30-second lease / 45-second GC-pause / fencing-token-202 scenario is explicitly hypothetical; it is not a production postmortem or measured incident.
- Added regression assertions for etcd ownership-key scope, Redis random-token versus fencing semantics, Hazelcast unsafe-mode caveat, paired freshness, and changelog reconciliation.
- No live etcd, ZooKeeper, Hazelcast, or Redis cluster was provisioned; no GC pause, lease-expiry race, external-store stale-write, or network-partition integration test was run. These are not claimed as executed.
- Exact-head GitHub Actions must run unit/content tests, content inventory, lint, typecheck, build, and Chromium Playwright E2E. The pair remains uncertified until all required checks pass on this PR head and on the resulting merged-main SHA.
