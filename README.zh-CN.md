# dsh-plugins

[English](README.md) | 简体中文

面向 DeepSeek Harness（DSH）的体外（out-of-tree）插件集，以一个 **bundle** 的形式组合进 DSH profile。本仓库不修改 harness 仓库：插件只依赖已发布的 `@deepseek-ai/dsh-*` 包，并通过 `dsh plugin add` 安装到 profile 中。

## 目录结构

```
packages/
  hello-plugin/   @luoanb/dsh-hello-plugin   最小宿主插件（TypeScript -> lib/）
  bundle/         @luoanb/dsh-bundle         组合层：dsh.bundle -> cordis.patch.yml
```

- **插件包**就是普通的 Cordis 插件：TypeScript 源码位于 `src/`，由 tsdown 构建到 `lib/`，再经 Loader 行挂载。客户端插件还需在 `package.json` 中声明 `dsh.client`。
- **bundle 包**提供补丁层（`dsh.bundle.patch`），用于插入各插件的行；安装 bundle 会把它追加到 profile 的 `dsh.profile.bundles`。
- **profile**（`$DSH_HOME/profiles/<name>`）拥有最终组合：先是各 bundle 层，然后是它自己的 `cordis.patch.yml`，最后是 home 补丁。

## 工具链

| 工具 | 版本 | 职责 |
|---|---|---|
| tsdown | 0.22.2 | ESM 打包 + `dts`（与 DSH 使用同一套打包器） |
| typescript | 6.0.3 | 类型检查（`tsc --noEmit`） |
| vitest | 4.1.11 | 测试 |
| @changesets/cli | 3.2.0 | 多包版本管理 |

每个包都用 `tsdown` 构建（`fixedExtension: false`，因此产物保持为 `lib/index.js` + `lib/index.d.ts`）。

```sh
pnpm install
pnpm build      # pnpm -r build: 对所有带 build 脚本的包执行构建
pnpm test
pnpm typecheck
```

## 安装到 Profile

```sh
# 在包含本仓库的父目录中，链接 bundle 检出目录
dsh plugin --profile plugins-dev add ./dsh-plugins/packages/bundle
```

Tarball 分发面向已发布的包：`pnpm pack` 会把 `workspace:*` 改写成同级包的版本号，因此只有 `@luoanb/dsh-hello-plugin` 能从 registry（或本地 registry）安装时，`dsh plugin add <bundle>.tgz` 才会成功。上面这种链接检出的方式会沿用 monorepo 自身的 `node_modules`，无需 registry。

不启动即可校验层配置：

```sh
dsh --profile plugins-dev --dump-config | grep -A3 luoanb
```

然后启动承载该 profile 的运行面，例如 `dsh --profile plugins-dev`。

## 迁移状态

| 包 | 类型 | 状态 |
|---|---|---|
| `loop-counts` | host | 已迁移：构建、类型检查、12 个测试、行已组合 |
| `loop-rules` | host | 已迁移：构建、类型检查、35 个测试、行已组合 |
| `client-ui-settings-loop-rules` | client | 已迁移：通过上游客户端预设构建，启动图已验证 |
| `client-frontend-executor` | client + host | 已迁移：harness 核心已接管通道协议且不再插入行；启动图已从源码验证 |
| `client-ui-image-zoom` | client | 已迁移：提供可选的 `imageViewer` 服务；harness 默认灯箱仍是兜底方案 |
| `client-ui-document-cycle` | client | 已迁移：提供可选的 `documentViewerCycle` 策略；harness 保留菜单兜底 |
| `client-ui-stats` | client | 已迁移：通过上游预设构建；未插入 bundle（按需开启的 View） |
| `client-ui-fullscreen` | client | 新增：会话头部工具区的浏览器全屏切换按钮 |

每个已迁移的插件都是独立的包；配置行由 `packages/bundle/cordis.patch.yml` 插入。

## 约定

- Bundle：`dsh.bundle.patch` + `engines.dsh` semver 范围；对插件与宿主共享的 `@deepseek-ai/dsh-*` 包使用 peer 依赖。
- 补丁按包名（`@luoanb/...`）引用插件，绝不使用相对源码路径。
- 仓库内依赖保持 `workspace:*`；分发时 `pnpm pack` 会将其改写为版本号。

## 治理机制（新范式）

本项目内置人机协同编程机制（`.new-paradigm/`），通过该机制自带的安装器安装；根 `AGENTS.md` 保存发现片段。在机制仓库中重新安装、升级或移除：

```sh
cd ../new-paradigm
node .new-paradigm/governance/tools/project-lifecycle/src/cli.js status  --target /home/lab/workspace/dsh-plugins
node .new-paradigm/governance/tools/project-lifecycle/src/cli.js upgrade --target /home/lab/workspace/dsh-plugins --dry-run
```

安装完成后，在本项目内执行一次 `node .new-paradigm/init.js`；它只安装机制工具锁定版本的依赖。

根 `package.json` 有意省略 `packageManager`：机制工具用自身锁定的 pnpm 版本安装，而根级固定会促使 pnpm 切换到自管理的副本，本机 store 无法满足该副本。因此 `.npmrc` 关闭了 `manage-package-manager-versions`。

## 客户端构建契约

客户端 bundle 是供 DSH 模块加载器（`window.__ModuleLoader__.load`）使用的闭包工厂产物，因此通过上游预设构建：`tools/client-build.ts` 转出 harness 检出中的 `packages/client/tsdown.client.ts`。而 `tools/upstream-tsdown.mjs` 用上游工作区的 tsdown 执行该构建，是因为本工作区自身的 tsdown 解析会让该预设以一个难以定位的 rolldown 错误失败。可用 `DSH_UPSTREAM` 指向其他检出。
