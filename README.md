# 中文即时通讯界面设计

App、网页版、管理后台的完整界面设计，用 HTML、CSS 和 JavaScript 写成，可以直接在浏览器里点击操作。给研发做界面落地用，没有后端，所有人名、金额、单号都是示例数据。

## 怎么看

直接双击 `index.html`，不用安装任何东西，断网也能用。推荐 Chrome 或 Edge。

想用手机看，或者浏览器限制本地文件时，装好 Node.js 后运行：

```bash
node tools/serve.js        # 打开 http://127.0.0.1:8080
```

App 页面按 390 × 844 设计，网页版和后台按 1440 × 900 设计。

## 目录

| 目录 | 内容 |
|---|---|
| `index.html` | 总览，能看到全部页面的缩略图 |
| `app/` | App 95 页，另有 `Spec`（颜色与组件）和 `Logo` 两张规范图 |
| `web/` | 网页版 13 页 |
| `admin/` | 管理后台 30 页 |
| `components/` | 公共组件样式和预览，可切换浅色、长辈模式、深色参考 |
| `tokens/` | 设计变量：`tokens.json`、`tokens.css` |
| `assets/avatars/` | 头像 11 个，SVG |
| `assets/icons/` | 图标 85 个，SVG；`icons.json` 写明每个图标用在哪些页面 |
| `assets/illustrations/` | 插画和图形，SVG |
| `assets/logo/` | Logo 8 种，SVG：标准、浅底、深底、单色、孔雀绿、藤紫、不带底、蓝底上用 |
| `assets/samples/` | 示例二维码和条形码，只作占位 |
| `assets/fonts/` | Noto Sans SC 字体 |
| `shared/` | `page.js` 页面运行时，以及三个公共样式文件 |
| `docs/` | 文档，见下 |
| `tools/` | 本地预览和检查脚本 |

## 文档

- [设计规范](docs/design-spec.md)：颜色、字号、行高、间距、圆角、边框、图标尺寸、三种模式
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

有 9 页是另一页的某个步骤，直接打开就停在那一步，共用同一个 `.js`：`ChatVoice`、`ChatMore`、`ChatPacket`、`RegisterSms`、`TransferPin`、`TransferDone`、`WebPay`、`WebRegisterSms`、`AdmPayout`。

## 落地时注意

- **外观以这里为准，业务规则以现有项目为准。** 页面里的手续费、审核人数、限额、到账时间等都是示例。
- **付款码**（`PayCode`）暂时不做，页面原样保留。
- **注册有两个版本**：不用短信（`Register`、`WebRegister`）和短信验证码（`RegisterSms`、`WebRegisterSms`）。
- **长辈模式**只画了消息列表和聊天两页。
- **深色模式**没有画过页面。`tokens.css` 里的深色值是现有项目的配色，只作参考。
- 页面样式写在标签上，颜色是具体色值。落地时请换成 `tokens` 里的变量，色值对应关系见设计规范。
- 二维码、条形码是占位图，不要用在正式产品里。

## 改完以后检查

```bash
node tools/check.js        # 检查链接和素材是否都在，有没有引用外部网址
```

## 字体授权

Noto Sans SC 使用 SIL Open Font License 1.1，授权文件在 `assets/fonts/OFL-LICENSE.txt`。
