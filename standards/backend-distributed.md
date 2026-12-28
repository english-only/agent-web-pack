# Backend and distributed systems

The ~120 concepts a production backend can be asked about. The checklist is the source of
truth; the triage procedure below decides which of them a given project actually needs.

## Triage procedure (run this when a backend or scaling task arises)

The point is not to implement all ~120. It is to implement the ones that give the most
gain for the least change on *this* project, and to say plainly why the rest are out.

1. **Inventory.** Read the project's own conventions first: instruction files, validator,
   existing endpoints, manifests, deploy config, database schema/migrations, CI config,
   Dockerfile, infra-as-code. Note the stack, the data store, the traffic shape (public form
   vs. authenticated app vs. API), the deploy target (static host / single server / container
   / serverless), and whether there is any stateful data at all.
2. **Classify every item** into one of three buckets, with a one-line reason:
   - **Implement** — relevant to this project AND cheap enough to add now (gain > cost).
   - **Not applicable** — irrelevant to this project's shape (e.g. sharding for a
     single-table app, Kubernetes for a static site, gRPC for a browser-facing form).
   - **Excluded** — relevant but not worth it now (cost > gain, or a prerequisite is
     missing); record what would change the call.
3. **Rank the "Implement" set** by gain/effort, highest first. Implement the top of the list
   that fits the budget; stop when the next item's cost exceeds its gain.
4. **Implement** the chosen items surgically (follow `karpathy-guidelines`), with the
   negative test where applicable (e.g. a foreign user gets 403/404, a rate limit fires).
5. **Report** — state which items are implemented, which are excluded and why, and which
   are not applicable and why. Cite the `DECISIONS.md` row for each excluded item when one
   exists. Never silently skip an item that a reasonable reviewer would expect.

The defaults that apply to almost every project with a backend: input validation at the
boundary, per-resource authorization with the negative test, secrets server-side, rate
limiting on public input, timeouts, health checks, backups, and error handling that does not
leak internals. Everything else is a judgement call.

## Traffic and edge

- **Rate Limiting.** Cap requests per user/IP to prevent abuse.
- **Load Balancing.** Spread traffic across multiple servers.
- **Reverse Proxies.** Server in front of the app handling routing, TLS, etc.
- **API Gateways.** Single entry point for APIs, auth, and routing.
- **CDN.** Cache content at edge locations near users.
- **Edge Caching.** Cache at the CDN edge, not just the origin.
- **Cache Invalidation.** Know when cached data is stale.
- **WAF.** Web Application Firewall.
- **DDoS Protection.** Mitigate denial-of-service attacks.
- **DNS.** Domain to IP resolution.
- **TLS.** Encrypt traffic in transit.
- **CORS.** Browser cross-origin rules.
- **CSRF.** Cross-Site Request Forgery.
- **HTTP/2 & HTTP/3.** Faster multiplexed HTTP.
- **gRPC.** Fast RPC with Protocol Buffers.
- **Webhooks.** Server-to-server event callbacks.
- **API Versioning.** Version APIs without breaking clients.

## Reliability

- **Circuit Breakers.** Stop calling a failing service temporarily.
- **Timeouts.** Give up on slow calls instead of hanging.
- **Retries.** Retry failed requests.
- **Exponential Backoff.** Wait longer between each retry.
- **Idempotency.** Repeating a request has the same effect as once.
- **Health Checks.** Endpoints reporting if the service is alive.
- **Liveness & Readiness Probes.** Kubernetes restart vs. traffic checks.
- **Failover.** Switch to standby when primary dies.
- **Disaster Recovery.** Restore after major failure.
- **Backups.** Data copies to restore from.
- **Multi-Region Deployment.** Run in multiple regions.
- **Chaos Engineering.** Intentionally break things to test resilience.
- **Autoscaling.** Add/remove instances automatically with load.
- **Horizontal Scaling.** Add more machines.
- **Vertical Scaling.** Make one machine bigger.
- **Cold Starts.** Serverless slow first invocation.
- **Serverless Limits.** Time, memory, concurrency caps.

## Data

- **Caching.** Store frequent results to avoid recomputing.
- **Database Indexing.** Speed up queries with indexes.
- **Query Optimization.** Make slow queries fast.
- **N+1 Queries.** One query triggering N extra queries.
- **Connection Pooling.** Reuse database connections.
- **Read Replicas.** DB copies for read traffic.
- **Sharding.** Split data across multiple databases.
- **Partitioning.** Split a table into smaller pieces.
- **Replication.** Copy data across nodes.
- **Database Migrations.** Versioned schema changes.
- **Schema Versioning.** Track schema versions safely.
- **Distributed Transactions.** Transactions spanning multiple services/databases.
- **Saga Pattern.** Break distributed transactions into compensating steps.
- **Optimistic Locking.** Assume no conflict, check version on write.
- **Pessimistic Locking.** Lock rows before updating.
- **Distributed Locks.** Locking across multiple servers.
- **Race Conditions.** Outcome depends on concurrent timing.
- **Deadlocks.** Two processes waiting on each other forever.
- **Eventual Consistency.** Replicas converge eventually, not instantly.
- **CAP Theorem.** Consistency, availability, partition tolerance: pick two.

## Concurrency and runtime

- **Message Queues.** Async work via queued messages.
- **Pub/Sub.** Publishers send events, subscribers receive them.
- **Event-Driven Architecture.** System reacts to events instead of direct calls.
- **Backpressure.** Slow consumers signal producers to slow down.
- **Thread Safety.** Correct behaviour under concurrent threads.
- **Memory Leaks.** Memory allocated and never freed.
- **Garbage Collection.** Runtime frees unused memory.

## Architecture and communication

- **Service Discovery.** Services find each other dynamically.
- **Leader Election.** Nodes pick one leader to coordinate.
- **WebSockets.** Persistent two-way realtime connection.
- **Long Polling.** Client waits for server updates.
- **Server-Sent Events.** Server streams updates over HTTP.
- **TCP vs UDP.** Reliable ordered vs. fast unreliable.
- **HTTP/2 & HTTP/3.** Faster multiplexed HTTP (see Traffic and edge).

## Observability

- **Monitoring.** Track system health and metrics.
- **Logging.** Record events for debugging.
- **Distributed Tracing.** Trace one request across services.
- **Metrics.** Numeric measurements over time.
- **Alerts.** Notify when something breaks.
- **SLOs.** Service Level Objectives, reliability targets.
- **SLIs.** Service Level Indicators, measured reliability.
- **Error Budgets.** Allowed downtime before freezing releases.
- **Observability.** Understand internals from logs, metrics, traces.

## Security

- **Secrets Management.** Store API keys/passwords securely.
- **IAM.** Identity and Access Management.
- **OAuth.** Delegated authorization.
- **JWT Rotation.** Rotate JWT signing keys.
- **Encryption at Rest.** Encrypt stored data.
- **Encryption in Transit.** Encrypt data over network.
- **SQL Injection.** Injecting SQL via inputs.
- **XSS.** Cross-Site Scripting.
- **SSRF.** Server-Side Request Forgery.

## Delivery and deployment

- **CI/CD.** Automated build, test, and deploy pipelines.
- **Docker.** Package apps in containers.
- **Kubernetes.** Orchestrate containers at scale.
- **Infrastructure as Code.** Define infra in code.
- **Terraform.** IaC provisioning tool.
- **Helm Charts.** Package Kubernetes apps.
- **Build Caching.** Cache build steps to speed CI.
- **Blue-Green Deployment.** Switch traffic between two identical environments.
- **Canary Releases.** Roll out to a small percentage first.
- **Rolling Deployments.** Update instances gradually.
- **Rollbacks.** Revert a bad deploy quickly.
- **Feature Flags.** Toggle features without deploying.
- **Semantic Versioning.** MAJOR.MINOR.PATCH.

## Performance and cost

- **Latency.** Time for a request to complete.
- **Throughput.** Requests per second.
- **P99 Latency.** 99% of requests faster than this.
- **Tail Latency.** Slowest requests.
- **Cost Optimization.** Reduce cloud spend.

## Meta

- **Dependency Hell.** Conflicting dependency versions.
- **Production Incidents.** Outages in production.
- **On-Call.** Engineer responsible for incidents.
- **Postmortems.** Incident write-ups to prevent repeats.
- **Clock Skew.** Machine clocks disagree.
- **Network Partitions.** Network splits nodes.
- **Dead Letter Queues.** Park messages that keep failing.
- **Cron Jobs.** Scheduled background tasks.
