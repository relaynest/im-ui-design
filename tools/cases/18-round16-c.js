// 第十六轮第三批：第三方服务、线路、签到、系统通知、对账、额度、注册和参数、角色权限
const { test, ok, eq, WEB } = require('../test.js');
const { tab, DLG, js, front, txt, DEAF } = require('../topup-kit.js');
const A = 'admin/', as = (k, w) => js(k, w => Adm.set(w), w), go = async (k, w, u) => { await k.open(A + 'AdmHome.html'); await as(k, w); await k.open(A + u); }, main = async k => (await k.p.locator('main').innerText()).replace(/\s+/g, ' ');
const dlg = k => k.p.locator(DLG).last(), said = async k => (await dlg(k).innerText()).replace(/\s+/g, ' '), logs = (k, w) => js(k, w => { Page.store.load(); return Adm.logs().filter(l => l.c[2] === w).map(l => l.c.join(' ')); }, w), all = (t, l) => l.forEach(s => ok(t.includes(s), '缺少「' + s + '」：' + t.slice(0, 400)));
const out = (k, x) => js(k, x => Page.now.setState({ out: x }), x), run = (k, t = '检查并启用') => k.tap(t, { wait: 750 }), svc = (k, s) => js(k, s => { const c = Svc.get(s); return { st: c.st, p: c.p, v: c.v, sec: c.sec }; }, s), blank = (k, s) => js(k, s => { Svc.blank(s); delete Page.now.D[s]; Page.now.setState({ msg: '' }); }, s).then(() => k.wait(40));

/* ---------- U6 第三方服务 ---------- */
test('十六轮U6 首次配置对象存储：在一页里填完，服务地址自动生成，三步检查通过才启用', WEB, async k => {
  await go(k, 'sup', 'AdmHealth.html?s=oss'); await blank(k, 'oss'); ok((await k.p.locator('.adm-q button', { hasText: '对象存储' }).innerText()).includes('去配置'), '没有「去配置」'); eq(await k.p.getByLabel('服务商').inputValue(), 'aliyun', '默认不是阿里云');
  await run(k); all(await main(k), ['请填写存储桶', '请填写访问域名', '请填写AccessKey ID', '请填写AccessKey Secret']); eq((await svc(k, 'oss')).st, 'none', '没填就启用了'); eq(await js(k, () => document.activeElement.getAttribute('aria-label') || ''), '存储桶', '光标');
  await k.p.getByLabel('地域').selectOption('cn-shenzhen'); await k.fill('存储桶', 'demo-files'); await k.fill('访问域名', 'files.example'); await k.fill('AccessKey ID', 'DEMO-ID-01'); await k.fill('AccessKey Secret', 'DEMO-SEC-01'); ok(await k.has('demo-files.oss-cn-shenzhen.aliyuncs.com'), '服务地址没跟着变');
  await k.tap('检查并启用', { wait: 100 }); ok(await k.has('检查中') && (await svc(k, 'oss')).st === 'none', '没查完就启用了'); await k.wait(700); all(await main(k), ['检查都通过了，已生效', '上传 上传一个测试文件 正常', '授权读取 用临时地址打开它 正常', '旧文件 打开一个以前的文件 正常']); eq((await svc(k, 'oss')).st, 'live', '没生效'); eq((await logs(k, '修改第三方服务')).length, 1, '日志');
});
test('十六轮U6 换配置失败：指到具体一项，原来的配置不变，填过的还在，改对了接着启用', WEB, async k => {
  await go(k, 'sup', 'AdmHealth.html?s=oss'); const was = JSON.stringify(await svc(k, 'oss'));
  for (const [o, lab, say, done] of [['bucket', '存储桶', '没有找到这个存储桶', '上传 上传一个测试文件 没通过'], ['secret', 'AccessKey Secret', '授权读取被拒绝', '授权读取 用临时地址打开它 没通过'], ['domain', '访问域名', '以前的文件打不开', '旧文件 打开一个以前的文件 没通过']]) { await out(k, o); await k.fill('存储桶', 'demo-new'); await k.fill('AccessKey Secret', 'DEMO-SEC-02'); await run(k); all(await main(k), [say, '现在用的还是原来的配置', done]); eq(JSON.stringify(await svc(k, 'oss')), was, o + '：原来的配置变了'); eq(await k.p.getByLabel('存储桶').inputValue(), 'demo-new', '填过的没了'); ok((await k.p.locator('[data-f=' + o + ']').innerText()).includes(say), '没指到' + lab); }
  await out(k, 'late'); await run(k); all(await main(k), ['没有等到结果', '现在用的还是原来的配置']); eq(JSON.stringify(await svc(k, 'oss')), was, '没有结果却变了'); await out(k, ''); await run(k); ok(await k.has('已生效'), '改对了还不行'); eq((await svc(k, 'oss')).v.bucket, 'demo-new', '没换');
});
test('十六轮U6 密钥：不显示、不保存内容、不进日志；留空就是不改；像真密钥的不收', WEB, async k => {
  await go(k, 'sup', 'AdmHealth.html?s=oss'); ok((await k.p.getByLabel('AccessKey Secret').getAttribute('placeholder')).includes('留空就是不改'), '没说明'); eq(await k.p.getByLabel('AccessKey Secret').inputValue(), '', '把密钥显示出来了'); await k.fill('存储桶', 'demo-two'); await run(k); eq((await svc(k, 'oss')).sec.join(), 'keyid,secret', '留空把密钥去掉了');
  for (const x of ['LT' + 'AI5tExample0000000', 'abcdef0123456789abcdef', '密钥']) { await k.fill('AccessKey Secret', x); await run(k); ok(await k.has('只能填 DEMO- 开头的示例值'), '收下了 ' + x.slice(0, 4)); } await k.fill('AccessKey Secret', 'DEMO-SECRET-77'); await run(k); eq(await k.p.getByLabel('AccessKey Secret').getAttribute('type'), 'password', '明文显示');
  const s = await js(k, () => JSON.stringify([localStorage, sessionStorage].map(s => ({ ...s })))); ok(!s.includes('DEMO-SECRET-77') && !s.includes('AI5tExample') && !(await k.p.url()).includes('DEMO'), '密钥被存下来了'); ok((await logs(k, '修改第三方服务'))[0].includes('AccessKey Secret：换新的'), '日志没写换过');
});
test('十六轮U6 每个服务都是自己的字段；短信、音视频、推送、归属地失败了能改正，配好后首页不再提醒', WEB, async k => {
  await go(k, 'sup', 'AdmHome.html?clean=1'); ok(await k.has('短信、推送没有配好'), '首页没提醒'); const F = { sms: ['短信签名', '验证码模板编号', 'AccessKey ID'], rtc: ['应用编号（AppID）', '服务端密钥（ServerSecret）', '通话服务地址'], push: ['应用包名', 'App ID', 'App Secret'], ip: ['查询密钥（Token）', '每天最多查几次'] };
  for (const s in F) { await k.open(A + 'AdmHealth.html?s=' + s); for (const f of F[s]) ok(await k.p.getByLabel(f, { exact: true }).count(), s + ' 没有 ' + f); const bad = await js(k, s => Svc.of(s).out.map(o => o[0]), s); if (s === 'ip') await k.fill('查询密钥（Token）', 'DEMO-IP-01'); for (const b of bad) { await out(k, b); await k.p.getByRole('button', { name: /^(检查并启用|重新检查)$/ }).click(); await k.wait(650); ok(await k.p.locator('[data-f=' + b + '] .k-err').count(), s + ' ' + b + ' 没指到那一项'); } await out(k, ''); await k.p.getByRole('button', { name: /^(检查并启用|重新检查)$/ }).click(); await k.wait(650); eq((await svc(k, s)).st, 'live', s + ' 没启用'); }
  await k.open(A + 'AdmHome.html?clean=1'); ok(!(await k.has('第三方服务要处理')), '配好了还提醒');
});
test('十六轮U6 切到别的服务再回来，填了一半的还在；别处改过要重新核对；换身份后不能启用；甲、乙分开', WEB, async k => {
  await go(k, 'sup', 'AdmHealth.html?s=oss'); await k.fill('存储桶', 'demo-half'); await k.p.locator('.adm-q button', { hasText: '短信' }).click(); await k.wait(40); ok(await k.has('改过，没启用'), '没标出来'); await k.p.locator('.adm-q button', { hasText: '对象存储' }).click(); await k.wait(40); eq(await k.p.getByLabel('存储桶').inputValue(), 'demo-half', '草稿没了');
  const b = await tab(k); await b.open(A + 'AdmHealth.html?s=oss'); await b.fill('存储桶', 'demo-other'); await run(b); await front(k); await run(k); ok((await said(k)).includes('在别处改过'), '盖掉了别处的'); eq((await svc(k, 'oss')).v.bucket, 'demo-other', '写进去了'); await k.tap('知道了'); await k.tap('看最新的'); eq(await k.p.getByLabel('存储桶').inputValue(), 'demo-other', '不是最新的');
  await k.fill('存储桶', 'demo-cs'); await k.tap('检查并启用', { wait: 50 }); await js(k, () => Adm.set('cs')); await k.wait(700); eq((await svc(k, 'oss')).v.bucket, 'demo-other', '换成客服还能启用'); await js(k, () => { Adm.set('sup'); Page.sample.set('b'); }); await k.wait(100); eq((await svc(k, 'oss')).v.bucket, 'demo-files', '乙跟着变了');
});
for (const who of ['cs', 'fin', 'acc', 'ops']) test('十六轮U6 ' + who + ' 直接打开系统设置的网址：都只能看，没有能写的入口', WEB, async k => {
  for (const [f, L] of [['AdmHealth.html?s=oss', ['检查并启用', '重新检查']], ['AdmLines.html', ['发布', '检查全部', '退回这一版', '检查主线路', '停用备用线路 1']], ['AdmSettings.html?g=all', ['保存修改', '让修改生效']], ['AdmFeatures.html', ['保存修改']], ['AdmAdmins.html', ['添加管理员', '修改', '停用', '重置密码']], ['AdmRoles.html', ['添加角色', '保存修改', '修改权限']]]) {
    await go(k, who, f); ok(await k.has('这一页只能看'), f + ' 没说明'); for (const t of L) eq(await k.p.getByRole('button', { name: t, exact: true }).count(), 0, f + ' 还有「' + t + '」'); eq(await k.p.locator('main input:enabled:not([type=search]):not([aria-label*=搜索]), main select:enabled, main [role=switch]:enabled').count(), 0, f + ' 还有能改的框'); }
  eq(await js(k, async () => 1), 1, ''); await k.open(A + 'AdmHealth.html'); const r = await js(k, async () => { const n = Svc.get('oss'); return JSON.stringify(await new Promise(y => { const p = Svc.save('oss', { p: n.p, v: { ...n.v, bucket: 'demo-hack' }, sec: {}, ver: n.ver, brand: Page.sample.id() }, Adm.id()); p && p.then ? p.then(y) : y(p); })); }); ok(r.includes('没有这项权限'), '绕过页面能写：' + r); eq((await svc(k, 'oss')).v.bucket, 'demo-files', '写进去了');
});

/* ---------- U6 线路 ---------- */
const live = k => js(k, () => { const g = Lines.get(); return g.ver + ' ' + JSON.stringify(g.live); });
test('十六轮U6 线路：检查全部，接口和消息的结果分开；草稿不影响用户，发布前列出差异，能退回去', WEB, async k => {
  await go(k, 'sup', 'AdmLines.html'); const v12 = await live(k); await out(k, 'b-im'); await k.tap('检查全部', { wait: 700 }); const card = n => k.p.locator('.adm-line', { hasText: n }).first().innerText().then(t => t.replace(/\s+/g, ' ')); all(await card('备用线路 1'), ['接口正常', '消息：连不上']); all(await card('主线路'), ['接口正常', '消息正常']); await out(k, '');
  await k.fill('备用线路 2接口地址', 'https://api-c.example'); await k.fill('备用线路 2消息地址', 'wss://im-c.example'); eq(await live(k), v12, '还没发布就变了'); await k.p.reload(); await k.wait(100); eq(await k.p.getByLabel('备用线路 2接口地址').inputValue(), 'https://api-c.example', '草稿没了'); await k.tap('检查全部', { wait: 700 }); await k.tap('发布'); const t = await said(k); all(t, ['发布第 13 版', '备用线路 2 接口地址 （没有） → https://api-c.example', '备用线路 2 消息地址']); ok(!t.includes('主线路'), '没改的也列出来了');
  await k.tap('发布', { in: DLG, wait: 100 }); ok((await live(k)).startsWith('13 ') && (await live(k)).includes('api-c'), '没发布'); await k.p.getByRole('button', { name: '退回这一版' }).first().click(); await k.wait(60); all(await said(k), ['退回到第 12 版', 'https://api-c.example → （没有）']); await k.tap('退回', { in: DLG, wait: 100 }); eq(await live(k), v12.replace(/^12/, '14'), '没有退回去'); ok(await k.has('退回到第 12 版') && await k.has('第 14 版'), '记录'); eq((await logs(k, '发布线路')).length + (await logs(k, '退回线路版本')).length, 2, '日志');
});
test('十六轮U6 线路：发布失败、退回失败都保留原来那版和草稿；别处先发布了，要重新核对', WEB, async k => {
  await go(k, 'sup', 'AdmLines.html'); const v = await live(k); await k.fill('备用线路 1接口地址', 'https://api-x.example'); await k.tap('检查全部', { wait: 700 }); await js(k, () => Page.now.setState({ pub: 'fail' })); await k.tap('发布'); await k.tap('发布', { in: DLG, wait: 100 }); ok(await k.has('用户用的仍是第 12 版'), '没说明'); eq(await live(k), v, '失败却变了'); eq(await k.p.getByLabel('备用线路 1接口地址').inputValue(), 'https://api-x.example', '草稿没了');
  await k.p.getByRole('button', { name: '退回这一版' }).first().click(); await k.wait(40); await k.tap('退回', { in: DLG, wait: 100 }); ok(await k.has('没有退回去'), '退回失败没说明'); eq(await live(k), v, '退回失败却变了'); await js(k, () => Page.now.setState({ pub: '' }));
  await k.tap('发布'); const b = await tab(k, null, DEAF); await b.open(A + 'AdmLines.html'); await b.tap('发布'); await b.tap('发布', { in: DLG, wait: 100 }); await front(k); if (await k.p.locator(DLG).count()) await k.tap('发布', { in: DLG, wait: 100 }); ok((await live(k)).startsWith('13 '), '发布了两次：' + await live(k)); await k.open(A + 'AdmLines.html'); await k.tap('停用备用线路 1'); await k.tap('发布'); all(await said(k), ['→ （没有）', '只有一条线路能用']);
});

/* ---------- U7 签到、通知 ---------- */
test('十六轮U7 运营从首页点进来，直接是发放失败的那几笔；提交申请后不能再提交；规则另放一处', WEB, async k => {
  await go(k, 'ops', 'AdmHome.html?clean=1'); await k.p.locator('.adm-work a', { hasText: '签到奖励发放失败' }).click(); await k.wait(150); eq(await k.p.getByRole('tab', { name: '记录' }).getAttribute('aria-selected'), 'true', '不是记录'); const r = await k.p.locator('tbody tr').allInnerTexts(); ok(r.length > 0 && r.every(t => t.includes('发放失败')), '混进了别的：' + r.length); eq(await k.p.getByRole('button', { name: '补发' }).count(), 0, '运营能补发');
  await k.p.getByRole('button', { name: '申请处理' }).first().click(); await k.wait(60); ok(await k.p.locator(DLG).count(), '没有确认'); await k.open(A + 'AdmCheckin.html'); eq(await k.p.getByLabel('每天奖励').count(), 0, '一进来是规则'); await k.p.getByRole('tab', { name: '规则' }).click(); await k.wait(40); eq(await k.p.getByRole('button', { name: '保存修改' }).count(), 0, '运营能改规则');
});
test('十六轮U7 系统通知：缺什么指什么；预览里看得到范围、时间和内容；确认一次只记一条，等审核，不会真的发', WEB, async k => {
  await go(k, 'ops', 'AdmNotice.html'); await k.tap('预览并提交'); all(await main(k), ['请填写标题', '请填写内容']); eq(await k.p.locator(DLG).count(), 0, '没填就能提交'); await k.fill('标题', '元旦客服时间'); await k.fill('内容', '元旦期间客服照常在线。'); await k.p.getByLabel('发给谁').selectOption('one'); await k.fill('用户账号', 'nobody_x'); await k.tap('预览并提交'); ok(await k.has('没有找到'), '不存在的账号');
  await k.p.getByLabel('发给谁').selectOption('my'); await k.p.getByLabel('什么时候发').selectOption('定时发送'); await k.fill('发送时间', '2026-12-27T09:00'); await k.tap('预览并提交'); ok(await k.has('要晚于现在'), '过去的时间'); await k.fill('发送时间', '2026-12-31T09:00'); await k.p.reload(); await k.wait(100); eq(await k.p.getByLabel('标题').inputValue(), '元旦客服时间', '草稿没了'); await k.tap('预览并提交'); all(await said(k), ['元旦期间客服照常在线', '马来西亚地区（6,346 人）', '12-31 09:00', '不能撤回']);
  await k.tap('回去修改'); eq(await k.p.getByLabel('内容').inputValue(), '元旦期间客服照常在线。', '回来没了'); await k.tap('预览并提交'); await k.tap('确认提交', { wait: 100 }); const t = await main(k); all(t, ['元旦客服时间 马来西亚地区', '等待审核']); eq((await logs(k, '提交系统通知')).length, 1, '日志'); eq(await k.p.getByLabel('标题').inputValue(), '', '没清空');
  await go(k, 'cs', 'AdmNotice.html'); eq(await k.p.getByRole('button', { name: '预览并提交' }).count(), 0, '客服能发');
});

/* ---------- U8 对账、额度、参数、角色 ---------- */
test('十六轮U8 对账：先看差额、没查清的来款和要核对的单子；差额是零也看得到没查清的；去核对再回来还是这一天', WEB, async k => {
  await go(k, 'fin', 'AdmFunds.html'); const t = await main(k); all(t, ['相差（元） 0.00', '还没查清是谁的来款（元） 2,000.00', '要核对的单子 1 笔', 'CZ20261226141503318']); ok(t.indexOf('相差（元）') < t.indexOf('需要人工核对') && t.indexOf('需要人工核对') < t.indexOf('近 14 天'), '顺序不对'); eq(await k.p.locator('.adm-bars').count(), 0, '走势图一开始就展开');
  await k.p.getByLabel('对账日期').fill('2026-12-26'); await k.wait(60); await k.p.locator('a', { hasText: /^核对$/ }).first().click(); await k.wait(200); ok(k.p.url().includes('CZ20261226141503318'), '不是那一单'); await k.p.locator('main a, main button').filter({ hasText: /返回|回到/ }).first().click(); await k.wait(200); eq(await k.p.getByLabel('对账日期').inputValue(), '2026-12-26', '回来不是那一天');
});
test('十六轮U8 额度分四组：一开始只展开一组，收起时看得到数字；共用的写明影响两边；确认时只列改过的', WEB, async k => {
  await go(k, 'fin', 'AdmLimits.html'); ok(await k.p.locator('main .adm-fold input').count() <= 5, '十一个框一起出来'); all(await main(k), ['单笔最多 50,000 元', '红包和转账共用', '没领取就退回']); await k.p.getByRole('button', { name: /^短时间窗口/ }).click(); await k.wait(40); ok(await k.has('红包和转账会一起变'), '没写影响');
  await k.p.getByRole('button', { name: /^转账/ }).click(); await k.wait(40); await k.fill('转账 单笔转账最多', '40000'); await k.p.getByRole('button', { name: /^转账/ }).click(); await k.wait(40); ok(await k.has('改了 1 项'), '收起后看不出改过'); await k.tap('保存 1 项修改'); const s = await said(k); ok(s.includes('单笔转账最多') && !s.includes('单个红包最多'), '列得不对：' + s);
});
test('十六轮U8 注册和参数分组保存：切换不丢草稿，存一组不带上另一组', WEB, async k => {
  await go(k, 'sup', 'AdmSettings.html'); await k.fill('可以注册的地区', '中国'); await k.p.getByRole('tab', { name: '钱包' }).click(); await k.fill('财务工作时间', '每天 9:00 到 21:00'); ok(await k.p.getByRole('tab', { name: '注册与邀请（改了 1 项）' }).count(), '没标出来'); await k.tap('保存修改'); const s = await said(k); ok(s.includes('财务工作时间') && !s.includes('地区'), '带上了另一组：' + s); await k.tap('保存', { in: DLG, wait: 80 });
  eq(await js(k, () => { const p = TopUp.S.get('params', {}); return [p.hours, p.area].join('|'); }), '每天 9:00 到 21:00|', '存的'); await k.p.getByRole('tab', { name: /^注册与邀请/ }).click(); await k.wait(30); eq(await k.p.getByLabel('可以注册的地区').inputValue(), '中国', '草稿没了');
});
test('十六轮U8 钱包状态放在一处：只停一家充值，提现、已有的单子和另一家都不受影响；三种关法分得清', WEB, async k => {
  await go(k, 'sup', 'AdmSettings.html?g=pay'); all(await main(k), ['所有品牌的零钱 开着', '示例品牌甲的零钱 开着', '示例品牌甲的充值 开着']); await k.p.getByLabel('充值', { exact: true }).selectOption('停用'); await k.tap('保存修改'); await k.tap('保存', { in: DLG, wait: 80 }); all(await main(k), ['停着，只影响示例品牌甲。提现、已经提交的充值照常', '能提现，能看账单']); await js(k, () => Page.sample.set('b')); await k.wait(100); all(await main(k), ['示例品牌乙的充值 开着']);
  await js(k, () => Feat.set('wallet', false)); await k.p.reload(); await k.wait(100); all(await main(k), ['关着，所有品牌都不能用']);
});
test('十六轮U8 角色权限：先选岗位看能做什么，不一次摆出一百多个框；只确认有变化的，资金权限给不了别的岗位', WEB, async k => {
  await go(k, 'sup', 'AdmRoles.html'); eq(await k.p.locator('main input[type=checkbox]').count(), 0, '一开始就有勾选框'); await k.p.locator('.adm-q button', { hasText: '财务主管' }).click(); await k.wait(40); ok((await main(k)).includes('冻结、解冻零钱'), '看不到能做什么'); await k.p.locator('.adm-q button', { hasText: '客服' }).click(); await k.tap('修改权限'); ok(await k.p.getByRole('switch', { name: '提现审核、打款' }).isDisabled(), '客服能给资金权限');
  await k.p.getByRole('switch', { name: '审核动态、处理申诉' }).click(); await k.wait(40); await k.tap('保存 1 项修改'); const s = await said(k); all(s, ['客服：审核动态、处理申诉 可以 → 不可以', '小何']); eq((s.match(/→/g) || []).length, 1, '列了没变的'); await k.tap('保存', { in: DLG, wait: 80 }); eq((await logs(k, '修改角色权限')).length, 1, '日志'); await k.p.reload(); await k.wait(100); ok((await k.p.locator('.adm-q button', { hasText: '客服' }).innerText()).includes('能做 4 项'), '刷新后没了');
  await k.p.getByRole('button', { name: /^完整对照表/ }).click(); await k.wait(60); eq(await k.p.locator('main input[type=checkbox]').count(), 110, '对照表不完整'); await k.tap('添加角色'); await k.fill('角色名称', '客服组长'); await k.tap('添加', { in: DLG, wait: 100 }); ok((await k.p.locator('.adm-q button', { hasText: '客服组长' }).innerText()).includes('能做 4 项'), '没照着来'); eq(await k.p.getByRole('switch', { name: '管理角色权限' }).isDisabled(), true, '新角色能管权限');
});
test('十六轮 后台页面上没有给研发看的讨论文字', WEB, async k => {
  await go(k, 'sup', 'AdmHome.html'); for (const f of ['AdmHealth', 'AdmLines', 'AdmSettings', 'AdmFeatures', 'AdmAdmins', 'AdmRoles', 'AdmFunds', 'AdmLimits', 'AdmCheckin', 'AdmNotice', 'AdmWithdraw', 'AdmTopup', 'AdmFriend']) { await k.open(A + f + '.html' + (f === 'AdmSettings' ? '?g=all' : '')); const t = await main(k), m = t.match(/还没有定|待确认业务|现有系统|需开发|以部署配置为准|按部署能力|规则还没/); ok(!m, f + ' 有「' + (m && m[0]) + '」'); }
});
test('十六轮U6 只用键盘：选服务、填写、检查并启用；线路确认框 Esc 关掉不发布', WEB, async k => {
  await go(k, 'sup', 'AdmHealth.html'); const kb = k.p.keyboard, at = () => js(k, () => { const e = document.activeElement; return e.getAttribute('aria-label') || (e.closest('.k-field') || e).innerText.replace(/\s+/g, ' ').trim(); }), until = async (w, n = 60) => { for (let i = 0; i < n; i++) { await kb.press('Tab'); if ((await at()).startsWith(w)) return; } throw Error('Tab 走不到「' + w + '」'); };
  await k.p.locator('main button').first().focus(); await until('音视频通话'); await kb.press('Enter'); await k.wait(60); await until('通话服务地址'); await kb.press('ControlOrMeta+A'); await kb.type('wss://rtc-b.example/ws'); eq(await k.p.getByLabel('通话服务地址', { exact: true }).inputValue(), 'wss://rtc-b.example/ws', '没有全选，框里不只有新地址'); await until('检查并启用'); await kb.press('Enter'); await k.wait(750); ok(await k.has('检查都通过了，已生效'), '键盘启用不了'); eq((await svc(k, 'rtc')).v.host, 'wss://rtc-b.example/ws', '没存');
  await k.open(A + 'AdmLines.html'); await k.tap('停用备用线路 1'); const v = await live(k); await k.p.getByRole('button', { name: '发布', exact: true }).focus(); await kb.press('Enter'); await k.wait(80); eq(await k.p.locator(DLG).count(), 1, '没打开'); await kb.press('Escape'); await k.wait(80); eq(await k.p.locator(DLG).count(), 0, 'Esc 没关'); eq(await live(k), v, 'Esc 却发布了');
});
