# 公共组件

预览：打开 [`components/index.html`](../components/index.html)。样式：[`components/components.css`](../components/components.css)。

| 组件 | 类名 | 要点 | 参考页面 |
|---|---|---|---|
| 消息列表 | `.conv` | 行高 72，头像 48。置顶行米灰底。群头像是 2×2 小图。红字标记写在摘要最前 | app/Main |
| 未读数 | `.badge` | 高 20，朱砂红。免打扰用 `.badge.muted` 灰底 | app/Main |
| 聊天气泡 | `.bubble` | 对方白底，左上角 4；自己淡蓝底，右上角 4；其余 14。最宽 262 | app/Chat、web/WebChat |
| 引用 | `.quote` | 跟在气泡下面，不在气泡里面 | app/Chat |
| 语音条 | `.voice` | 高 42，宽 `min(210, 78 + 秒数 × 4)`。播放时波纹 `#C23B2A` | app/Chat |
| 图片 | `.photo` | 216 × 147，圆角 12。网页版 300 × 204，圆角 13 | app/Chat、web/WebChat |
| 红包 | `.card.packet` | 宽 236，上 66 下 26。「福」字框 38。领取后底色 `#A5574A` | app/Chat、app/ChatPacket |
| 转账 | `.card.transfer` | 同上，底色品牌蓝。状态：等你收款、对方已收款 | app/Chat |
| 文件、名片 | `.card` | 同上，白底 | app/Chat |
| 顶栏 | `.navbar` | 总高 92，含状态栏 44。标题居中 17 号 600。左右按钮 44 × 44 | app/Chat |
| 底栏 | `.tabbar` | 总高 78，含手势条 20。选中项用实心图标 | app/Main |
| 搜索框 | `.search` | 高 40，素麻底，无边框 | app/Main |
| 聊天输入栏 | `.composer` | 输入框高 44。有文字时加号换成「发送」 | app/Chat |
| 表单输入框 | `.field` | 高 48，边框 `#D8D4CA`。报错文字写在下面 | app/Register |
| 按钮 | `.btn` | 大按钮 54，弹窗里 48 | app/TopUp |
| 设置行、开关 | `.cell` `.switch` | 行高 54。开关 52 × 32。网页版开关 46 × 28 | app/Notify、web/WebChat |
| 状态标签 | `.tag` | 绿：正常；黄：待审核；红：已封号；灰：未认证 | admin/AdmUsers |
| 弹窗 | `.dialog` | App 宽 318，圆角 18，文字居中，有输入框时左对齐。网页版和后台宽 420，左对齐 | 各页末尾 |
| 底部选单 | `.dialog.sheet` | 只在 App 用。选项行高 52，危险选项红字 | app/Main 长按会话 |
| 提示 | `.toast` | 墨色底，2.2 秒消失。App 距底 110，网页版和后台距底 40 | 各页末尾 |

## 组件的几种状态

- **红包**：没领（点开领取）→ 封面（「启」）→ 显示金额 → 已领取（底色变浅）。
- **转账**：等你收款 → 已收款，或退回。24 小时没收，自动退回。
- **语音**：没听过（红点）→ 正在播放（波纹变红）→ 听过；可以转成文字，文字显示在语音条下面。
- **输入栏**：打字、按住说话、表情面板、更多功能，四种状态互斥。
- **按钮**：不能点时是灰底灰字，例如没填金额时的「下一步」。

页面里的弹窗和提示由 `shared/page.js` 的 `ask()` 和 `say()` 控制，HTML 在每页末尾。
