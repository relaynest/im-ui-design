# 页面跳转和交互

## 主要流程

```text
登录    Login → Code → Main          短信登录
        LoginPwd → Main              密码登录
        Register / RegisterSms → SetProfile → Main
        LoginPwd → Recover → FaceCheck  忘记密码

聊天    Main → Chat / Group → ChatInfo / GroupInfo
        Chat → Call、SendLocation、Forward、FileView、FriendCard

红包    Chat / Group → SendPacket（填金额 → 输密码 → 已发出）→ Group
        点红包 → 拆开 → PacketDetail → Balance
转账    Chat → Transfer（填金额 → 输密码 → 等对方收款）→ Chat
        对方：ReceiveTransfer（收款或退回）

充值    Wallet → TopUp → TopUpPay（转账、传截图）→ TopUpPin（进度）
提现    Wallet → Withdraw（选收款资料 PayoutAccounts）→ WithdrawDone（进度、驳回后修改）
        后台：AdmWithdraw 审核 → 打款
实名    PaySettings → RealName → FaceCheck → SetPin

大字版  Settings / Me → Elder → ElderChat → ElderCall
        ElderContacts → ElderCall / ElderTransfer；ElderSettings → 返回普通版

网页版  WebLogin → WebChat ⇄ WebContacts / WebMoments / WebWallet / WebSettings
        WebChat → WebVoice / WebCall
        付款：填金额 → 核对收款人和金额 → 支付密码 → 提交中 → 结果；结果不明先查原来那笔

后台    AdmLogin → AdmHome → 左侧菜单进入各页
        AdmUsers → AdmUser；AdmGroups → AdmGroup；AdmTrades → AdmTrade；AdmPackets → AdmPacket
```

## 通用交互

| 操作 | 效果 |
|---|---|
| 底栏四项 | 直接切换页面，选中项变蓝色实心 |
| 顶栏返回 | 回到上一级，不是浏览器后退 |
| 长按会话行（电脑上点右键） | 底部弹出：标为未读、置顶、免打扰、删除 |
| 消息页右上角加号 | 弹出菜单，点空白处关闭 |
| 点一条文字消息 | 上方出现黑色操作条：复制、转发、收藏、引用、撤回或翻译 |
| 点语音条 | 波纹变红，表示正在播放；没听过的红点消失 |
| 按住说话 | 出现录音层；松开发送，滑到左边取消，滑到右边转成文字 |
| 输入框有文字 | 右侧加号变成「发送」；回车也能发送，输入法选字时的回车不会误发 |
| 引用 | 输入框上方出现引用条，点叉取消 |
| 点红包 | 弹出红包封面 → 点「启」→ 显示金额；卡片变成「已领取」 |
| 金额键盘 | 填了有效金额，按钮才能点；余额不够时提示去充值 |
| 支付密码 | 输满 6 位自动提交 |
| 删除、注销 | 先弹确认框，红色按钮 |
| 提示条 | 底部浮出，2.2 秒后消失 |
| 网页版输入 | 回车发送，Shift 加回车换行 |

「没有消息、断网、付款失败」这类状态在 [空白、断网等（6 种）](../app/EmptyStates.html)、[付款异常（9 种）](../app/PayStates.html)、[异常状态（5 种）](../web/WebStates.html) 里，点上面的标签切换。

## 管理后台：原来的入口现在在哪里

菜单分六类，只显示现在这个岗位能办的。平时用不上的收在同一类的「更多」里。系统管理员的「系统设置」排在首页下面，先列第三方服务和线路配置；其他岗位没有这一类，顺序不变。原来的网址都还能打开。可用宽度不超过 860 时（窗口窄，或者浏览器放大以后），菜单收成顶部一条，点「全部菜单」展开，正文用整个宽度。

| 原来 | 现在 | 谁能看到 |
|---|---|---|
| 数据概览 | 首页（搜索、等你处理的事）；统计图在「运营管理 → 更多 → 数据统计」 | 首页都有；统计：运营、系统管理员、财务主管 |
| 用户 → 用户管理、用户详情 | 用户管理 → 用户，点一行在旁边展开；「打开完整详情」进原来的整页 | 都有，资金岗位看不到手机号 |
| 用户 → 新增和导入、实名审核、反馈和申诉 | 用户管理，名字不变 | 客服、系统管理员 |
| 用户 → 封禁列表 | 用户管理 → 封禁记录 | 客服、系统管理员 |
| 系统 → 查询审计 | 用户管理 → 查聊天记录 | 客服、系统管理员 |
| 内容 → 举报处理、动态审核 | 用户管理，名字不变 | 客服、系统管理员 |
| 用户 → 群组管理 | 群聊管理 → 群聊 | 客服、系统管理员 |
| 用户 → 群好友权限 | 群聊管理 → 群内加好友权限，只有启用的品牌有 | 系统管理员 |
| 内容 → 敏感词 | 群聊管理 → 敏感词 | 客服、系统管理员 |
| （原来无直达入口） | 财务管理 → 人工充值，也可以从用户旁边点 | 财务主管、财务 |
| 资金 → 充值确认 | 财务管理 → 充值审核 | 财务主管、财务 |
| 资金 → 提现打款、交易流水 | 财务管理，名字不变 | 提现：财务主管、财务；流水再加系统管理员 |
| 资金 → 人工调账 | 财务管理 → 资金调整 | 财务主管、财务 |
| 资金 → 红包和转账额度 | 财务管理 → 额度设置 | 财务主管能改，财务和系统管理员能看 |
| 资金 → 资金对账、冻结记录、收付款账户、红包管理、风控规则 | 财务管理 → 更多（冻结记录改叫冻结申请） | 财务岗位 |
| 用户 → 邀请码 | 运营管理 → 邀请码 | 运营、系统管理员 |
| 运营 → 系统通知、签到、工作台应用、版本更新、服务号 | 运营管理，名字不变。签到先看到记录，规则在旁边的标签 | 运营、系统管理员；签到再加财务 |
| 系统 → 第三方和诊断 | 系统设置 → 第三方服务 | 系统管理员 |
| 系统 → 网络线路 | 系统设置 → 线路配置 | 系统管理员 |
| 系统 → 参数设置 | 系统设置 → 更多 → 注册和参数，分注册与邀请、钱包、登录安全、实名四组 | 系统管理员 |
| 系统 → 功能开关和品牌、管理员和登录安全、角色权限、操作日志 | 系统设置 → 更多，名字不变 | 系统管理员；自己的操作日志从右上角头像进 |

### 群管理员在哪里任免

| 事情 | 在哪里 | 谁能办 |
|---|---|---|
| 看谁是群管理员 | 后台[群聊](../admin/AdmGroups.html)的侧栏和完整详情，写在成员名字旁边，只能看 | 客服、系统管理员 |
| 设为管理员、取消管理员 | App [群成员](../app/Members.html?c=hike)、[群管理](../app/GroupAdmin.html?c=hike)，网页版群资料的成员菜单 | 只有这个群的群主 |
| 转让群主 | App 和网页版的成员菜单；后台群的完整详情 | 群主；客服、系统管理员。这是换群主，不是设管理员 |

后台没有任免群管理员的入口，这里没有新增。要不要给后台这项权限，等业务确认。

带单号的跳转都用 `Adm.to(页面, 参数, 回来的网址)`，回来用 `Adm.here()`；目标页打开时核对品牌和编号，找不到就说找不到，不拿别的记录顶替。

## 每一页能去哪里

这一部分由 `node tools/build.js` 生成。底栏和左侧菜单能到的页面不重复写。

### App

| 页面 | 状态 | 能去的页面 |
|---|---|---|
| [首次打开 · 隐私弹窗](../app/FirstLaunch.html) | 现有能力 | [密码登录](../app/LoginPwd.html)、[设置资料](../app/SetProfile.html) |
| [短信登录](../app/Login.html) | 现有能力 | [密码登录](../app/LoginPwd.html)、[设置资料](../app/SetProfile.html)、[首次打开 · 隐私弹窗](../app/FirstLaunch.html)、[输入验证码](../app/Code.html)、[注册 · 短信验证码](../app/RegisterSms.html)、[注册（跟随后台设置）](../app/Register.html)、[找回账号](../app/Recover.html) |
| [输入验证码](../app/Code.html) | 现有能力 | [密码登录](../app/LoginPwd.html)、[设置资料](../app/SetProfile.html)、[消息](../app/Main.html)、[短信登录](../app/Login.html) |
| [密码登录](../app/LoginPwd.html) | 现有能力 | [设置资料](../app/SetProfile.html)、[首次打开 · 隐私弹窗](../app/FirstLaunch.html)、[消息](../app/Main.html)、[找回账号](../app/Recover.html)、[帮助与反馈](../app/Help.html)、[注册 · 短信验证码](../app/RegisterSms.html)、[注册（跟随后台设置）](../app/Register.html)、[短信登录](../app/Login.html) |
| [注册（跟随后台设置）](../app/Register.html) | 现有能力 | [密码登录](../app/LoginPwd.html)、[设置资料](../app/SetProfile.html)、[短信登录](../app/Login.html) |
| [注册 · 短信验证码](../app/RegisterSms.html) | 现有能力 | [密码登录](../app/LoginPwd.html)、[设置资料](../app/SetProfile.html)、[短信登录](../app/Login.html) |
| [设置资料](../app/SetProfile.html) | 现有能力 | [输入验证码](../app/Code.html)、[消息](../app/Main.html) |
| [找回账号](../app/Recover.html) | 现有能力 | [密码登录](../app/LoginPwd.html)、[设置资料](../app/SetProfile.html)、[帮助与反馈](../app/Help.html) |
| [协议](../app/Agreement.html) | 现有能力 | [设置](../app/Settings.html) |
| [确认登录 · 扫码和新设备](../app/ConfirmLogin.html) | 现有能力 | [密码登录](../app/LoginPwd.html)、[设置资料](../app/SetProfile.html)、[消息](../app/Main.html)、[登录过的设备](../app/Devices.html)、[登录密码](../app/ChangePwd.html)、[扫一扫](../app/Scan.html) |
| [消息](../app/Main.html) | 现有能力 | [扫一扫](../app/Scan.html)、[搜索](../app/Search.html)、[线路与网络](../app/NetLines.html)、[发起群聊、邀请进群](../app/NewGroup.html)、[添加朋友](../app/AddFriend.html)、[我的收款码](../app/ReceiveCode.html) |
| [单聊](../app/Chat.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[发送位置](../app/SendLocation.html)、[发红包](../app/SendPacket.html)、[转账](../app/Transfer.html)、[红包详情](../app/PacketDetail.html)、[搜索](../app/Search.html) |
| [单聊 · 按住说话](../app/ChatVoice.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[发送位置](../app/SendLocation.html)、[发红包](../app/SendPacket.html)、[转账](../app/Transfer.html)、[红包详情](../app/PacketDetail.html)、[搜索](../app/Search.html) |
| [单聊 · 更多功能](../app/ChatMore.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[发送位置](../app/SendLocation.html)、[发红包](../app/SendPacket.html)、[转账](../app/Transfer.html)、[红包详情](../app/PacketDetail.html)、[搜索](../app/Search.html) |
| [单聊 · 拆红包](../app/ChatPacket.html) | 按品牌启用 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[发送位置](../app/SendLocation.html)、[发红包](../app/SendPacket.html)、[转账](../app/Transfer.html)、[红包详情](../app/PacketDetail.html)、[搜索](../app/Search.html) |
| [群聊](../app/Group.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[发送位置](../app/SendLocation.html)、[发红包](../app/SendPacket.html)、[转账](../app/Transfer.html)、[红包详情](../app/PacketDetail.html)、[搜索](../app/Search.html) |
| [搜索](../app/Search.html) | 现有能力 | [好友资料](../app/FriendCard.html)、[消息](../app/Main.html) |
| [聊天设置](../app/ChatInfo.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[发起群聊、邀请进群](../app/NewGroup.html)、[照片视频和文件](../app/Media.html)、[备注和分组](../app/Remark.html)、[投诉](../app/Report.html) |
| [转发](../app/Forward.html) | 现有能力 | [单聊](../app/Chat.html) |
| [照片视频和文件](../app/Media.html) | 现有能力 | [聊天设置](../app/ChatInfo.html)、[看图片](../app/Viewer.html)、[文件](../app/FileView.html) |
| [看图片](../app/Viewer.html) | 现有能力 | [照片视频和文件](../app/Media.html)、[转发](../app/Forward.html) |
| [文件](../app/FileView.html) | 现有能力 | [照片视频和文件](../app/Media.html)、[转发](../app/Forward.html) |
| [发送位置](../app/SendLocation.html) | 现有能力 | [单聊](../app/Chat.html) |
| [空白、断网等（6 种）](../app/EmptyStates.html) | 现有能力 | [消息](../app/Main.html)、[添加朋友](../app/AddFriend.html)、[扫一扫](../app/Scan.html)、[设置](../app/Settings.html)、[密码登录](../app/LoginPwd.html)、[找回账号](../app/Recover.html)、[发红包](../app/SendPacket.html)、[钱包](../app/Wallet.html)、[帮助与反馈](../app/Help.html)、[关于](../app/About.html) |
| [语音通话](../app/VoiceCall.html) | 现有能力 | 底栏或菜单 |
| [视频通话](../app/Call.html) | 现有能力 | 底栏或菜单 |
| [来电](../app/Incoming.html) | 现有能力 | [语音通话](../app/VoiceCall.html) |
| [通讯录](../app/Contacts.html) | 现有能力 | [添加朋友](../app/AddFriend.html)、[好友资料](../app/FriendCard.html)、[新的朋友](../app/NewFriends.html)、[群聊](../app/Group.html)、[好友分组](../app/Tags.html)、[服务号](../app/Services.html) |
| [新的朋友](../app/NewFriends.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[通讯录](../app/Contacts.html)、[添加朋友](../app/AddFriend.html) |
| [添加朋友](../app/AddFriend.html) | 现有能力 | [消息](../app/Main.html)、[扫一扫](../app/Scan.html)、[手机联系人](../app/PhoneContacts.html)、[面对面建群](../app/FaceGroup.html)、[好友资料](../app/FriendCard.html) |
| [好友资料](../app/FriendCard.html) | 现有能力 | [通讯录](../app/Contacts.html)、[搜索](../app/Search.html)、[转发](../app/Forward.html)、[投诉](../app/Report.html)、[语音通话](../app/VoiceCall.html)、[视频通话](../app/Call.html)、[备注和分组](../app/Remark.html)、[朋友动态](../app/Moments.html) |
| [备注和分组](../app/Remark.html) | 现有能力 | [好友资料](../app/FriendCard.html)、[聊天设置](../app/ChatInfo.html)、[好友分组](../app/Tags.html) |
| [好友分组](../app/Tags.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[通讯录](../app/Contacts.html) |
| [手机联系人](../app/PhoneContacts.html) | 现有能力 | [添加朋友](../app/AddFriend.html) |
| [扫一扫](../app/Scan.html) | 现有能力 | [消息](../app/Main.html)、[我的二维码](../app/MyQR.html) |
| [投诉](../app/Report.html) | 现有能力 | [聊天设置](../app/ChatInfo.html)、[单聊](../app/Chat.html) |
| [服务号](../app/Services.html) | 仅设计提案 | [通讯录](../app/Contacts.html)、[支付助手](../app/ServiceChat.html)、[帮助与反馈](../app/Help.html) |
| [支付助手](../app/ServiceChat.html) | 按品牌启用 | [消息](../app/Main.html)、[收款](../app/ReceiveTransfer.html)、[账单详情](../app/BillDetail.html) |
| [面对面建群](../app/FaceGroup.html) | 仅设计提案 | [添加朋友](../app/AddFriend.html)、[群聊](../app/Group.html) |
| [发起群聊、邀请进群](../app/NewGroup.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[群聊](../app/Group.html)、[群设置](../app/GroupInfo.html) |
| [群设置](../app/GroupInfo.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[群二维码](../app/GroupQR.html) |
| [群成员和禁言](../app/Members.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[群设置](../app/GroupInfo.html) |
| [群公告](../app/GroupNotice.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html) |
| [群二维码](../app/GroupQR.html) | 现有能力 | [群设置](../app/GroupInfo.html) |
| [群管理](../app/GroupAdmin.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[群设置](../app/GroupInfo.html)、[群成员和禁言](../app/Members.html) |
| [发现](../app/Discover.html) | 现有能力 | [搜索](../app/Search.html)、[朋友动态](../app/Moments.html)、[扫一扫](../app/Scan.html)、[服务号](../app/Services.html)、[签到](../app/CheckIn.html)、[工作台](../app/Workbench.html) |
| [签到](../app/CheckIn.html) | 按品牌启用 | [实名认证](../app/RealName.html)、[发现](../app/Discover.html)、[账单详情](../app/BillDetail.html) |
| [工作台](../app/Workbench.html) | 按品牌启用 | [发现](../app/Discover.html) |
| [生活服务](../app/LifeServices.html) | 仅设计提案 | [发现](../app/Discover.html) |
| [朋友动态](../app/Moments.html) | 仅设计提案 | [发现](../app/Discover.html)、[发动态](../app/PostMoment.html)、[动态详情](../app/MomentDetail.html) |
| [发动态](../app/PostMoment.html) | 仅设计提案 | [朋友动态](../app/Moments.html)、[转发](../app/Forward.html) |
| [动态详情](../app/MomentDetail.html) | 仅设计提案 | [朋友动态](../app/Moments.html)、[看图片](../app/Viewer.html) |
| [我的动态](../app/MyMoments.html) | 仅设计提案 | [我](../app/Me.html)、[发动态](../app/PostMoment.html) |
| [钱包](../app/Wallet.html) | 按品牌启用 | [我](../app/Me.html)、[账单](../app/Bills.html)、[零钱](../app/Balance.html)、[充值](../app/TopUp.html)、[提现](../app/Withdraw.html)、[我的收款码](../app/ReceiveCode.html)、[转账](../app/Transfer.html)、[发红包](../app/SendPacket.html)、[银行卡](../app/Cards.html)、[支付安全](../app/PaySettings.html)、[充值 · 转账和上传凭证](../app/TopUpPay.html)、[充值 · 进度](../app/TopUpPin.html)、[帮助与反馈](../app/Help.html)、[账单详情](../app/BillDetail.html) |
| [零钱](../app/Balance.html) | 按品牌启用 | [钱包](../app/Wallet.html)、[账单](../app/Bills.html)、[充值](../app/TopUp.html)、[提现](../app/Withdraw.html)、[帮助与反馈](../app/Help.html)、[充值 · 转账和上传凭证](../app/TopUpPay.html)、[充值 · 进度](../app/TopUpPin.html) |
| [充值](../app/TopUp.html) | 按品牌启用 | [钱包](../app/Wallet.html)、[充值 · 转账和上传凭证](../app/TopUpPay.html)、[充值 · 进度](../app/TopUpPin.html)、[账单](../app/Bills.html)、[帮助与反馈](../app/Help.html) |
| [充值 · 转账和上传凭证](../app/TopUpPay.html) | 按品牌启用 | [充值](../app/TopUp.html)、[充值 · 进度](../app/TopUpPin.html)、[账单](../app/Bills.html)、[帮助与反馈](../app/Help.html)、[钱包](../app/Wallet.html) |
| [充值 · 进度](../app/TopUpPin.html) | 按品牌启用 | [钱包](../app/Wallet.html)、[帮助与反馈](../app/Help.html)、[充值](../app/TopUp.html)、[充值 · 转账和上传凭证](../app/TopUpPay.html)、[账单](../app/Bills.html)、[账单详情](../app/BillDetail.html) |
| [提现](../app/Withdraw.html) | 按品牌启用 | [充值](../app/TopUp.html)、[充值 · 转账和上传凭证](../app/TopUpPay.html)、[充值 · 进度](../app/TopUpPin.html)、[账单](../app/Bills.html)、[帮助与反馈](../app/Help.html)、[提现进度](../app/WithdrawDone.html)、[钱包](../app/Wallet.html)、[提现收款资料](../app/PayoutAccounts.html)、[忘记支付密码](../app/ForgotPin.html) |
| [提现进度](../app/WithdrawDone.html) | 按品牌启用 | [钱包](../app/Wallet.html)、[提现](../app/Withdraw.html)、[提现收款资料](../app/PayoutAccounts.html) |
| [提现收款资料](../app/PayoutAccounts.html) | 按品牌启用 | [添加银行卡](../app/AddCard.html)、[提现](../app/Withdraw.html)、[钱包](../app/Wallet.html)、[银行卡](../app/Cards.html)、[我的收款码](../app/ReceiveCode.html) |
| [银行卡](../app/Cards.html) | 按品牌启用 | [钱包](../app/Wallet.html)、[添加银行卡](../app/AddCard.html) |
| [添加银行卡](../app/AddCard.html) | 按品牌启用 | [银行卡](../app/Cards.html) |
| [转账](../app/Transfer.html) | 按品牌启用 | [充值](../app/TopUp.html)、[设置支付密码](../app/SetPin.html)、[忘记支付密码](../app/ForgotPin.html) |
| [转账 · 支付密码](../app/TransferPin.html) | 按品牌启用 | [充值](../app/TopUp.html)、[设置支付密码](../app/SetPin.html)、[忘记支付密码](../app/ForgotPin.html) |
| [转账 · 完成](../app/TransferDone.html) | 按品牌启用 | [充值](../app/TopUp.html)、[设置支付密码](../app/SetPin.html)、[忘记支付密码](../app/ForgotPin.html) |
| [收款](../app/ReceiveTransfer.html) | 按品牌启用 | [单聊](../app/Chat.html) |
| [发红包](../app/SendPacket.html) | 按品牌启用 | [充值](../app/TopUp.html)、[设置支付密码](../app/SetPin.html)、[忘记支付密码](../app/ForgotPin.html)、[红包详情](../app/PacketDetail.html) |
| [红包详情](../app/PacketDetail.html) | 按品牌启用 | [群聊](../app/Group.html)、[账单](../app/Bills.html)、[零钱](../app/Balance.html) |
| [我的收款码](../app/ReceiveCode.html) | 按品牌启用 | [钱包](../app/Wallet.html)、[账单](../app/Bills.html) |
| [账单](../app/Bills.html) | 按品牌启用 | [钱包](../app/Wallet.html)、[账单详情](../app/BillDetail.html) |
| [账单详情](../app/BillDetail.html) | 按品牌启用 | [搜索](../app/Search.html)、[帮助与反馈](../app/Help.html)、[充值 · 进度](../app/TopUpPin.html)、[钱包](../app/Wallet.html)、[账单](../app/Bills.html) |
| [付款异常（9 种）](../app/PayStates.html) | 按品牌启用 | [充值](../app/TopUp.html)、[转账](../app/Transfer.html)、[转账 · 支付密码](../app/TransferPin.html)、[忘记支付密码](../app/ForgotPin.html)、[钱包](../app/Wallet.html)、[设置支付密码](../app/SetPin.html)、[单聊](../app/Chat.html)、[支付安全](../app/PaySettings.html)、[实名认证](../app/RealName.html) |
| [支付安全](../app/PaySettings.html) | 按品牌启用 | [钱包](../app/Wallet.html)、[实名认证](../app/RealName.html)、[设置支付密码](../app/SetPin.html)、[忘记支付密码](../app/ForgotPin.html)、[提现收款资料](../app/PayoutAccounts.html)、[冻结零钱](../app/FreezeWallet.html) |
| [设置支付密码](../app/SetPin.html) | 按品牌启用 | [支付安全](../app/PaySettings.html) |
| [忘记支付密码](../app/ForgotPin.html) | 按品牌启用 | [支付安全](../app/PaySettings.html)、[设置支付密码](../app/SetPin.html)、[帮助与反馈](../app/Help.html) |
| [实名认证](../app/RealName.html) | 按品牌启用 | [支付安全](../app/PaySettings.html)、[钱包](../app/Wallet.html)、[帮助与反馈](../app/Help.html) |
| [冻结零钱](../app/FreezeWallet.html) | 仅设计提案 | [支付安全](../app/PaySettings.html)、[刷脸确认](../app/FaceCheck.html) |
| [刷脸确认](../app/FaceCheck.html) | 仅设计提案 | [支付安全](../app/PaySettings.html)、[设置支付密码](../app/SetPin.html) |
| [付款码](../app/PayCode.html) | 暂缓 | [钱包](../app/Wallet.html)、[我的收款码](../app/ReceiveCode.html) |
| [我](../app/Me.html) | 现有能力 | [个人信息](../app/MyInfo.html)、[我的二维码](../app/MyQR.html)、[我的收款码](../app/ReceiveCode.html)、[钱包](../app/Wallet.html)、[我的动态](../app/MyMoments.html)、[邀请朋友](../app/Invite.html)、[收藏](../app/Favorites.html)、[表情](../app/Stickers.html)、[大字版 · 消息](../app/Elder.html)、[账号与安全](../app/Security.html)、[设置](../app/Settings.html) |
| [个人信息](../app/MyInfo.html) | 现有能力 | [我](../app/Me.html)、[我的二维码](../app/MyQR.html) |
| [我的二维码](../app/MyQR.html) | 现有能力 | [我](../app/Me.html)、[扫一扫](../app/Scan.html) |
| [设置](../app/Settings.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[我](../app/Me.html)、[账号与安全](../app/Security.html)、[隐私](../app/Privacy.html)、[支付安全](../app/PaySettings.html)、[消息通知](../app/Notify.html)、[线路与网络](../app/NetLines.html)、[字体大小](../app/FontSize.html)、[聊天背景](../app/ChatBg.html)、[大字版 · 消息](../app/Elder.html)、[存储空间](../app/Storage.html)、[帮助与反馈](../app/Help.html)、[关于](../app/About.html)、[密码登录](../app/LoginPwd.html)、[短信登录](../app/Login.html) |
| [线路与网络](../app/NetLines.html) | 现有能力 | [设置](../app/Settings.html) |
| [字体大小](../app/FontSize.html) | 现有能力 | [设置](../app/Settings.html) |
| [聊天背景](../app/ChatBg.html) | 现有能力 | [消息](../app/Main.html)、[看图片](../app/Viewer.html)、[好友资料](../app/FriendCard.html)、[账单详情](../app/BillDetail.html)、[收款](../app/ReceiveTransfer.html)、[文件](../app/FileView.html)、[设置](../app/Settings.html) |
| [消息通知](../app/Notify.html) | 现有能力 | [设置](../app/Settings.html)、[好友分组](../app/Tags.html) |
| [隐私](../app/Privacy.html) | 现有能力 | [设置](../app/Settings.html)、[转发](../app/Forward.html)、[黑名单](../app/Blacklist.html) |
| [账号与安全](../app/Security.html) | 现有能力 | [设置](../app/Settings.html)、[换手机号](../app/ChangePhone.html)、[登录密码](../app/ChangePwd.html)、[转发](../app/Forward.html)、[登录过的设备](../app/Devices.html)、[注销账号](../app/CloseAccount.html)、[密码登录](../app/LoginPwd.html) |
| [登录过的设备](../app/Devices.html) | 现有能力 | [账号与安全](../app/Security.html) |
| [换手机号](../app/ChangePhone.html) | 现有能力 | [密码登录](../app/LoginPwd.html)、[设置资料](../app/SetProfile.html)、[账号与安全](../app/Security.html) |
| [登录密码](../app/ChangePwd.html) | 现有能力 | [账号与安全](../app/Security.html)、[找回账号](../app/Recover.html) |
| [黑名单](../app/Blacklist.html) | 现有能力 | [隐私](../app/Privacy.html) |
| [存储空间](../app/Storage.html) | 现有能力 | [设置](../app/Settings.html)、[照片视频和文件](../app/Media.html) |
| [收藏](../app/Favorites.html) | 现有能力 | [我](../app/Me.html)、[新建笔记](../app/NoteEdit.html) |
| [表情](../app/Stickers.html) | 现有能力 | [我](../app/Me.html) |
| [新建笔记](../app/NoteEdit.html) | 仅设计提案 | [收藏](../app/Favorites.html) |
| [邀请朋友](../app/Invite.html) | 现有能力 | [我](../app/Me.html) |
| [帮助与反馈](../app/Help.html) | 现有能力 | [设置](../app/Settings.html)、[充值](../app/TopUp.html)、[充值 · 转账和上传凭证](../app/TopUpPay.html)、[充值 · 进度](../app/TopUpPin.html)、[账单](../app/Bills.html) |
| [关于](../app/About.html) | 现有能力 | [设置](../app/Settings.html)、[协议](../app/Agreement.html) |
| [注销账号](../app/CloseAccount.html) | 现有能力 | [账号与安全](../app/Security.html)、[提现](../app/Withdraw.html) |
| [大字版 · 消息](../app/Elder.html) | 仅设计提案 | [大字版 · 联系人](../app/ElderContacts.html)、[大字版 · 聊天](../app/ElderChat.html) |
| [大字版 · 聊天](../app/ElderChat.html) | 仅设计提案 | [大字版 · 消息](../app/Elder.html)、[大字版 · 通话](../app/ElderCall.html)、[大字版 · 转账核对](../app/ElderTransfer.html) |
| [大字版 · 联系人](../app/ElderContacts.html) | 仅设计提案 | [大字版 · 转账核对](../app/ElderTransfer.html)、[大字版 · 通话](../app/ElderCall.html)、[大字版 · 聊天](../app/ElderChat.html)、[大字版 · 消息](../app/Elder.html) |
| [大字版 · 通话](../app/ElderCall.html) | 仅设计提案 | [大字版 · 聊天](../app/ElderChat.html) |
| [大字版 · 转账核对](../app/ElderTransfer.html) | 仅设计提案 | [大字版 · 聊天](../app/ElderChat.html) |
| [大字版 · 设置](../app/ElderSettings.html) | 仅设计提案 | [大字版 · 通话](../app/ElderCall.html)、[消息](../app/Main.html) |

### 网页版

| 页面 | 状态 | 能去的页面 |
|---|---|---|
| [登录](../web/WebLogin.html) | 现有能力 | [聊天](../web/WebChat.html)、[注册（跟随后台设置）](../web/WebRegister.html) |
| [注册（跟随后台设置）](../web/WebRegister.html) | 现有能力 | [登录](../web/WebLogin.html)、[聊天](../web/WebChat.html) |
| [注册 · 短信验证码](../web/WebRegisterSms.html) | 现有能力 | [登录](../web/WebLogin.html)、[聊天](../web/WebChat.html) |
| [聊天](../web/WebChat.html) | 现有能力 | [账单](../web/WebBills.html)、[钱包](../web/WebWallet.html)、[通讯录、发起群聊、好友分组](../web/WebContacts.html) |
| [通讯录、发起群聊、好友分组](../web/WebContacts.html) | 现有能力 | [聊天](../web/WebChat.html)、[账单](../web/WebBills.html)、[群发助手](../web/WebBroadcast.html)、[语音通话](../web/WebVoice.html)、[多人视频通话](../web/WebCall.html) |
| [群发助手](../web/WebBroadcast.html) | 按品牌启用 | [通讯录、发起群聊、好友分组](../web/WebContacts.html) |
| [语音通话](../web/WebVoice.html) | 现有能力 | [聊天](../web/WebChat.html)、[多人视频通话](../web/WebCall.html) |
| [多人视频通话](../web/WebCall.html) | 现有能力 | [聊天](../web/WebChat.html) |
| [异常状态（5 种）](../web/WebStates.html) | 现有能力 | [聊天](../web/WebChat.html)、[登录](../web/WebLogin.html) |
| [发红包 · 核对付款](../web/WebPay.html) | 按品牌启用 | [聊天](../web/WebChat.html)、[账单](../web/WebBills.html)、[钱包](../web/WebWallet.html)、[通讯录、发起群聊、好友分组](../web/WebContacts.html) |
| [钱包](../web/WebWallet.html) | 按品牌启用 | [账单](../web/WebBills.html) |
| [账单](../web/WebBills.html) | 按品牌启用 | [钱包](../web/WebWallet.html) |
| [设置](../web/WebSettings.html) | 现有能力 | 底栏或菜单 |
| [动态](../web/WebMoments.html) | 仅设计提案 | 底栏或菜单 |

### 管理后台

| 页面 | 状态 | 能去的页面 |
|---|---|---|
| [登录 · 验证码和二次验证](../admin/AdmLogin.html) | 现有能力 | [首页（搜索、待办）](../admin/AdmHome.html) |
| [首页（搜索、待办）](../admin/AdmHome.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [用户列表和详情](../admin/AdmUsers.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html)、[新增和导入用户](../admin/AdmImport.html) |
| [用户详情](../admin/AdmUser.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [新增和导入用户](../admin/AdmImport.html) | 现有能力 | [用户列表和详情](../admin/AdmUsers.html) |
| [封禁记录](../admin/AdmBans.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [群内加好友权限](../admin/AdmFriend.html) | 按品牌启用 | [用户列表和详情](../admin/AdmUsers.html) |
| [实名审核](../admin/AdmKyc.html) | 按品牌启用 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [群聊列表和详情](../admin/AdmGroups.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[交易流水](../admin/AdmTrades.html)、[首页（搜索、待办）](../admin/AdmHome.html) |
| [群详情](../admin/AdmGroup.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html)、[首页（搜索、待办）](../admin/AdmHome.html) |
| [邀请码](../admin/AdmInvite.html) | 现有能力 | [注册和参数（含注册方式、钱包、登录安全、实名）](../admin/AdmSettings.html) |
| [反馈和申诉](../admin/AdmFeedback.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [举报处理](../admin/AdmReports.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [动态审核](../admin/AdmMoments.html) | 仅设计提案 | 底栏或菜单 |
| [敏感词](../admin/AdmWords.html) | 现有能力 | 底栏或菜单 |
| [人工充值](../admin/AdmRecharge.html) | 按品牌启用 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [充值审核](../admin/AdmTopup.html) | 按品牌启用 | [提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [提现 · 审核](../admin/AdmWithdraw.html) | 按品牌启用 | [充值审核](../admin/AdmTopup.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [提现 · 打款](../admin/AdmPayout.html) | 按品牌启用 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [资金调整](../admin/AdmAdjust.html) | 按品牌启用 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [资金对账](../admin/AdmFunds.html) | 按品牌启用 | [操作日志](../admin/AdmLogs.html)、[收付款账户](../admin/AdmAccounts.html) |
| [收付款账户](../admin/AdmAccounts.html) | 按品牌启用 | 底栏或菜单 |
| [交易流水](../admin/AdmTrades.html) | 按品牌启用 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[首页（搜索、待办）](../admin/AdmHome.html) |
| [交易详情](../admin/AdmTrade.html) | 按品牌启用 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html)、[首页（搜索、待办）](../admin/AdmHome.html) |
| [红包管理](../admin/AdmPackets.html) | 按品牌启用 | 底栏或菜单 |
| [红包领取明细](../admin/AdmPacket.html) | 按品牌启用 | [红包管理](../admin/AdmPackets.html) |
| [冻结申请](../admin/AdmFreeze.html) | 按品牌启用 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [额度设置（红包、转账、短时频率、退回）](../admin/AdmLimits.html) | 按品牌启用 | [首页（搜索、待办）](../admin/AdmHome.html) |
| [风控规则](../admin/AdmRisk.html) | 仅设计提案 | 底栏或菜单 |
| [系统通知](../admin/AdmNotice.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html) |
| [数据统计](../admin/AdmStats.html) | 现有能力 | 底栏或菜单 |
| [签到记录和规则](../admin/AdmCheckin.html) | 按品牌启用 | 底栏或菜单 |
| [工作台应用](../admin/AdmApps.html) | 按品牌启用 | [功能开关和品牌](../admin/AdmFeatures.html) |
| [服务号](../admin/AdmServices.html) | 仅设计提案 | 底栏或菜单 |
| [版本更新](../admin/AdmVersion.html) | 现有能力 | 底栏或菜单 |
| [功能开关和品牌](../admin/AdmFeatures.html) | 现有能力 | [版本更新](../admin/AdmVersion.html) |
| [角色权限](../admin/AdmRoles.html) | 现有能力 | [管理员和登录安全](../admin/AdmAdmins.html) |
| [管理员和登录安全](../admin/AdmAdmins.html) | 现有能力 | [角色权限](../admin/AdmRoles.html)、[查聊天记录 · 密码重置记录](../admin/AdmAudit.html) |
| [查聊天记录 · 密码重置记录](../admin/AdmAudit.html) | 现有能力 | [充值审核](../admin/AdmTopup.html)、[提现 · 审核](../admin/AdmWithdraw.html)、[人工充值](../admin/AdmRecharge.html)、[交易详情](../admin/AdmTrade.html)、[冻结申请](../admin/AdmFreeze.html)、[资金对账](../admin/AdmFunds.html)、[签到记录和规则](../admin/AdmCheckin.html)、[反馈和申诉](../admin/AdmFeedback.html)、[举报处理](../admin/AdmReports.html)、[实名审核](../admin/AdmKyc.html)、[第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html)、[用户列表和详情](../admin/AdmUsers.html)、[群聊列表和详情](../admin/AdmGroups.html)、[交易流水](../admin/AdmTrades.html) |
| [线路配置](../admin/AdmLines.html) | 现有能力 | 底栏或菜单 |
| [第三方服务（含诊断、网页版性能）](../admin/AdmHealth.html) | 现有能力 | 底栏或菜单 |
| [操作日志](../admin/AdmLogs.html) | 现有能力 | 底栏或菜单 |
| [注册和参数（含注册方式、钱包、登录安全、实名）](../admin/AdmSettings.html) | 现有能力 | [功能开关和品牌](../admin/AdmFeatures.html)、[额度设置（红包、转账、短时频率、退回）](../admin/AdmLimits.html)、[风控规则](../admin/AdmRisk.html)、[管理员和登录安全](../admin/AdmAdmins.html) |
