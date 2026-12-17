# Data Systems review checkpoint — 2026-12-11

Status: **draft remediation; not certified**. This report records targeted corrections and the remaining full-rubric work. It must not be used to check either pair in #116 or #119.

## Pairs in scope
- `data-systems/database-replication` — EN + VI.
- `data-systems/database-transactions-and-isolation` — EN + VI.

Both complete EN/VI source files and `docs/content-quality-remediation.md` were fetched from main and reviewed for structure, metadata, prominent guidance, bilingual framing, and source references. This pass made focused corrections; it did not claim a final line-by-line validation of every diagram, code/example path, internal link, or exercise.

## Corrections in this draft
1. **Replication/failover:** removed the overly implementation-specific requirement for “automated … (STONITH)” as the only acceptable formulation. The paired EN/VI guidance now states the actual safety outcome: after promotion, the former primary must no longer accept writes. PostgreSQL calls for a mechanism informing the old primary it is no longer primary and notes this is sometimes called STONITH.
2. **Transaction invariants/retries:** softened the Vietnamese “bắt buộc phải dùng” wording so it matches the English alternatives and invariant-driven choice. Both languages now explicitly cover PostgreSQL serialization retries for both Repeatable Read and Serializable, restarting the whole transaction on SQLSTATE `40001`.
3. Updated paired `lastVerified` metadata to 2026-12-11 because the prominent technical guidance was re-verified and changed.

## Primary evidence checked
- PostgreSQL 18, [Failover](https://www.postgresql.org/docs/18/warm-standby-failover.html): when an old primary returns after promotion, a mechanism must tell it that it is no longer primary; PostgreSQL says this is sometimes known as STONITH.
- PostgreSQL 18, [Transaction Isolation](https://www.postgresql.org/docs/18/transaction-iso.html): PostgreSQL Repeatable Read prevents phantom reads but can still permit serialization anomalies; Repeatable Read and Serializable applications must be prepared to retry transactions.
- PostgreSQL 18, [Serialization Failure Handling](https://www.postgresql.org/docs/18/mvcc-serialization-failure-handling.html): serialization failures use SQLSTATE `40001`; retry handling must restart the transaction.
- PostgreSQL 18, [SET TRANSACTION](https://www.postgresql.org/docs/18/sql-set-transaction.html): transaction isolation semantics and snapshot boundaries.

## Assumptions and examples
- The password/order replica-lag example, on-call schedule/write-skew scenario, and all illustrative numbers or operational outcomes are teaching scenarios, not reported production incidents.
- No live PostgreSQL cluster, failover controller, fencing device, concurrency harness, or fault-injection experiment was run in this pass.

## Still required before certification
- Complete line-by-line EN/VI parity review of all sections, diagrams, SQL, exercise/answer pairs, checklists, and internal links.
- Reproduce/validate consequential SQL schedules and inspect diagram semantics.
- Find and reconcile the repository's rolling changelog convention; no obvious changelog file was found at the common root/section paths checked, so no changelog entry is claimed here.
- Run the full PR workflow on the exact final PR SHA and merged-main workflow on the exact merge SHA; inspect every required job and step.
- Reconcile the final evidence report and both issue checklists only after all gates pass.

No checkbox in #116 or #119 is changed by this draft.
