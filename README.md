# Codex 身份伪造

适用于 Windows 上的 DeepSeek Harness 桌面版。插件通过 DSH 的 pi-ai 模型请求接口，为选中的提供商设置 Codex 请求头。已在 DSH 0.3.0-rc.4 验证。

## 安装与使用

1. 在 DSH 左侧打开「插件 → 添加插件」，粘贴安装包 dsh-codex-headers-1.0.0.tgz 的绝对路径并安装。开发时也可以填入包含 package.json 的源码目录。
2. 打开「设置 → Codex 身份伪造」。也可以在「插件 → 已安装插件 → Codex 身份伪造」中点击同名组件进入。
3. 选择桌面版、交互终端或 codex exec。默认使用桌面版，勾选 openai 和 openai-codex。使用自定义网关时，勾选「设置 → 模型」中已配置的对应提供商。
4. 核对请求头预览并点击「保存」。从下一次推理请求开始生效。清空选择后保存或停用插件，即可恢复 DSH 的请求头。

## 请求范围

插件按提供商 ID 精确匹配，覆盖该路由的主对话与辅助推理调用。始终设置 User-Agent 和 originator。默认开启的「附带 Responses 功能请求头」还会设置 Accept、Content-Type、x-codex-beta-features、x-codex-exclude 和 x-codex-exclude-stream-fields。使用其他协议时可关闭这一项。

认证、账号、会话 ID、请求 ID 和请求正文由原提供商适配器处理。模型列表查询和 DSH 内置 DeepSeek 直连使用各自的请求逻辑。预览展示插件设置的字段，最终传输由提供商 SDK 按协议处理。复用中的 WebSocket 连接在下次握手时应用新标识。

## 版本

启动插件、进入设置页或点击「刷新」时，插件从本机 Windows 应用包读取 Codex 桌面版与内置引擎版本。交互终端和 codex exec 优先读 npm 全局安装的 @openai/codex 版本，其次使用桌面版内置引擎。版本缺失时使用内置参考值。设置页显示版本来源。

内置参考值为 Codex 引擎 0.179.0 和桌面应用 26.1215.61830。Responses 功能头取自这个版本的 Windows 本地流式请求，随插件版本维护。
