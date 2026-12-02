# Bounded persistent stack

Append-only shared tails, at most 16 logical nodes, 125 branching histories, capacity and invalid-root rejection. Serialized owner-local model. One logical node per successful push is not a physical allocation count. No allocator failure atomicity, cross-arena handle safety, reclamation or native zero-GC claim. SMT models a single atomic successful append, not refinement of the compiled array implementation.
