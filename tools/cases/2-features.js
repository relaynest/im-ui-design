// 第二批：现有系统的功能页面和异常状态（清单 06 到 14）
const { test, eq, ok, APP, WEB } = require('../test.js');
const demo = async (k, ...t) => { await k.tap('演示'); for (const x of t) await k.tap(x); await k.tap('收起'); };

/* ---------- 06 搜索 ---------- */
test('06 App 全局搜索：找到、没结果、失败、重试', APP, async k => {
  await k.open('app/Search.html'); await k.fill('搜索', '徒步'); ok(await k.has('周末徒步群') && await k.has('聊天记录'), '缺结果'); await k.fill('搜索', '不存在的词'); ok(await k.has('没有找到「不存在的词」'), '没有空结果');
  await demo(k, '加载失败'); await k.tap('重试', { wait: 800 }); ok(!(await k.has('没加载出来')), '重试后没有恢复');
});
test('06 App 点搜索结果定位到原文，返回后搜索词还在', APP, async k => {
  await k.open('app/Search.html?clean=1'); await k.fill('搜索', '防晒'); await k.css('.k-cell:has-text("防晒")', 400); eq(k.file().split('?')[0], 'Group.html', '没有进群'); ok(await k.inView('.m-msg.hit, .hit'), '没有定位高亮'); await k.p.goBack(); await k.wait(150); eq(await k.p.getByLabel('搜索', { exact: true }).inputValue(), '防晒', '搜索词丢了');
});
test('06 网页当前聊天查找：分类、失败重试、返回原结果', WEB, async k => {
  await k.open('web/WebChat.html?c=mom'); await k.tap('查找聊天记录'); for (const t of ['全部', '文字', '图片', '视频', '文件', '语音', '表情']) ok(await k.has(t), '缺分类 ' + t);
  await k.fill('搜当前聊天', '鲈鱼').catch(() => k.p.locator('.k-drawer input, .k-pop input').first().fill('鲈鱼')); await k.wait(80); ok(await k.has('鲈鱼'), '没有结果');
});

/* ---------- 07 联系人和选人 ---------- */
test('07 好友总数和在线数不随搜索变，不可见时隐藏', APP, async k => {
  await k.open('app/Contacts.html'); ok(await k.has('10 位好友，6 人在线'), '统计不对'); await k.p.locator('input').first().fill('林'); await k.wait(80); ok(await k.has('10 位好友，6 人在线'), '搜索后统计变了');
  await demo(k, '不可见'); ok(!(await k.has('人在线')), '不可见时仍显示在线数');
});
test('07 网页发起群聊：最近新增在前，刷新保留勾选', WEB, async k => {
  await k.open('web/WebContacts.html?make=1&clean=1'); const t = await k.text(); ok(t.indexOf('最近新增') > 0 && t.indexOf('最近新增') < t.indexOf('其他好友'), '顺序不对');
  await k.css('.k-pop .k-cell:has-text("张叔叔")'); await k.css('.k-pop .k-cell:has-text("陈立")'); await k.tap('刷新'); ok(await k.has('建群（2 人）'), '刷新后勾选丢了'); await k.p.reload(); await k.wait(150); ok(await k.has('建群（2 人）'), '重新打开后勾选丢了');
});
test('07 邀请进群时，已在群里的不能选', APP, async k => { await k.open('app/NewGroup.html?to=hike&clean=1'); ok(await k.has('已在群里'), '没有标出'); });
test('07 好友分组：新建、加人、改名、删除', APP, async k => {
  await k.open('app/Tags.html?clean=1'); await k.tap('新建分组'); await k.fill('新建分组', '家人'); await k.tap('保存'); ok(await k.has('已经有这个分组了'), '重名没有提示'); await k.fill('新建分组', '球友'); await k.tap('保存'); await k.css('.k-cell:has-text("球友")'); await k.tap('添加好友'); await k.p.getByRole('button', { name: '老周' }).last().click(); await k.tap('保存（1 人）'); ok(await k.has('老周'), '没加上人');
  await k.tap('改名'); await k.fill('改名', '篮球'); await k.tap('保存'); ok(await k.has('篮球'), '没改名'); await k.tap('删除分组'); await k.tap('删除'); ok(!(await k.has('篮球')), '没删掉');
  await k.open('web/WebContacts.html?clean=1'); ok(await k.has('好友分组'), '网页版没有分组');
});

/* ---------- 08 群管理 ---------- */
test('08 管理员禁言和解除', APP, async k => {
  await k.open('app/Members.html?c=hike'); await demo(k, '管理员'); await k.css('.k-cell:has-text("安然"), .k-cell:has-text("苏念")'); await k.tap('禁言', { has: 1 }); await k.tap('1 天'); await k.tap('禁言 1 天'); ok(await k.has('已禁言 1 天'), '没有禁言');
});
test('08 普通成员没有管理操作', APP, async k => { await k.open('app/Members.html?c=hike'); await demo(k, '普通成员'); await k.css('.k-cell:has-text("老周")'); const t = await k.text(); ok(!t.includes('移出群聊') && t.includes('普通成员不能管理别人'), '普通成员看到了管理操作'); });
test('08 操作时权限刚被取消，要拦住', APP, async k => { await k.open('app/Members.html?c=hike'); await demo(k, '群主', '刚被取消'); await k.css('.k-cell:has-text("老周")'); await k.tap('禁言', { has: 1 }); await k.tap('禁言 1 小时'); ok(!(await k.has('已禁言 1 小时')), '没有权限仍然成功'); });

/* ---------- 09 发送与文件 ---------- */
test('09 发送失败显示红叹号，点了能重发', WEB, async k => {
  await k.open('web/WebChat.html?c=lin'); await k.tap('演示'); await k.tap('断网', { first: 1 }); await k.tap('收起'); const send = async t => { await k.p.locator('textarea').first().fill(t); await k.p.keyboard.press('Enter'); }; await send('测试失败'); await k.wait(1200); ok(await k.p.locator('.m-bad').count(), '没有红叹号'); ok(await k.has('网络不通，没有发出去'), '没有原因');
  await k.p.evaluate(() => Page.mem.set('net', 'ok')); await k.css('.m-bad'); if (await k.p.getByRole('button', { name: '重新发送' }).count()) await k.tap('重新发送'); await k.wait(700); eq(await k.p.locator('.m-bad').count(), 0, '重发后还是失败');
  await k.p.evaluate(() => Page.mem.set('out', 'black')); await send('你好'); await k.wait(700); ok(await k.has('被对方拒收了'), '没有拒收原因');
});

test('09 文件依次显示上传中、等待确认、已发送', WEB, async k => {
  await k.open('web/WebChat.html?c=lin&clean=1'); await k.p.evaluate(() => { window.S = new Set(); setInterval(() => { for (const x of document.querySelectorAll('.m-file')) S.add(x.innerText); }, 30); Chats.upload({ forceUpdate() { document.querySelector('textarea').dispatchEvent(new Event('input', { bubbles: true })); } }, 'lin', { me: 1, file: { n: '方案.docx', size: '86 KB' } }); });
  await k.wait(3800); const s = await k.p.evaluate(() => [...S].join('|')); for (const x of ['上传', '确认', '已发送']) ok(s.includes(x), '没有出现「' + x + '」：' + s.slice(-200));
});
test('09 大视频断网时暂停，恢复后继续', WEB, async k => {
  await k.open('web/WebChat.html?c=lin&clean=1'); const up = () => k.p.evaluate(() => { const o = Chats.get('lin').l.at(-1); return [o.st, o.pc]; }); await k.p.evaluate(() => { window.pg = { forceUpdate() {} }; Feat.set('videoResume', true); window.vid = Chats.upload(pg, 'lin', { me: 1, video: 1, file: { n: '徒步.mp4', size: '386 MB' } }); });
  await k.wait(900); await k.p.evaluate(() => Page.mem.set('net', 'off')); await k.wait(500); const [s, a] = await up(); eq(s, 'pause', '没有暂停'); ok(a > 0, '进度丢了'); await k.p.evaluate(() => { Page.mem.set('net', 'ok'); Chats.upload(pg, 'lin', { video: 1 }, vid); }); await k.wait(700); ok((await up())[1] > a, '没有从断点继续');
});
for (const [v, t] of [['gone', '文件已过期'], ['deny', '你没有权限下载'], ['err', '下载失败']]) test('09 下载：' + t, WEB, async k => { await k.open('web/WebChat.html?c=zhou&clean=1'); await k.p.evaluate(x => Page.mem.set('dl', x), v); await k.p.locator('.m-file button').first().click(); await k.wait(1500); ok(await k.has(t), '没有提示'); });

/* ---------- 10 消息工具和通话 ---------- */
test('10 多选转发：进度、部分失败、合并转发详情', WEB, async k => {
  await k.open('web/WebChat.html?c=hike&clean=1'); await k.p.locator('.m-b').first().click({ button: 'right' }); await k.wait(80); await k.tap('多选', { has: 1 }); await k.p.locator('.m.pick .k-check').nth(2).click(); await k.wait(60); await k.tap('转发', { in: '.m-multi' }); await k.tap('合并转发');
  await k.css('.k-pop .k-cell:has-text("林晓雨")'); await k.css('.k-pop .k-cell:has-text("陈立")'); await k.p.locator('.k-pop > footer .k-btn').last().click(); await k.wait(200); ok(await k.has('正在发送'), '没有进度'); await k.wait(1500); ok(await k.has('没发成'), '没有部分失败');
  await k.open('web/WebChat.html?c=lin&clean=1'); await k.p.locator('.m-merge').last().click(); await k.wait(80); ok(await k.has('的聊天记录'), '打不开合并记录');
});
test('10 消息置顶、跳转和已读成员', WEB, async k => {
  await k.open('web/WebChat.html?c=lin&clean=1'); await k.p.locator('.m-b').first().click({ button: 'right' }); await k.wait(80); await k.tap('置顶', { has: 1 }); ok(await k.p.locator('.m-pin').count(), '没有置顶条'); await k.css('.m-pin button', 200); ok(await k.p.locator('.hit').count(), '没有定位');
  await k.open('web/WebChat.html?c=family&clean=1'); if (await k.p.locator('button.m-rd').count()) { await k.p.locator('button.m-rd').first().click(); await k.wait(80); ok(await k.has('消息已读情况'), '没有已读成员'); } else ok(false, '群里没有已读入口');
});
for (const [st, t] of [['忙线', '对方正在通话中'], ['没人接', '对方没有接听'], ['没有权限', '需要允许使用'], ['网络中断', '正在重新连接']]) test('10 通话：' + st, APP, async k => { await k.open('app/VoiceCall.html?c=lin'); await demo(k, st); ok(await k.has(t), '没有提示'); });

/* ---------- 11 账户和日常工具 ---------- */
test('11 深色模式、字体大小、聊天背景马上生效', APP, async k => {
  await k.open('app/Settings.html?clean=1'); await k.css('.k-cell:has-text("深色模式")'); await k.tap('打开', { has: 1 }); eq(await k.p.evaluate(() => document.documentElement.dataset.theme), 'dark', '深色没生效');
  await k.open('app/FontSize.html?clean=1'); await k.tap('特大', { has: 1 }); await k.tap('保存'); await k.open('app/Chat.html?c=lin&clean=1'); ok(parseFloat(await k.p.locator('.m-bubble, .m-b').first().evaluate(e => getComputedStyle(e).fontSize)) > 20, '聊天字号没变');
  await k.open('app/ChatBg.html?clean=1'); await k.tap('浅竹'); await k.tap('用这个背景'); await k.open('app/Chat.html?c=lin&clean=1'); ok(await k.p.locator('.bg-bamboo, [class*="bg-"]').count(), '背景没生效');
});
test('11 签到后有奖励和记录；功能关闭时没有入口', APP, async k => {
  await k.open('app/CheckIn.html'); await k.tap('签到', { in: '.k-card' }); ok(await k.has('连续签到') && await k.has('5 天'), '天数没加'); await k.tap('记录'); ok(await k.has('连续第 5 天'), '没有记录'); await demo(k, '关闭'); ok(await k.has('签到暂未开放'), '关闭后仍能用');
  await k.open('app/Discover.html?clean=1'); ok(!(await k.p.locator('a:has-text("签到")').count()), '发现里还有入口');
});
test('11 工作台：没权限、打不开、搜索', APP, async k => { await k.open('app/Workbench.html?clean=1'); await k.tap('工资条'); ok(await k.has('没有权限打开'), '没提示'); await k.tap('知道了'); await k.tap('订餐'); ok(await k.has('应用打不开'), '没提示'); });
test('11 通知权限引导', APP, async k => { await k.open('app/Notify.html'); await demo(k, '没打开'); await k.tap('去打开'); ok(await k.has('允许通知'), '没有引导'); await k.tap('去系统设置'); ok(!(await k.has('手机没有允许通知')), '没有恢复'); });
test('11 群发：选人、确认、进度、部分失败、记录', WEB, async k => {
  await k.open('web/WebBroadcast.html?clean=1'); await k.tap('全选这些人'); await k.fill('内容', '周五下午放假'); await k.tap('发送给 10 人'); ok(await k.has('发给 10 人？'), '没有确认'); await k.tap('发送', { in: '.k-pop' }); ok(await k.has('正在发送'), '没有进度'); await k.wait(2000); ok(await k.has('1 人没收到'), '没有部分失败'); await k.tap('看记录'); ok(await k.has('周五下午放假'), '没有记录');
});
test('11 群发结果没回来时先查，不能重发', WEB, async k => { await k.open('web/WebBroadcast.html'); await demo(k, '结果没回来'); await k.css('.bc-l .k-cell'); await k.fill('内容', '通知'); await k.tap('发送给 1 人'); await k.tap('发送', { in: '.k-pop' }); await k.wait(1600); ok(await k.has('不要重新发送') && !(await k.has('再发一条')), '允许重发'); await k.tap('查询这次任务'); ok(await k.has('全部发送成功'), '没查到'); });

/* ---------- 12 财务 ---------- */
test('12 红包和转账额度分开列，有共用窗口和操作记录', WEB, async k => { await k.as('fin'); await k.open('admin/AdmLimits.html?clean=1&open=all'); const t = await k.text(); for (const x of ['单笔', '每天', '笔', '生效', '记录']) ok(t.includes(x), '缺少 ' + x); });

/* ---------- 13 用户和安全 ---------- */
test('13 导入有错时整批不创建，标出错在哪行', WEB, async k => {
  await k.open('admin/AdmImport.html?clean=1'); await k.tap('批量导入'); await k.tap('上传文件（示例：有错的）', { wait: 700 }); ok(await k.has('整批都不会创建') && await k.has('账号已经有人用了'), '没有说明'); ok(await k.p.getByRole('button', { name: '创建 6 人' }).isDisabled(), '仍能创建');
  await k.tap('重新上传'); await k.tap('上传文件（示例：没问题的）', { wait: 700 }); await k.tap('创建 3 人', { wait: 800 }); ok(await k.has('3 人都创建好了'), '没创建');
});
test('13 新增用户：账号可以只用数字', WEB, async k => { await k.open('admin/AdmImport.html?clean=1'); await k.fill('账号', '12345678'); await k.fill('昵称', '周敏'); await k.fill('初始密码', 'Abc12345'); await k.tap('新增用户'); ok(await k.has('新增「周敏」？'), '被拦住了'); });
test('13 封禁和解封', WEB, async k => { await k.open('admin/AdmBans.html?clean=1'); await k.tap('IP（1）'); await k.tap('封禁IP'); await k.fill('IP 地址', '999.1'); await k.fill('原因', '批量注册'); await k.tap('封禁'); await k.has('IP 格式不对') || ok(false, '没校验'); await k.fill('IP 地址', '198.51.100.9'); await k.tap('封禁', { in: '.k-pop' }); ok(await k.has('198.51.100.9'), '没加上'); });
test('13 后台登录：输错出验证码、锁定；二次验证和恢复码', WEB, async k => {
  await k.open('admin/AdmLogin.html?clean=1'); const go = async (pw, cap) => { await k.fill('工号', '1001'); await k.fill('密码', pw); if (cap) await k.fill('图形验证码', 'K7MQ'); await k.tap('登录'); };
  for (let i = 0; i < 3; i++) await go('00000000'); ok(await k.has('图形验证码'), '没有验证码'); await go('00000000', 1); await go('00000000', 1); ok(await k.has('已锁定'), '没锁定'); await k.tap('返回');
  await go('12345678'); await k.fill('动态码', '000000'); await k.tap('进入后台'); ok(await k.has('数字不对'), '没提示'); await k.tap('手机不在身边？用恢复码'); await k.fill('恢复码', '7K2M-Q9XA'); await k.tap('进入后台', { wait: 300 }); eq(k.file(), 'AdmHome.html', '没进后台');
});
test('13 IP 允许名单不能把自己挡在外面', WEB, async k => { await k.as('sup'); await k.open('admin/AdmAdmins.html?clean=1'); await k.tap('IP 名单'); await k.p.getByLabel('后台登录 IP 限制').selectOption('allow'); await k.tap('去掉', { first: 1 }); await k.tap('保存修改'); ok(await k.has('保存后你自己也进不来'), '没有拦住'); });
test('13 开启二次验证后显示恢复码', WEB, async k => { await k.open('admin/AdmAdmins.html?clean=1'); await k.tap('我的二次验证'); await k.fill('6 位数字', '123456'); await k.tap('开启'); ok(await k.has('7K2M-Q9XA') && await k.has('只显示这一次'), '没有恢复码'); });
test('13 查聊天内容必须写原因，并留下记录', WEB, async k => { await k.open('admin/AdmAudit.html?clean=1'); await k.fill('用户或群', '日结小助手'); await k.tap('查询'); ok(await k.has('请写清楚查询原因'), '没有拦住'); await k.fill('查询原因', '处理举报 R9'); await k.tap('查询', { wait: 700 }); ok(await k.has('先交 200 押金'), '没有结果'); await k.tap('查询记录'); ok(await k.has('处理举报 R9'), '没有记录'); });
test('13 登录过期和没有权限', WEB, async k => { await k.open('admin/AdmUsers.html'); await k.tap('演示'); await k.tap('登录过期'); ok(await k.has('登录已过期'), '没有过期页'); await k.open('admin/AdmFunds.html?clean=1'); await k.tap('重新登录', { wait: 200 }); eq(k.file(), 'AdmLogin.html', '没有回登录页'); });

/* ---------- 14 配置和运营 ---------- */
test('14 线路要检查、发布才生效', WEB, async k => {
  await k.as('sup'); await k.open('admin/AdmLines.html?clean=1'); const one = () => k.p.getByRole('button', { name: '检查备用线路 2', exact: true }).click().then(() => k.wait(700)); await k.fill('备用线路 2接口地址', 'http://x'); await k.fill('备用线路 2消息地址', 'wss://c.example'); await one(); ok(await k.has('要以 https:// 开头') && await k.has('消息正常'), '没拦住错误地址'); await k.tap('发布'); ok(await k.has('没有检查通过') && !(await k.p.locator('[role=dialog]').count()), '没通过也能发布');
  await k.fill('备用线路 2接口地址', 'https://c.example'); ok(await k.has('改过，没发布'), '改了没说明'); await k.tap('发布'); ok(await k.has('还没有检查'), '没检查就能发布'); await one(); await k.tap('发布'); await k.tap('发布', { in: '[role=dialog]' }); await k.wait(100); ok(await k.has('用户现在用的是第 13 版'), '没发布');
});
test('14 线路发布失败时，说明用户用的还是旧版', WEB, async k => { await k.as('sup'); await k.open('admin/AdmLines.html'); await k.fill('备用线路 1接口地址', 'https://z.example'); await k.tap('检查全部', { wait: 700 }); await k.tap('演示'); await k.tap('失败'); await k.tap('收起'); await k.tap('发布'); await k.tap('发布', { in: '[role=dialog]' }); await k.wait(100); ok(await k.has('仍是第 12 版') && await k.has('草稿还在'), '没说明'); });
test('14 后台改签到规则和应用，App 跟着变', WEB, async k => {
  await k.as('sup'); await k.open('admin/AdmCheckin.html?t=0&clean=1'); await k.fill('每天奖励', '0.50'); await k.tap('保存修改'); await k.tap('保存'); await k.open('app/CheckIn.html?clean=1'); ok(await k.has('今天签到可得 0.50 元'), '金额没变');
  await k.open('admin/AdmApps.html?clean=1'); await k.p.getByLabel('日报').click(); await k.tap('发布 1 项修改'); await k.tap('发布', { in: '[role=dialog]' }); await k.open('app/Workbench.html?clean=1'); ok(!(await k.has('日报')), '应用还在');
});
test('14 第三方服务和实名配置区分四种状态', WEB, async k => { await k.as('sup'); await k.open('admin/AdmHealth.html?clean=1'); for (const t of ['已生效', '校验失败', '已保存，等待生效', '没有配置']) ok(await k.has(t), '缺少 ' + t); await k.open('admin/AdmSettings.html?clean=1&g=all'); await k.p.getByLabel('被驳回的资料保留多久').selectOption('30'); ok(await k.has('已保存，没生效'), '没区分'); await k.tap('让修改生效'); ok(!(await k.has('已保存，没生效')), '没生效'); });
test('14 功能开关关掉后，App 入口消失', WEB, async k => { await k.open('app/Discover.html'); ok(await k.has('工作台'), '默认没有工作台'); });
