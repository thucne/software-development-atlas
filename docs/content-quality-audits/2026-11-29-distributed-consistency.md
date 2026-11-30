# Distributed Consistency — full EN/VI pair audit (2026-11-29)

- Pair: content/docs/distributed-systems/distributed-consistency.mdx + .vi.mdx
- Tracker: [#116](https://github.com/thucne/software-development-atlas/issues/116), [Wave 1 #119](https://github.com/thucne/software-development-atlas/issues/119)
- Status: full-pair review and scoped corrections submitted; **not certified until exact PR-head and merged-main CI pass**.

## Whole-pair review

Read both complete lessons, including frontmatter and canonical concept mapping; hypothetical stale-read opening; TL;DR; staleness term box; durability/availability/consistency/isolation comparison; eventual convergence and Cassandra repair; read-your-writes and monotonic reads; causal consistency; linearizability; bounded staleness; quorum arithmetic; CAP partition boundary; product-invariant decision table; second hypothetical stale-read scenario; operational debugging path; self-check and answer; review checklist; agent rule; internal links; and source list.

EN and VI retain the same outcomes and caveats. A section-by-section Vietnamese editorial pass replaces English verbs and noun phrases in Vietnamese syntax, translates explanatory labels and diagram text, and introduces standard terms in Vietnamese before retaining their English API/protocol labels where useful. The final pass also localizes the remaining mixed-language headings for provider boundaries and product invariants.

## Important claims checked against primary sources

- **DynamoDB read surfaces:** an acknowledged HTTP 200 write is durably persisted and reads are read-committed; eventual reads can temporarily return older values. Strong reads are supported on tables and local secondary indexes, not global secondary indexes or streams. This prevents the generic phrase “DynamoDB strong read” from being applied to unsupported surfaces.
- **DynamoDB global tables:** the current documentation distinguishes MREC (default, asynchronous cross-Region propagation) from MRSC (synchronous replication to another Region before write acknowledgment, with strong reads from replicas). The lesson now states the mode boundary explicitly.
- **Cosmos DB session consistency:** read-your-writes and write-follows-reads are scoped to a single writer session or multiple writers sharing the session token. Session tokens are partition-bound; the latest token for the relevant logical partition must be propagated unchanged across application instances when the application expects a shared session. Recreated SDK clients start with a fresh token cache, so a partition read can behave as eventual until its token is supplied or a later write repopulates the cache.
- **Bounded staleness:** Cosmos DB defines the bound in item versions (K) or time (T), whichever is reached first; these are product-defined guarantees, not generic properties of every eventual-consistency system.
- **Spanner:** external consistency constrains transaction order in a way stronger than single-object linearizability. The article does not imply that a synchronized universal wall clock is required for the abstract linearizability property.
- **Cassandra:** hints and read repair are best effort; full/incremental repair remains necessary to reconcile missed writes and avoid stale divergence.
- **CAP:** the Gilbert–Lynch result is described as a consistency/availability trade-off during a network partition, with consistency scoped to linearizability rather than a permanent CP/AP label for an entire product.

## Primary references

- [Amazon DynamoDB — Read consistency](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/HowItWorks.ReadConsistency.html)
- [Amazon DynamoDB — Global tables and consistency modes](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/GlobalTables.html)
- [Azure Cosmos DB — Consistency level choices](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels)
- [Azure Cosmos DB — Manage consistency and propagate session tokens across application instances](https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-consistency)
- [Google Cloud Spanner — TrueTime and external consistency](https://docs.cloud.google.com/spanner/docs/true-time-external-consistency)
- [Apache Cassandra — Repair](https://cassandra.apache.org/doc/stable/cassandra/managing/operating/repair.html)
- [Gilbert & Lynch — Brewer's conjecture and the feasibility of Consistent, Available, Partition-Tolerant web services](https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer6.pdf)

## Freshness, assumptions, and validation

- Both lesson frontmatter dates and source-review dates are synchronized to 2026-11-29; both rolling changelogs and the site footer are updated.
- The shipping-address / 900 ms lag story is explicitly hypothetical; no real customer incident or measured lag is claimed.
- Added regression assertions for DynamoDB table/LSI versus GSI/stream support, MREC/MRSC, Cosmos partition-bound tokens, paired freshness, and changelog reconciliation.
- No live DynamoDB, Cosmos DB, Spanner, or Cassandra cluster was provisioned; no cross-Region failover, replica lag injection, or partition experiment was run. These are not claimed as executed integration tests.
- Exact-head GitHub Actions must run unit/content tests, content inventory, lint, typecheck, build, and Chromium Playwright E2E. The pair remains uncertified until all required checks pass on this PR head and on the resulting merged-main SHA.
