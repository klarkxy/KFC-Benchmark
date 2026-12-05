# AGENTS.md

Repo layout, build commands, and protocol details live in [`README.md`](README.md) and [`packages/contracts/CONTRACT.md`](packages/contracts/CONTRACT.md). Mechanically enforceable rules run via `pnpm run check:invariants`. Irreducible judgment calls only:

- **One generation per submission (freeze rule)**: Once `submissions/<model_label>/gen-<N>/` is merged to `main`, treat it as immutable; never edit historical runs—create `gen-<N+1>/` instead.
- **Versioning & fairness**: Bump `benchmark_version` on any change affecting simulation or scoring semantics. Never commit secrets, `SCORING_SEED`, or private-seed traces. Do not alter serialization/hashing in `packages/contracts/src/canonical.ts` or `packages/core/src/hash.ts` casually.
- **Result ownership**: Official `results/` are written by CI bot only—do not hand-edit. Preserve site-only entries (such as `demo-v1`) in `site/public/results/index.json` when modifying `.github/workflows/pages.yml`.
- **Semantic precedence**: `packages/contracts/CONTRACT.md` -> `packages/core/tests/` -> `doc/` original specs.
