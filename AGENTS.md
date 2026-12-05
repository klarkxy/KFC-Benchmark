# AGENTS.md

仓库结构、构建命令与协议细节见 [`README.md`](README.md) 与 [`packages/contracts/CONTRACT.md`](packages/contracts/CONTRACT.md)；可机械检查的约束由 `pnpm run check:invariants` 执行。本文件仅保留无法机械化检查的协作判断准则：

- **一代一提交（冻结纪律）**：`submissions/<model_label>/gen-<N>/` 合入 `main` 后视为冻结，禁止回头修改或覆盖历史成绩；改进必须新建 `gen-<N+1>/`。
- **版本与公平性**：任何影响仿真或计分语义的改动必须同步升级 `benchmark_version`；严禁向 git 提交密钥、`SCORING_SEED` 或私有种子派生的计分轨迹；`packages/contracts/src/canonical.ts` 与 `packages/core/src/hash.ts` 的序列化/哈希规则不可随意变更。
- **结果所有权**：`results/` 下的正式成绩由 CI bot 写入，不要手工篡改；修改 `.github/workflows/pages.yml` 时必须保留 `site/public/results/index.json` 中的 site-only 条目（如 `demo-v1`）。
- **语义仲裁顺序**：`packages/contracts/CONTRACT.md` → `packages/core/tests/` → `doc/` 原始设计文档。
