# 中文即时通讯界面设计

App、网页版、管理后台的完整界面设计，用 HTML、CSS 和 JavaScript 写成，可以直接在浏览器里点击操作。给研发做界面落地用，没有后端，所有人名、金额、单号都是示例数据。

## 怎么看

直接双击 `index.html`，不用安装任何东西，断网也能用。推荐 Chrome 或 Edge。

想用手机看，或者浏览器限制本地文件时，装好 Node.js 后运行：

```bash
node tools/serve.js        # 打开 http://127.0.0.1:8080
```

App 页面按 390 × 844 设计，网页版和后台按 1440 × 900 设计。小到 360 × 720 的手机、1024 × 680 的电脑窗口也能正常用。

每页右下角的「演示」按钮用来切换断网、没权限、付款失败等情况，不属于界面。网址加 `?clean=1` 可隐藏。操作结果会存在浏览器里（例如 App 提现后，后台能看到这一笔），在总览页点「恢复示例数据」可以还原。

## 目录

| 目录 | 内容 |
|---|---|
| `index.html` | 总览，能看到全部页面的缩略图 |
| `app/` | App 页面，另有 `Spec`（颜色与组件）和 `Logo` 两张规范图 |
| `web/` | 网页版页面 |
| `admin/` | 管理后台页面 |
| `components/` | 公共组件样式和预览，可切换深浅、主色、大字版 |
| `tokens/` | 设计变量：`tokens.json`、`tokens.css` |
| `assets/avatars/` | 头像 11 个，SVG |
| `assets/icons/` | 图标 85 个，SVG；`icons.json` 写明每个图标用在哪些页面 |
| `assets/illustrations/` | 插画和图形，SVG |
| `assets/logo/` | Logo 8 种，SVG：标准、浅底、深底、单色、孔雀绿、藤紫、不带底、蓝底上用 |
| `assets/samples/` | 示例二维码和条形码，只作占位 |
| `assets/fonts/` | Noto Sans SC 字体 |
| `shared/` | `page.js` 页面运行时、`kit.js` 共用组件，以及聊天、付款、登录、提现等共用逻辑和示例数据 |
| `docs/` | 文档，见下 |
| `tools/` | 本地预览、检查、流程测试脚本，页面清单 `pages.txt` |

## 文档

- [完成清单](docs/checklist.md)：每项怎么操作、应该看到什么、还有什么没覆盖
- [设计规范](docs/design-spec.md)：颜色、字号、行高、间距、圆角、边框、图标尺寸、深色、主色、大字版、屏幕尺寸
- [公共组件](docs/components.md)：气泡、语音条、红包、转账、消息列表、导航栏、输入框、弹窗等
- [页面跳转和交互](docs/navigation.md)：主要流程、通用交互、每一页能去哪里（机器可读版 `docs/navigation.json`）

## 页面源码怎么读

每一页两个文件，例如：

- `app/Chat.html`：结构和样式，写在 `<template id="view">` 里
- `app/Chat.js`：示例数据和交互逻辑

模板只有几种写法：

```html
<template data-if="voice">…</template>          <!-- voice 为真时显示 -->
<template data-for="m in msgs">…</template>     <!-- 循环 -->
<button data-on-click="send">{{ label }}</button>
```

`{{ }}` 和事件名都对应 `Chat.js` 里 `renderVals()`、`vals()` 返回的内容。数据用 `this.setState()` 改，页面自动更新。运行时只有一个文件 `shared/page.js`，没有第三方依赖。

### 新一些的页面

状态比较多的页面（聊天、付款、登录、提现、部分后台）没有 `<template>`，结构直接写在 `.js` 的 `view()` 里，用 `shared/kit.js` 的组件拼：

```js
class Component extends Page {
  view() { return K.app({ title: '标题', back: 'Me.html', body: [K.cells([{ t: '一行', go: 'Settings.html' }])] }); }
  layers = { box() { return K.sheet(this, { title: '弹窗', body: '内容' }); } };   // this.open('box')
  demo() { return [['网络', [['ok', '正常'], ['off', '断网']], this.state.net, net => this.setState({ net })]]; }
}
```

共用逻辑：`chats.js` 会话数据、`chat.js` 消息和群、`pay.js` `pay-app.js` 付款、`acct.js` 余额账单额度和支付密码锁定、`checkin.js` 签到和奖励、`recon.js` 资金对账、`friend.js` 加好友规则和授权（聊天、加好友、钱包都按示例品牌分开存）、`auth.js` 登录注册、`payout.js` 提现、`call.js` 通话、`elder.js` 大字版、`apps.js` 工作台应用。

网址参数（可以一起用，例如 `app/Chat.html?theme=dark&fs=1.3`）：

| 参数 | 作用 |
|---|---|
| `?clean=1` | 隐藏演示按钮 |
| `?theme=dark` | 深色 |
| `?brand=teal`、`?brand=violet`、`?brand=%23A0522D` | 换主色 |
| `?fs=1.3` | App 字号：0.9、1、1.15、1.3 |
| `?proposal=1` | 显示设计提案的入口 |
| `?c=mom`、`?start=` | 指定聊天对象、直接停在某一步 |

## 落地时注意

- **外观以这里为准，业务规则以现有项目为准。** 页面里的限额、次数、到账时间等都是示例，来自后台设置，不要写死。
- 总览里标了「按品牌启用」「仅设计提案」「暂缓」。没标的是现有能力。**提案没有核定，不要直接开工。** 提案的入口默认不显示，在总览页点「显示提案入口」打开。
- **付款码**（`PayCode`）暂缓，页面原样保留，没有入口。
- **注册有两个版本**：不用短信（`Register`、`WebRegister`）和短信验证码（`RegisterSms`、`WebRegisterSms`）。
- **大字版**有 6 页，属于设计提案。朗读和语音只是演示，没有接入。
- **深色模式**所有页面都能切换。深色值大部分取自现有项目，来源写在 `tokens.json`。
- 颜色全部引用 `tokens/tokens.css` 里的变量。
- 二维码、条形码是占位图，不要用在正式产品里。

## 改完以后检查

```bash
node tools/check.js        # 检查链接和素材是否都在，有没有引用外部网址
node tools/test.js         # 流程测试，断网打开页面点一遍（要先装 Playwright）
node tools/tokens.js       # 检查 tokens.json 和 tokens.css 是否一致
node tools/contrast.js theme=dark     # 逐页检查文字对比度，可换成 brand=teal 等参数（要 Playwright）
node tools/open.js 360x720 app fs=1.3 # 断网逐页打开，查报错、裂图、溢出（要 Playwright）
node tools/build.js        # 加了页面后：先改 tools/pages.txt，再重新生成总览和跳转文档
```

## 字体授权

Noto Sans SC 使用 SIL Open Font License 1.1，授权文件在 `assets/fonts/OFL-LICENSE.txt`。
