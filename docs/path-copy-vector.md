# Bounded path-copy vector

Four values per root, two pairs. Eight changed updates in fixed storage; each changed update writes one pair and one root, then publishes. No-op retains root even at capacity; invalid root/index/value and exhausted changed update reject. 144 branching histories against a scalar copy oracle. Eight SMT queries over serialized array-store transitions; no reclamation, cross-arena identity, allocation instrumentation or concurrent publication proof. Retains merged fixed-stack tests.
