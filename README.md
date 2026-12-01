# Persistent stack with structural sharing

An append-only arena stores immutable stack nodes. A push returns a new root, an existing root can be used to create another branch, and a pop returns the prior root without copying nodes.

The scenario checks unchanged snapshots, shared tails, empty and invalid roots, and one new node per successful push.

## Run the proof of concept

From the repository root, use the Java backend launcher to check and run the
entry point declared in [.atto.pkg.toml](.atto.pkg.toml). The demo runs the
assertions in [src/main.atto](src/main.atto) and exits with an error on failure.

```sh
atto-java --check
atto-java
```

Expected stdout from the second command:

```text
PASS persistent-data-structures
```

Here, `atto-java` is a launcher for [atto-source.java at the verified revision](https://github.com/atto-lang/atto-source.java/tree/473606254a04518d94efcd1714814ce359619743).
If you do not have a launcher, build that checkout with Maven and JDK 25, then
define this shell function with `compiler_dir` set to the checkout's absolute
path:

```sh
(cd "$compiler_dir" && mvn -q -DskipTests compile dependency:build-classpath \
  -Dmdep.outputFile=target/atto-classpath)

atto-java() {
  java --enable-native-access=ALL-UNNAMED --sun-misc-unsafe-memory-access=allow \
    -cp "$compiler_dir/target/classes:$(cat "$compiler_dir/target/atto-classpath")" \
    dev.oreslang.launcher.OresMain "$@"
}
```

Verified with the Java backend on macOS using interpreter fallback.

## Future work

Root handles are local to one arena. Reclaiming unreachable nodes and implementing other persistent collections are future work.

<!-- atto-poc-roadmap-v1 -->
## Implementation roadmap

**First executable demonstration:** Create versions and compare updates with immutable reference.

### Architecture
- persistent vector
- map trie
- node allocator
- reference model

Keep state in explicit owners; use typed operations and bounded queues, with deterministic fixtures before real I/O.

### Milestones
1. Define state, operations, errors and a reference oracle; create an Atto package and runnable entry point if absent.
2. Implement the listed components and compare the demo with the oracle.
3. Add applicable actor isolation, cancellation, resource limits, and negative cases for invalid input, overload and duplicates.
4. Add applicable persistence and transport; test interruption, recovery, and deterministic replay.
5. Check the invariant below via property tests and bounded model checking/SMT where practical; document assumptions and counterexamples.
6. Qualify real guest execution and benchmark the fixed workload (throughput, p50/p95/p99 latency, peak memory, allocations).

### Acceptance criteria
- Prior versions unchanged; ownership and lifetime safe.
- Explicitly distinguish planned, implemented, and executed behavior; do not claim production readiness.
- Qualify applicable Java, Rust, LLVM, Forge, Cranelift, .NET, WASM and JS targets separately; AOT and zero-guest-GC where supported. Record pinned source/compiler SHA, command, runner and outcome; zero-step CI is NOT_EXECUTED and host-only tests do not certify guests.
- Keep negative tests, formal assumptions and reproducible workload fixtures. Report compiler/runtime/library gaps to canonical repositories.

Suggested layout: `src/` domain and adapters; `tests/` reference fixtures; `formal/` models; `bench/` workloads; `docs/` evidence. See [Atto specification](https://github.com/atto-lang/atto-spec) and [POC conformance](https://github.com/atto-poc/atto-poc-conformance).
<!-- /atto-poc-roadmap-v1 -->

<!-- atto-poc-implementation-v2 -->
## Detailed implementation design (proposed)

### Components and ownership
Persistent vector trie, HAMT, immutable node allocator, root handles. Expose typed requests/results and keep mutation inside explicit state owners.

### Algorithm and implementation order
Start with fixed branching factor path-copy vector and map; share unchanged nodes; define reference lifetime and reclamation explicitly; compare against mutable array/map oracle.

### Reproducible acceptance scenario
Generate 1000 seeded updates, retain snapshots, verify old roots and current values, force hash collision and boundary growth.

### Formal verification obligations
Induct on path copying to check old-root immutability and map equivalence; track allocation bounds per operation. Document scope, assumptions, model bounds and counterexamples; a model is not compiled-guest evidence.

### Performance experiment
Node allocations/update, lookup latency, retained snapshot memory. Pin workload, toolchain, source and environment; record actual latency distributions, allocations and peak memory.

### Delivery gates
1. Pure deterministic Atto reference fixture and negative tests.
2. Real guest integration; bounded resources and relevant concurrency tests.
3. Property tests and formal checks, then applicable backend parity and measured AOT/zero-guest-GC qualification. Mark unsupported and NOT_EXECUTED explicitly; never substitute host-only evidence.
<!-- /atto-poc-implementation-v2 -->
