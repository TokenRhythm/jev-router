# JEV Router · 基元律动智能路由

[按平台下载已签名的插件和模板](./releases/DOWNLOADS.md) · [多社区安装指南](./INSTALL.md) · [验证文件签名](./releases/README.md)

[新增适配与安装说明](./integrations/connectors/README.md) 包括 n8n、Activepieces、Zapier、AstrBot、SillyTavern、Cherry Studio，以及 Make 和 TRAE 轻量版编辑器模板。Cursor 可通过 `npx skills add TokenRhythm/jev-router --skill jev-router -a cursor` 安装。以上入口只返回推荐档位，工作流需要自行配置对应的模型分支。

Pi、OpenClaw 和 OpenCode 支持配置选模。Claude Code、Codex、Copilot、Gemini CLI、Qwen Code、Hermes 和通用 Skill 提供按需判档。Dify 和 Node-RED 需要在工作流中根据结果分支。

**在 DSH 里选择 JEV Auto 后，基元律动 JEV 负责选模，你配置的模型负责回答。** 当前提供 TypeScript SDK 和 DSH 0.3.0-rc.4 插件，支持同一提供方的文本、工具任务。

仓库默认使用 [Apache-2.0](./LICENSE)。仅[独立 n8n 节点](./integrations/n8n)从 0.3.1 版起使用 [MIT](./integrations/n8n/LICENSE)。已发布的 0.3.0 版保留原许可。

## 准备

1. 在 DSH 中先分别确认两个实体模型可用，记下提供方 ID 和模型 ID。请选择能处理相同工具和上下文的模型。执行模型的密钥仍由 DSH 管理。
2. [注册基元律动](https://tokenrhythm.studio/register)并按平台要求完成账号设置，或使用已有账号。[检查模型权限与价格](https://tokenrhythm.studio/models)。仅有赠金不保证具备 JEV 调用资格。平台若返回 `MODEL_RECHARGE_REQUIRED`，需要先满足充值要求。
3. 用系统凭据管理工具向 DSH 启动进程注入 `TOKENRHYTHM_API_KEY`。建议使用只允许 JEV 的独立密钥。不要把密钥放入项目、命令参数或聊天记录。

## 安装与启用

可在 [npm 包清单](./releases/DOWNLOADS.md#npm-packages)中找到各平台的包名和固定版本。DSH 插件内含路由 SDK，每个配置只需安装一份。使用 DSH 0.3.0-rc.4 时，请选择该版本支持的 Node.js 运行环境。

```sh
dsh plugin --profile tui add @tokenrhythm/dsh-jev-router@0.1.0
```

独立 Node.js 项目可运行 `npm install @tokenrhythm/jev-router@0.1.0` 接入 SDK。

如果需要自行构建 DSH 插件，可使用以下命令。

```sh
git clone https://github.com/TokenRhythm/jev-router.git
cd jev-router
npm ci --ignore-scripts
npm test
npm run pack
dsh plugin --profile tui add "$PWD/artifacts/tokenrhythm-dsh-jev-router-0.1.0.tgz"
```

把 `tui` 替换成实际使用的 profile。以下值也需换成提供方和实体模型 ID。

```sh
export JEV_PROVIDER='你的提供方ID'
export JEV_C0='轻量模型ID'
export JEV_C2='深度推理模型ID'
export JEV_DEFAULT_TIER='c0'
export JEV_ENABLED=1
dsh plugin --profile tui exec jev-doctor
dsh --profile tui
```

设置 `JEV_ENABLED=1` 表示同意为自动选模向基元律动发送当前任务文本片段。打开模型列表，选中 **JEV Auto**。如果通过桌面图标启动，请确认该进程能读取上述环境变量。

- `jev-doctor` 仅检查本地环境。给命令追加 `--probe` 会用固定样例发起一次真实决策，按平台计费。不会自动调用主模型。
- 最多配置 c0 轻答、c1 均衡、c2 深思、c3 旗舰四档。可以只配置两档。单档跳过 JEV。默认回退档位必须在候选中。
- 任务文本默认截取不超过 1600 个 Unicode 字符。显式粘贴在任务中的代码也可能被发送。敏感会话请先手动切回实体模型。
- JEV 超时、响应无效或权限不足时回退至指定模型。401、402、403 会暂停后续自动选模，修复后重新加载插件。默认模型仍可能产生费用。
- 自动模式只处理有稳定会话和消息标识的新用户任务。工具续调、重试复用本轮选择。恢复时缺少原选择且无法安全续接的任务需要手动选择实体模型。
- 在启动 DSH 前移除 `JEV_ENABLED` 可禁用自动路由。卸载前先切回实体模型，再执行 `dsh plugin --profile tui remove @tokenrhythm/dsh-jev-router`。

[SDK 用法](./packages/sdk/README.md) · [配置与诊断](./adapters/dsh/README.md) · [隐私和安全](./SECURITY.md)
