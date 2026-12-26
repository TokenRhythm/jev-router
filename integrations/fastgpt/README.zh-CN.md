# FastGPT 基元律动 JEV 智能选模

[English](./README.en.md) · [源代码](https://github.com/TokenRhythm/jev-router)

[注册](https://tokenrhythm.studio/register)后先[确认模型权限和计费](https://tokenrhythm.studio/models)，将专用密钥填入加密的 apiKey 字段。请勿在聊天、工作流导出文件或输入参数中放入密钥。

将已脱敏的任务片段接入 task。每次执行向 https://tokenrhythm.studio/v1/decision 发送最多 1,600 个字符及档位描述，超时 5 秒。请勿发送敏感信息。工具只输出 tier。用条件分支把 c0、c1、c2、c3 分别接到轻答、均衡、深思、旗舰模型，确保每次只执行一个分支。异常时单独处理，403 检查账号权限，429 请等待限流解除。

使用 Node 22.18 以上版本和 pnpm 10.28.2，依次执行 pnpm install --frozen-lockfile、pnpm test、pnpm run build 和 pnpm run pack。
