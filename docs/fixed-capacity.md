# Fixed-capacity stack arena

Preallocated 17-slot arrays; sentinel 0; 16 published nodes. Root validation uses publication count. Preserves merged PR #3 tests, adds unpublished-root and invalid-pop controls. Serialized owner-local contract: no cross-arena handle check, reclamation, concurrent observer or proof of backend allocations. Eight additional SMT obligations; actual qualification pending.
