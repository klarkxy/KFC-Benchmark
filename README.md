# KitchenSched (KFC-Benchmark)

让 LLM 编写厨房调度程序，在统一、确定性的仿真内核中比拼实际成交总额（`score_minor`）的基准测试。

- **在线榜单与试玩**：<https://klarkxy.github.io/KFC-Benchmark/>
- **提交契约**：[`packages/contracts/CONTRACT.md`](packages/contracts/CONTRACT.md)
- **参赛目录约定**：[`submissions/README.md`](submissions/README.md)

## 核心特性

- **确定性仿真内核**：基于整数金额/时间与 `mulberry32` 确定性 RNG，相同输入保证逐字节一致的事件流与 `state_hash`。
- **单文件 TypeScript 控制器协议**：参赛程序只需在 `submissions/<model_label>/gen-<N>/submission.ts` 默认导出 `ControllerModule`（`init` / `decide`），无运行时外部依赖。
- **密封计分与公开练习分离**：CI 使用私有 `SCORING_SEED` 生成计分订单流并回写官方成绩，本地可使用公开练习场景复现调试。
- **静态展示站与可玩模式**：GitHub Pages 站点提供排行榜、事件流回放、方法说明以及基于同一内核的浏览器试玩模式。

## 快速开始

环境要求：Node.js `>= 24`、pnpm `10`。

```bash
pnpm install
pnpm gen:scenarios   # 生成公开练习场景
pnpm test            # 运行全仓单元测试
pnpm score           # 本地练习模式计分（公开种子，不入官方榜）
```

启动本地展示站：

```bash
pnpm --filter @kitchensched/site dev
```

## 提交参赛控制器

1. 阅读 [`packages/contracts/CONTRACT.md`](packages/contracts/CONTRACT.md) 了解 `Observation` / `Decision` / `Action` 协议与约束。
2. 参考基线实现 [`submissions/baselines/greedy/submission.ts`](submissions/baselines/greedy/submission.ts) 或 [`submissions/baselines/no-op/submission.ts`](submissions/baselines/no-op/submission.ts)。
3. 在 `submissions/<model_label>/gen-<N>/submission.ts` 新增单文件控制器（历史 `gen-*` 目录合入后冻结，迭代需新建下一代目录）。
4. 本地运行 `pnpm run check:invariants && pnpm score` 验证静态约束与练习成绩后提交 PR。

## 仓库结构

| 路径 | 说明 |
| --- | --- |
| `packages/contracts` | 共享类型、提交契约（`0.3.0-web`）、canonical JSON 与 `mulberry32` RNG |
| `packages/core` | 确定性仿真内核、事件循环、事务与裁判复核 |
| `packages/scen` | 种子确定性场景与订单流生成器 |
| `packages/host` | Node 计分运行器：加载提交、运行矩阵、输出 `results/` |
| `packages/game` | 浏览器交互式游戏会话层（复用真实内核） |
| `site/` | GitHub Pages 静态展示站（榜单 / 回放 / 方法 / 试玩） |
| `submissions/` | 参赛控制器与官方对照基线 |
| `scenarios/` | 公开练习场景（由 `pnpm gen:scenarios` 生成） |
| `results/` | CI 产出的官方成绩与演示回放 |
| `doc/` | 原始设计文档与早期规格归档 |

## 常用开发与检查命令

```bash
pnpm -r build                             # 全仓构建
pnpm typecheck                            # 全仓类型检查
pnpm test                                 # 全仓 Vitest 测试
pnpm run check:invariants                 # 确定性 / 浏览器边界 / 提交静态约束检查
pnpm --filter @kitchensched/site build    # 构建 GitHub Pages 站点（输出 site/dist）
```

## License

当前仓库尚未包含独立的 `LICENSE` 文件；如需开源再分发请先确认仓库许可条款。
