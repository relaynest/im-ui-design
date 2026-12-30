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
提现    Wallet → Withdraw → WithdrawDone（进度）
实名    PaySettings → RealName → FaceCheck → SetPin

大字版  Settings / Me → Elder → ElderChat → Call

网页版  WebLogin → WebChat ⇄ WebContacts / WebMoments / WebWallet / WebSettings
        WebChat → WebVoice / WebCall；网页版付款要在手机上确认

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

「没有消息、断网、付款失败」这类状态在 [空白、断网等（6 种）](../app/EmptyStates.html)、[付款异常（7 种）](../app/PayStates.html)、[异常状态（5 种）](../web/WebStates.html) 里，点上面的标签切换。

## 每一页能去哪里

括号里是触发跳转的文字或按钮。没写括号的，是在数据或弹窗里跳转。

### App

| 页面 | 能去的页面 |
|---|---|
| [消息](../app/Main.html) | [扫一扫](../app/Scan.html)（扫一扫）；[搜索](../app/Search.html)（搜索联系人、群聊、聊天记录）；[通讯录](../app/Contacts.html)（通讯录）；[发现](../app/Discover.html)（发现）；[我](../app/Me.html)（我）；[单聊](../app/Chat.html)（妈妈）；[群聊](../app/Group.html)（爸爸：元旦几点到家？）；[发起群聊](../app/NewGroup.html)（发起群聊）；[添加朋友](../app/AddFriend.html)（添加朋友）；[付款码](../app/PayCode.html)（收付款） |
| [单聊](../app/Chat.html) | [消息](../app/Main.html)（返回消息列表）；[视频通话](../app/Call.html)（视频通话）；[聊天设置](../app/ChatInfo.html)（聊天设置）；[转发](../app/Forward.html)（转发）；[账单详情](../app/BillDetail.html)（¥ 200.00）；[收款](../app/ReceiveTransfer.html)（¥ 132.00）；[文件](../app/FileView.html)（元旦排班表.xlsx）；[好友资料](../app/FriendCard.html)（何师傅）；[发送位置](../app/SendLocation.html)；[发红包](../app/SendPacket.html)；[转账](../app/Transfer.html) |
| [单聊 · 按住说话](../app/ChatVoice.html) | 和 [单聊](../app/Chat.html) 是同一页，打开时直接停在这一步 |
| [单聊 · 更多功能](../app/ChatMore.html) | 和 [单聊](../app/Chat.html) 是同一页，打开时直接停在这一步 |
| [单聊 · 拆红包](../app/ChatPacket.html) | 和 [单聊](../app/Chat.html) 是同一页，打开时直接停在这一步 |
| [群聊](../app/Group.html) | [消息](../app/Main.html)（返回消息列表）；[群设置](../app/GroupInfo.html)（群设置）；[群公告](../app/GroupNotice.html)（群公告：元旦晚上六点，老地方吃团）；[转发](../app/Forward.html)（转发）；[红包详情](../app/PacketDetail.html)（看大家领了多少）；[账单详情](../app/BillDetail.html)（¥ 200.00）；[收款](../app/ReceiveTransfer.html)（¥ 132.00）；[文件](../app/FileView.html)（元旦排班表.xlsx）；[好友资料](../app/FriendCard.html)（何师傅）；[视频通话](../app/Call.html)；[发送位置](../app/SendLocation.html)；[发红包](../app/SendPacket.html)；[转账](../app/Transfer.html) |
| [视频通话](../app/Call.html) | [单聊](../app/Chat.html)（缩小窗口，返回聊天、挂断） |
| [通讯录](../app/Contacts.html) | [添加朋友](../app/AddFriend.html)（添加朋友）；[消息](../app/Main.html)（消息 8）；[发现](../app/Discover.html)（发现）；[我](../app/Me.html)（我）；[单聊](../app/Chat.html)；[好友资料](../app/FriendCard.html)；[新的朋友](../app/NewFriends.html)（新的朋友）；[群聊](../app/Group.html)（群聊）；[标签](../app/Tags.html)（标签）；[服务号](../app/Services.html)（服务号） |
| [发现](../app/Discover.html) | [搜索](../app/Search.html)（搜索）；[朋友动态](../app/Moments.html)（3 条新动态）；[扫一扫](../app/Scan.html)（扫一扫）；[服务号](../app/Services.html)（服务号）；[消息](../app/Main.html)（消息 8）；[通讯录](../app/Contacts.html)（通讯录）；[我](../app/Me.html)（我） |
| [我](../app/Me.html) | [个人信息](../app/MyInfo.html)；[我的二维码](../app/MyQR.html)（我的二维码）；[付款码](../app/PayCode.html)（收付款）；[钱包](../app/Wallet.html)（钱包）；[我的动态](../app/MyMoments.html)（我的动态）；[邀请朋友](../app/Invite.html)（邀请朋友）；[收藏](../app/Favorites.html)（收藏）；[表情](../app/Stickers.html)（表情）；[大字版 · 消息](../app/Elder.html)（已开启，去看大字版）；[账号与安全](../app/Security.html)（账号与隐私）；[设置](../app/Settings.html)（设置）；[消息](../app/Main.html)（消息 8）；[通讯录](../app/Contacts.html)（通讯录）；[发现](../app/Discover.html)（发现） |
| [大字版 · 消息](../app/Elder.html) | [视频通话](../app/Call.html)（打视频）；[通讯录](../app/Contacts.html)（打电话、联系人）；[大字版 · 聊天](../app/ElderChat.html)（儿子 10:26 路上给您买点水、老宁 10:20 鲈鱼买好了、小姑 09:40 晚上一起跳舞吗等）；[我](../app/Me.html)（设置） |
| [大字版 · 聊天](../app/ElderChat.html) | [大字版 · 消息](../app/Elder.html)（返回）；[视频通话](../app/Call.html)（视频） |
| [手机号登录](../app/Login.html) | [输入验证码](../app/Code.html)（获取验证码）；[密码登录](../app/LoginPwd.html)（用密码登录）；[注册 · 版本 2（短信验证码）](../app/RegisterSms.html)（注册新账号）；[协议](../app/Agreement.html)（用户协议、隐私政策、零钱服务协议） |
| [输入验证码](../app/Code.html) | [手机号登录](../app/Login.html)（返回）；[消息](../app/Main.html)（验证通过，进入消息） |
| [设置资料](../app/SetProfile.html) | [输入验证码](../app/Code.html)（返回）；[消息](../app/Main.html)（跳过、进入） |
| [新的朋友](../app/NewFriends.html) | [通讯录](../app/Contacts.html)（返回）；[添加朋友](../app/AddFriend.html)（添加）；[好友资料](../app/FriendCard.html)（张叔叔 已添加、何师傅 已添加） |
| [添加朋友](../app/AddFriend.html) | [消息](../app/Main.html)（返回）；[扫一扫](../app/Scan.html)（扫一扫 扫对方的二维码）；[手机联系人](../app/PhoneContacts.html)（手机联系人 看看通讯录里谁在用）；[面对面建群](../app/FaceGroup.html)（面对面建群 同时输入一样的四个数） |
| [好友资料](../app/FriendCard.html) | [通讯录](../app/Contacts.html)（返回）；[单聊](../app/Chat.html)（发消息）；[语音通话](../app/VoiceCall.html)（语音通话）；[视频通话](../app/Call.html)（视频通话）；[备注和标签](../app/Remark.html)（备注和标签 同事、徒步）；[朋友动态](../app/Moments.html)（她的动态） |
| [朋友动态](../app/Moments.html) | [发现](../app/Discover.html)（返回）；[发动态](../app/PostMoment.html)（发动态）；[动态详情](../app/MomentDetail.html)（评论） |
| [发动态](../app/PostMoment.html) | [朋友动态](../app/Moments.html)（返回、发表）；[转发](../app/Forward.html)（提醒谁看） |
| [搜索](../app/Search.html) | [消息](../app/Main.html)（取消）；[好友资料](../app/FriendCard.html)；[群聊](../app/Group.html)；[单聊](../app/Chat.html)；[文件](../app/FileView.html) |
| [聊天设置](../app/ChatInfo.html) | [单聊](../app/Chat.html)（返回）；[好友资料](../app/FriendCard.html)（妈妈）；[发起群聊](../app/NewGroup.html)（添加）；[搜索](../app/Search.html)（查找聊天记录）；[照片视频和文件](../app/Media.html)（照片、视频和文件）；[备注和标签](../app/Remark.html)（设置备注 妈妈）；[投诉](../app/Report.html)（投诉） |
| [群设置](../app/GroupInfo.html) | [群聊](../app/Group.html)（返回）；[好友资料](../app/FriendCard.html)（爸爸、妈妈、姑姑等）；[发起群聊](../app/NewGroup.html)（添加、移出）；[群成员](../app/Members.html)（查看全部 12 人）；[群公告](../app/GroupNotice.html)（群公告 元旦聚餐）；[群二维码](../app/GroupQR.html)（群二维码）；[群管理](../app/GroupAdmin.html)（群管理 群主：爸爸）；[消息](../app/Main.html) |
| [发起群聊](../app/NewGroup.html) | [消息](../app/Main.html)（返回）；[群聊](../app/Group.html) |
| [语音通话](../app/VoiceCall.html) | [单聊](../app/Chat.html)（缩小窗口，返回聊天、挂断） |
| [来电](../app/Incoming.html) | [单聊](../app/Chat.html)（不方便接，回条消息、挂断）；[语音通话](../app/VoiceCall.html)（语音接听）；[视频通话](../app/Call.html)（视频接听） |
| [钱包](../app/Wallet.html) | [我](../app/Me.html)（返回）；[账单](../app/Bills.html)（账单）；[零钱](../app/Balance.html)；[充值](../app/TopUp.html)（充值）；[提现](../app/Withdraw.html)（提现）；[付款码](../app/PayCode.html)（收付款）；[转账](../app/Transfer.html)（转账）；[发红包](../app/SendPacket.html)（红包）；[银行卡](../app/Cards.html)（银行卡）；[支付安全](../app/PaySettings.html)（支付安全）；[账单详情](../app/BillDetail.html)（妈妈的红包 12月28日 10:、转账给何师傅 12月27日 18、充值到零钱 12月27日 09:） |
| [零钱](../app/Balance.html) | [钱包](../app/Wallet.html)（返回）；[账单](../app/Bills.html)（明细）；[充值](../app/TopUp.html)（充值）；[提现](../app/Withdraw.html)（提现）；[帮助与反馈](../app/Help.html)（常见问题） |
| [充值](../app/TopUp.html) | [钱包](../app/Wallet.html)（返回）；[充值 · 转账和上传凭证](../app/TopUpPay.html)（下一步） |
| [充值 · 进度](../app/TopUpPin.html) | [钱包](../app/Wallet.html)（返回、完成）；[帮助与反馈](../app/Help.html)（等太久了？找客服） |
| [提现](../app/Withdraw.html) | [钱包](../app/Wallet.html)（返回）；[银行卡](../app/Cards.html)（工商银行 储蓄卡（6021） 财）；[提现进度](../app/WithdrawDone.html) |
| [提现进度](../app/WithdrawDone.html) | [钱包](../app/Wallet.html)（返回、完成） |
| [银行卡](../app/Cards.html) | [钱包](../app/Wallet.html)（返回）；[添加银行卡](../app/AddCard.html)（添加银行卡） |
| [添加银行卡](../app/AddCard.html) | [银行卡](../app/Cards.html)（返回） |
| [转账](../app/Transfer.html) | [单聊](../app/Chat.html)（返回、完成）；[忘记支付密码](../app/ForgotPin.html)（忘记密码）；[充值](../app/TopUp.html)（还差 ） |
| [转账 · 支付密码](../app/TransferPin.html) | 和 [转账](../app/Transfer.html) 是同一页，打开时直接停在这一步 |
| [转账 · 完成](../app/TransferDone.html) | 和 [转账](../app/Transfer.html) 是同一页，打开时直接停在这一步 |
| [发红包](../app/SendPacket.html) | [群聊](../app/Group.html)（返回、回到群聊）；[红包详情](../app/PacketDetail.html)（记录）；[发起群聊](../app/NewGroup.html)（发给谁 姑姑）；[忘记支付密码](../app/ForgotPin.html)（忘记密码）；[充值](../app/TopUp.html)（还差 ） |
| [红包详情](../app/PacketDetail.html) | [群聊](../app/Group.html)（返回）；[账单](../app/Bills.html)（红包记录）；[零钱](../app/Balance.html)（已存入零钱） |
| [付款码](../app/PayCode.html) | [钱包](../app/Wallet.html)（返回）；[收款码](../app/ReceiveCode.html)（收款） |
| [收款码](../app/ReceiveCode.html) | [钱包](../app/Wallet.html)（返回）；[付款码](../app/PayCode.html)（付款）；[账单](../app/Bills.html)（收款记录 今天 0 笔） |
| [账单](../app/Bills.html) | [钱包](../app/Wallet.html)（返回）；[账单详情](../app/BillDetail.html) |
| [账单详情](../app/BillDetail.html) | [账单](../app/Bills.html)（返回）；[搜索](../app/Search.html)（查看聊天记录）；[帮助与反馈](../app/Help.html)（对这笔钱有疑问） |
| [实名认证](../app/RealName.html) | [支付安全](../app/PaySettings.html)（返回）；[刷脸确认](../app/FaceCheck.html)（下一步，刷脸确认） |
| [支付安全](../app/PaySettings.html) | [钱包](../app/Wallet.html)（返回）；[实名认证](../app/RealName.html)（实名认证 已认证）；[设置支付密码](../app/SetPin.html)（修改支付密码）；[忘记支付密码](../app/ForgotPin.html)（忘记支付密码）；[冻结零钱](../app/FreezeWallet.html)（冻结零钱 手机丢了，先停用付款） |
| [个人信息](../app/MyInfo.html) | [我](../app/Me.html)（返回）；[我的二维码](../app/MyQR.html)（我的二维码） |
| [我的二维码](../app/MyQR.html) | [我](../app/Me.html)（返回）；[扫一扫](../app/Scan.html)（扫一扫） |
| [收藏](../app/Favorites.html) | [我](../app/Me.html)（返回）；[新建笔记](../app/NoteEdit.html)（新建笔记） |
| [设置](../app/Settings.html) | [我](../app/Me.html)（返回）；[账号与安全](../app/Security.html)（账号与安全）；[隐私](../app/Privacy.html)（隐私）；[支付安全](../app/PaySettings.html)（支付安全）；[消息通知](../app/Notify.html)（消息通知）；[大字版 · 消息](../app/Elder.html)（大字版 关）；[存储空间](../app/Storage.html)（存储空间 1.2 GB）；[帮助与反馈](../app/Help.html)（帮助与反馈）；[关于](../app/About.html)（关于 版本 1.0.0）；[密码登录](../app/LoginPwd.html)（切换账号）；[手机号登录](../app/Login.html)（退出登录） |
| [消息通知](../app/Notify.html) | [设置](../app/Settings.html)（返回）；[群成员](../app/Members.html)（只有这些人能响 家人 3 人） |
| [隐私](../app/Privacy.html) | [设置](../app/Settings.html)（返回）；[转发](../app/Forward.html)（不让谁看 2 人、不看谁的 无）；[黑名单](../app/Blacklist.html)（黑名单 无） |
| [账号与安全](../app/Security.html) | [设置](../app/Settings.html)（返回）；[换手机号](../app/ChangePhone.html)（手机号 138＊＊＊＊6021）；[登录密码](../app/ChangePwd.html)（登录密码 已设置）；[转发](../app/Forward.html)（紧急联系人 登不上时，可以请她帮）；[登录过的设备](../app/Devices.html)（这台手机 正在使用、电脑网页版 今天 09:02、平板 12月20日等）；[注销账号](../app/CloseAccount.html)（注销账号）；[密码登录](../app/LoginPwd.html) |
| [注册 · 版本 1（不用短信）](../app/Register.html) | [协议](../app/Agreement.html)（用户协议、隐私政策）；[设置资料](../app/SetProfile.html)（设置头像和昵称）；[手机号登录](../app/Login.html)；[密码登录](../app/LoginPwd.html) |
| [注册 · 版本 2（短信验证码）](../app/RegisterSms.html) | 和 [注册 · 版本 1（不用短信）](../app/Register.html) 是同一页，打开时直接停在这一步 |
| [密码登录](../app/LoginPwd.html) | [注册 · 版本 1（不用短信）](../app/Register.html)（注册新账号）；[找回账号](../app/Recover.html)（忘记密码）；[手机号登录](../app/Login.html)（用短信验证码登录）；[协议](../app/Agreement.html)（用户协议、隐私政策）；[消息](../app/Main.html)（进入消息） |
| [找回账号](../app/Recover.html) | [密码登录](../app/LoginPwd.html)（返回）；[刷脸确认](../app/FaceCheck.html)（刷脸找回）；[帮助与反馈](../app/Help.html)（联系客服）；[消息](../app/Main.html)（进入消息） |
| [协议](../app/Agreement.html) | [设置](../app/Settings.html)（返回） |
| [邀请朋友](../app/Invite.html) | [我](../app/Me.html)（返回） |
| [扫一扫](../app/Scan.html) | [消息](../app/Main.html)（返回）；[我的二维码](../app/MyQR.html)（我的码） |
| [手机联系人](../app/PhoneContacts.html) | [添加朋友](../app/AddFriend.html)（返回） |
| [面对面建群](../app/FaceGroup.html) | [添加朋友](../app/AddFriend.html)（返回）；[群聊](../app/Group.html)（进入这个群） |
| [群成员](../app/Members.html) | [群设置](../app/GroupInfo.html)（返回）；[发起群聊](../app/NewGroup.html)（邀请）；[好友资料](../app/FriendCard.html)（爸爸 群主、姑姑 管理员、妈妈等） |
| [群公告](../app/GroupNotice.html) | [群聊](../app/Group.html)（返回） |
| [群二维码](../app/GroupQR.html) | [群设置](../app/GroupInfo.html)（返回） |
| [群管理](../app/GroupAdmin.html) | [群设置](../app/GroupInfo.html)（返回）；[群成员](../app/Members.html)（管理员 1 人、转让群主）；[消息](../app/Main.html) |
| [备注和标签](../app/Remark.html) | [好友资料](../app/FriendCard.html)（返回、保存） |
| [标签](../app/Tags.html) | [通讯录](../app/Contacts.html)（返回） |
| [服务号](../app/Services.html) | [通讯录](../app/Contacts.html)（返回）；[支付助手](../app/ServiceChat.html)（支付助手 12月28日、系统通知 12月20日）；[帮助与反馈](../app/Help.html)（在线客服） |
| [支付助手](../app/ServiceChat.html) | [服务号](../app/Services.html)（返回）；[收款](../app/ReceiveTransfer.html)（有一笔转账等你收 ¥ 45.00）；[账单详情](../app/BillDetail.html)（红包已存入零钱 ¥ 88.00 、对方已收款 ¥ 260.00 收、充值已存入零钱 ¥ 1,000.等） |
| [投诉](../app/Report.html) | [聊天设置](../app/ChatInfo.html)（返回）；[单聊](../app/Chat.html)（回到聊天） |
| [照片视频和文件](../app/Media.html) | [聊天设置](../app/ChatInfo.html)（返回）；[看图片](../app/Viewer.html)；[文件](../app/FileView.html)（元旦排班表.xlsx 28 KB、周报模板.docx 41 KB） |
| [看图片](../app/Viewer.html) | [照片视频和文件](../app/Media.html)（返回）；[转发](../app/Forward.html)（转发） |
| [文件](../app/FileView.html) | [照片视频和文件](../app/Media.html)（返回）；[转发](../app/Forward.html)（转发给朋友） |
| [发送位置](../app/SendLocation.html) | [单聊](../app/Chat.html)（返回、发送） |
| [转发](../app/Forward.html) | [单聊](../app/Chat.html)（返回、回到聊天） |
| [充值 · 转账和上传凭证](../app/TopUpPay.html) | [充值](../app/TopUp.html)（返回）；[充值 · 进度](../app/TopUpPin.html)（我已转账，提交） |
| [收款](../app/ReceiveTransfer.html) | [单聊](../app/Chat.html)（返回、回到聊天） |
| [设置支付密码](../app/SetPin.html) | [支付安全](../app/PaySettings.html)（返回、完成） |
| [忘记支付密码](../app/ForgotPin.html) | [支付安全](../app/PaySettings.html)（返回）；[刷脸确认](../app/FaceCheck.html)（2. 刷脸 和实名信息比对）；[设置支付密码](../app/SetPin.html)（设置新密码） |
| [刷脸确认](../app/FaceCheck.html) | [支付安全](../app/PaySettings.html)（返回）；[设置支付密码](../app/SetPin.html)（继续） |
| [冻结零钱](../app/FreezeWallet.html) | [支付安全](../app/PaySettings.html)（返回）；[刷脸确认](../app/FaceCheck.html)（解冻前要刷脸，确认是你本人） |
| [付款异常（7 种）](../app/PayStates.html) | [转账](../app/Transfer.html)（返回）；[充值](../app/TopUp.html)；[转账 · 支付密码](../app/TransferPin.html)；[忘记支付密码](../app/ForgotPin.html)；[支付助手](../app/ServiceChat.html)；[单聊](../app/Chat.html)；[支付安全](../app/PaySettings.html)；[实名认证](../app/RealName.html)；[钱包](../app/Wallet.html) |
| [空白、断网等（6 种）](../app/EmptyStates.html) | [消息](../app/Main.html)（返回）；[添加朋友](../app/AddFriend.html)；[扫一扫](../app/Scan.html)；[设置](../app/Settings.html)；[密码登录](../app/LoginPwd.html)；[找回账号](../app/Recover.html)；[发红包](../app/SendPacket.html)；[钱包](../app/Wallet.html)；[帮助与反馈](../app/Help.html)；[关于](../app/About.html) |
| [动态详情](../app/MomentDetail.html) | [朋友动态](../app/Moments.html)（返回）；[看图片](../app/Viewer.html) |
| [我的动态](../app/MyMoments.html) | [我](../app/Me.html)（返回）；[发动态](../app/PostMoment.html)（发动态） |
| [表情](../app/Stickers.html) | [我](../app/Me.html)（返回） |
| [新建笔记](../app/NoteEdit.html) | [收藏](../app/Favorites.html)（返回、保存） |
| [帮助与反馈](../app/Help.html) | [设置](../app/Settings.html)（返回） |
| [关于](../app/About.html) | [设置](../app/Settings.html)（返回）；[协议](../app/Agreement.html)（用户协议、隐私政策、零钱服务协议） |
| [存储空间](../app/Storage.html) | [设置](../app/Settings.html)（返回）；[照片视频和文件](../app/Media.html)（聊天文件 186 MB） |
| [黑名单](../app/Blacklist.html) | [隐私](../app/Privacy.html)（返回） |
| [登录过的设备](../app/Devices.html) | [账号与安全](../app/Security.html)（返回） |
| [注销账号](../app/CloseAccount.html) | [账号与安全](../app/Security.html)（返回）；[提现](../app/Withdraw.html)（先去提现） |
| [换手机号](../app/ChangePhone.html) | [账号与安全](../app/Security.html)（返回、完成） |
| [登录密码](../app/ChangePwd.html) | [账号与安全](../app/Security.html)（返回、完成）；[找回账号](../app/Recover.html)（忘记旧密码） |

### 网页版

左侧栏固定有：消息、通讯录、动态、钱包、设置、退出。下表不重复列。

| 页面 | 能去的页面 |
|---|---|
| [登录](../web/WebLogin.html) | [聊天](../web/WebChat.html)（进入聊天、登录成功，进入聊天）；[注册 · 版本 1（不用短信）](../web/WebRegister.html)（注册） |
| [聊天](../web/WebChat.html) | [通讯录](../web/WebContacts.html)（通讯录、发起群聊）；[语音通话](../web/WebVoice.html)（语音通话）；[多人视频通话](../web/WebCall.html)（视频通话） |
| [付款确认](../web/WebPay.html) | 和 [聊天](../web/WebChat.html) 是同一页，打开时直接停在这一步 |
| [通讯录](../web/WebContacts.html) | [聊天](../web/WebChat.html)（消息 8、发消息、相亲相爱一家人 12 人等）；[语音通话](../web/WebVoice.html)（语音通话）；[多人视频通话](../web/WebCall.html)（视频通话） |
| [动态](../web/WebMoments.html) | — |
| [多人视频通话](../web/WebCall.html) | [聊天](../web/WebChat.html)（返回聊天、离开）；[通讯录](../web/WebContacts.html)（邀请） |
| [钱包](../web/WebWallet.html) | [付款确认](../web/WebPay.html)（转账）；[账单](../web/WebBills.html)（全部账单） |
| [账单](../web/WebBills.html) | — |
| [设置](../web/WebSettings.html) | — |
| [注册 · 版本 1（不用短信）](../web/WebRegister.html) | [登录](../web/WebLogin.html)（去登录）；[聊天](../web/WebChat.html)（进入聊天） |
| [注册 · 版本 2（短信验证码）](../web/WebRegisterSms.html) | 和 [注册 · 版本 1（不用短信）](../web/WebRegister.html) 是同一页，打开时直接停在这一步 |
| [语音通话](../web/WebVoice.html) | [多人视频通话](../web/WebCall.html)（转视频）；[聊天](../web/WebChat.html)（挂断） |
| [异常状态（5 种）](../web/WebStates.html) | — |

### 管理后台

左侧菜单在每一页都有，可以去所有主页面。下表只列菜单以外的页面和入口。

| 页面 | 能去的页面 |
|---|---|
| [登录](../admin/AdmLogin.html) | [数据概览](../admin/AdmHome.html) |
| [数据概览](../admin/AdmHome.html) | 只有左侧菜单 |
| [参数设置（含注册方式）](../admin/AdmSettings.html) | 只有左侧菜单 |
| [用户管理](../admin/AdmUsers.html) | [用户详情](../admin/AdmUser.html) |
| [用户详情](../admin/AdmUser.html) | 只有左侧菜单 |
| [实名审核](../admin/AdmKyc.html) | 只有左侧菜单 |
| [群组管理](../admin/AdmGroups.html) | [群详情](../admin/AdmGroup.html) |
| [群详情](../admin/AdmGroup.html) | 只有左侧菜单 |
| [邀请码](../admin/AdmInvite.html) | 只有左侧菜单 |
| [反馈和申诉](../admin/AdmFeedback.html) | 只有左侧菜单 |
| [举报处理](../admin/AdmReports.html) | 只有左侧菜单 |
| [动态审核](../admin/AdmMoments.html) | 只有左侧菜单 |
| [敏感词](../admin/AdmWords.html) | 只有左侧菜单 |
| [充值确认](../admin/AdmTopup.html) | [用户详情](../admin/AdmUser.html) |
| [提现 · 第一步审核](../admin/AdmWithdraw.html) | [用户详情](../admin/AdmUser.html) |
| [提现 · 第二步打款](../admin/AdmPayout.html) | 和 [提现 · 第一步审核](../admin/AdmWithdraw.html) 是同一页，打开时直接停在这一步 |
| [人工调账](../admin/AdmAdjust.html) | [交易详情](../admin/AdmTrade.html) |
| [资金对账](../admin/AdmFunds.html) | [交易详情](../admin/AdmTrade.html) |
| [收付款账户](../admin/AdmAccounts.html) | 只有左侧菜单 |
| [交易流水](../admin/AdmTrades.html) | [交易详情](../admin/AdmTrade.html) |
| [交易详情](../admin/AdmTrade.html) | [用户详情](../admin/AdmUser.html) |
| [红包管理](../admin/AdmPackets.html) | [红包领取明细](../admin/AdmPacket.html) |
| [红包领取明细](../admin/AdmPacket.html) | 只有左侧菜单 |
| [冻结审批](../admin/AdmFreeze.html) | [用户详情](../admin/AdmUser.html) |
| [风控规则](../admin/AdmRisk.html) | 只有左侧菜单 |
| [系统通知](../admin/AdmNotice.html) | 只有左侧菜单 |
| [服务号](../admin/AdmServices.html) | 只有左侧菜单 |
| [版本更新](../admin/AdmVersion.html) | 只有左侧菜单 |
| [操作日志](../admin/AdmLogs.html) | 只有左侧菜单 |
| [角色权限](../admin/AdmRoles.html) | 只有左侧菜单 |
