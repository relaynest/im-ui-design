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
- **转账**：等你收款 → 已收款，或退回。过了期限没收，自动退回；期限取自后台设置，不写死。
- **语音**：没听过（红点）→ 正在播放（波纹变红）→ 听过。「转文字」是设计提案，默认不显示。
- **输入栏**：打字、按住说话、表情面板、更多功能，四种状态互斥。
- **按钮**：不能点时是灰底灰字，例如没填金额时的「下一步」。

页面里的弹窗和提示由 `shared/page.js` 的 `ask()` 和 `say()` 控制，HTML 在每页末尾。

## 页面组件（shared/kit.js）

新页面都用这些函数拼，样式在 `shared/kit.css`，一一对应。在预览页后半部分可以看到实际效果。

| 函数 | 用途 | 要点 |
|---|---|---|
| `K.app({ title, back, right, body, foot })` | App 一整页 | 顶栏、滚动区、底部固定按钮 |
| `K.cells([{ t, s, v, img, icon, sw, sel, tag, go }], 标题, 说明)` | 设置行 | `sw` 开关、`sel` 勾选、`off` 不能点、`red` 危险、`pro` 设计提案 |
| `K.form(K.field({ label, value, on, err, hint, opts, area }))` | 表单 | 错误写在对应的框下面 |
| `K.moneyField({ label, value, on, err })` | 金额框 | 所有金额共用：读不懂的原样留着并报错；用 `K.fen(v)` 取分，用 `K.moneyErr(v)` 取原因。整数用 `K.whole`、`K.int` |
| `K.draft()` | 设置页的草稿 | 只记自己改过的项，其他现读；保存时只写 `keys(现在的值)`。`clash` 为真是两边都改过，`moved` 是别处改了哪几项。页面每次画之前调一次 `settle(现在的值)`，和最新的已经一样的项到此结束，以后不会再带回来。数组和对象按内容比较。用法见 `kit.js` 里的说明 |
| `K.review(this, o)`、`K.moved(this, o)` | 保存前的确认和核对 | 配合 `K.draft`：确认框、冲突核对、失败重试、日志都在里面，页面只写有哪些项、怎么读、怎么写。例子是「参数设置」和「管理员和登录安全」。`o.note(V)` 写保存后的影响，轮到保存时会再算一遍，和打开时看到的不一样就先不保存、要求再确认；`o.hit()` 返回 `[[名称, 笔数]]`，用来写出哪个数变了 |
| `role="dialog"` | 弹窗 | 焦点、Tab 转圈、背后不可操作、Esc 和还原焦点由 `page.js` 统一处理；正在提交时给 `K.sheet` 传 `lock`，Esc 就不关 |
| `Acct.bal()`、`Acct.bills()`、`Acct.check(kind, fen, n)` | 示例账户 | 余额、账单、额度只有这一份（`acct.js`），App、网页版、后台都从这里读；甲、乙两个示例品牌各有一份；不能付时返回原因 |
| `TopUp.make(分, 单号)`、`TopUp.get(单号)`、`TopUp.cap()`、`TopUp.why(单, 位置)` | 充值单和充值上限 | 只有这一份（`topup.js`），App、网页版、后台参数都从这里读，甲、乙分开。金额按整数分存；开单时才查上限；改金额时重读原单，已经不能改就停下说明；`TopUp.on()` 是充值开关；找不到单就说明，不用默认金额顶替。会改数据的几个都要排队，返回 Promise。零钱功能和充值都开着，`TopUp.on()` 才是真。为什么不能充值看 `TopUp.halt()`：`wallet` 零钱关着、`stop` 停用、`due` 到了停用时间；传入没保存的设置就是预览 |
| `Todo.rows()`、`Todo.end(行, 结果)`、`Todo.past()` | 后台充值待办 | 用户提交的充值单和固定示例排在一起（`topup-todo.js`），充值确认、数据概览、交易流水共用。按单号处理，同一笔只处理一次，同一流水号只用一次；存入后零钱、账单、进度一起变。`Todo.end` 要排队，返回 Promise，没办成是 `{ no: 原因 }`；实际到账和申请金额差一分也不能存入 |
| `PayPin.now()`、`PayPin.wrong()`、`PayPin.put('ok')` | 支付密码 | 还能试几次、锁没锁、还要等几分钟，只有这一份（`acct.js`）；每次重新读取，旧页面提交时也会停下 |
| `Auth` 的 `sendCode()`、`smsCode()`、`badCode()`；`Sms` | 短信验证码 | 注册、登录、找回、换手机号共用（`auth.js`）；换了手机号旧验证码作废。App 短信登录分两页，号码用 `Sms` 在当前标签页里传，不写进网址 |
| `Friend.check(k, from, to)`、`Friend.fields(k, u)` | 加好友规则 | 能不能通过群加好友，申请人和接收人都查（`friend.js`）；资料里显示什么是另一件事，只看返回的字段 |
| `Friend.agree(id)`、`Friend.addAll(k, 名单)` | 同意申请、批量直接添加 | 提交时再查一遍；批量有单次超限、小时限频、当日额度不足、处理中 |
| `Payout.act(单号, 看到的状态, 改成什么, { slip, from, why, note, sure }, 记进日志的原因, { who 点确认的人 })` | 提现单流转 | 要排队，返回 Promise。只允许：待审核 → 待打款或驳回，待打款 → 已打款或退回（`payout.js`）。轮到以后重新查权限、是不是同一个人、品牌、待查、原单、状态和流水号，再把单子、零钱、账单、日志一次写进去。结果：`{ ok }` 办成；`{ stop, now }` 单子变了；`{ dup }` 流水号已经记在这张单上，或正在这张单上待查；`{ wait }` 这张单正在待查；`{ no }` 不能办。除了 `ok` 都没有改动 |
| `Payout.holds()`、`Payout.waiting(单号)`、`Payout.hold(单号, 操作)`、`Payout.check(单号, 演示结果, 谁)` | 没收到结果的单 | 按品牌和单号存一份，所有窗口共用，关掉窗口也还在。待查的单谁都不能再办，只能用 `check` 按原单号查，`check` 只看不办。查清才放开；仍不明确就继续待查。打款查过没有记上的，流水号继续留着，换流水号或退回要带 `sure`（已核对银行流水） |
| `Payout.used(流水号, 打款账户, 单号)` | 流水号查重 | 同一品牌、同一打款账户，一个流水号只能记在一张单上，待查的也算。空格、大小写、全角不算不同 |
| `Payout.view(单号, 看什么, { who, end, live })` | 看收款资料 | 先记日志，记上了才显示。收款码先记「已申请」，图片真的回来再记「已查看」；失败、过期、换了人、没等到就离开各记各的，一次查看只有一个结果。日志只写尾号 |
| `Adm.other(谁)` | 排队后核对操作人 | 和现在的人不一样就返回一句话，这次不办 |
| `Adm.payouts()` | 提现待办的数量 | `a` 待审核、`p` 待打款、`z` 已结束、`n` 等处理。菜单、数据概览、提现页标签都用它，按品牌分开（`kit.js`） |
| `Adm.can('payout')`、`this.ask(k, { power, old })` | 后台资金权限 | 和[角色权限](../admin/AdmRoles.html)的表一致（`kit.js` 的 `POWER`）；打开和确认时都重新读。`old()` 返回一句话，表示内容已经变了，不执行 |
| `Adm.book(名称, 行)` | 后台资金页的列表 | 处理结果存一份，各标签页一致，甲、乙分开 |
| `Adm.log(做了什么, 对象, 说明)`、`this.ask(k, { log })` | 后台操作日志 | 写一条，[操作日志](../admin/AdmLogs.html)马上能按日期、操作人查到；甲、乙分开，只增不改 |
| `Recon.day(日期)`、`Recon.rec(日期)`、`Recon.confirm(日期, 说明)` | 资金对账 | 每天一份数字（`recon.js`）；同一品牌同一天只能确认一次 |
| `Sign.go()`、`Sign.pay(单号)`、`Sign.settle(单号, 到账)` | 签到和奖励 | App 和后台同一份记录（`checkin.js`）；记录单号就是入账单号，只入账一次 |
| `Chats.visible(k)`、`Chats.hidden(k)` | 群成员可见性 | 凡是列出成员名字的地方都用它：成员列表、搜索、通话选人和邀请、已读未读、红包选人（`chats.js`）；人数照常显示 |
| `Adm.name`、`Adm.sup` | 后台演示身份 | 只存一处（`kit.js`），页头、菜单、权限、操作记录都从这里取；提交时重新读 |
| `Page.turn(fn)`、`this.turn(fn, 办完)`、`ask` 的 `power` 或 `turn` | 几个窗口排队改 | 轮到了才执行 `fn`：重新读、核对、写，几项一次写进去（`page.js`）。`fn` 返回 `false` 或 `{ no: 原因 }` 就什么都不写。等结果时按钮写「处理中…」。只管同一个浏览器的几个窗口，正式系统要用服务端事务 |
| `Page.sample.of(Page.store)`、`Page.sample.later(fn, 毫秒)` | 示例品牌 | 甲、乙各存各的；过一会儿才有结果的操作用 `later`，结果记到发起时的品牌，不动现在的画面（`page.js`）。换品牌时这一页重新开始，没关的弹窗都关掉 |
| `Feat.get('transfer')`、`data-f="transfer"` | 功能开关 | 后台关掉后，带 `data-f` 的入口自动隐藏，直接打开页面显示「暂未开放」 |
| `K.btn(文字, 点击或网址, 样式)` | 按钮 | `primary` `tint` `plain` `danger` `text`，一屏一个主按钮 |
| `K.tag(文字, 类型)` `K.tip(文字, 类型)` | 标签、提醒条 | `ok` 绿、`wait` 黄、`bad` 红、`info` 蓝 |
| `K.state({ kind, icon, t, s, btns })` | 整块状态 | 空白、处理中、失败、成功；写清发生了什么、下一步做什么 |
| `K.steps([{ t, s, on, bad }])` `K.bar(百分比)` | 进度 | |
| `K.pin(值, 改动)` | 六位支付密码 | |
| `K.chips` `K.seg` `K.search` | 筛选、切换、搜索 | |
| `K.table(列, 行)` `K.ops([{ t, go, red }])` | 表格和行内操作 | 只用在网页版和后台 |
| `K.sheet(this, { title, body, foot })` | 弹层 | App 从底部弹出，网页版和后台居中 |
| `this.ask(名称, { title, text, ok, danger, need, bad })` | 确认和输入 | `bad` 返回错误文字时弹窗不关 |

## 现有能力、按品牌启用、设计提案

| 类别 | 怎么控制 | 默认 |
|---|---|---|
| 现有能力 | 直接显示 | 显示 |
| 按品牌启用 | `Feat.get('名称')`，由后台[功能开关](../admin/AdmFeatures.html)控制 | 看开关 |
| 仅设计提案 | 入口加 `data-p`，或 `K.cells` 的 `pro: 1` | 不显示 |

提案入口用总览页的「显示提案入口」或网址 `?proposal=1` 打开。提案没有核定，不要直接开工。
