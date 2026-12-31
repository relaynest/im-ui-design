// 第十轮：充值金额跟着充值单走、后台充值上限两端生效、注册结果只看提交的那一次、返回结果时按最新规则核对、权限说明
const { test, eq, ok, APP, WEB } = require('../test.js');
const tab = async (k, size, init) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (init) await p.addInitScript(init); const [w, h] = size || WEB; await p.setViewportSize({ width: w, height: h }); return k.on(p); };
const DLG = '[role=dialog]', js = (k, fn, x) => k.p.evaluate(fn, x), front = async k => { await k.p.bringToFront(); await k.wait(60); }, txt = async k => (await k.text()).replace(/\s+/g, ' ');
/* 挡住标签页之间的通知，模拟一直停在旧画面的标签页 */
const DEAF = () => addEventListener('storage', e => e.stopImmediatePropagation(), true), TWO = [['收到通知', null], ['没收到通知', DEAF]];
const ST = 'admin/AdmSettings.html?clean=1&g=all', CAP = '单笔充值最多', field = (k, l) => k.p.getByLabel(l, { exact: true }).first(), put = async (k, l, v) => { await field(k, l).fill(v); await k.wait(30); };
const press = (k, t) => k.p.getByRole('button', { name: t, exact: true }).last().click().then(() => k.wait(60)), save = async k => { await press(k, '保存修改'); await press(k, '保存'); eq(await k.p.locator(DLG).count(), 0, '弹窗没关'); };
const cap = async (a, v) => { await front(a); await put(a, CAP, v); await save(a); };
const orders = k => js(k, () => { TopUp.S.load(); return TopUp.S.get('topups', []); }), live = async k => (await orders(k)).filter(o => o.st === 'new' || o.st === 'wait'), oid = k => new URL(k.p.url()).searchParams.get('o');
/* 两端的充值：type 填金额，next 点下一步，shot 传截图，send 提交，edit 返回修改，pay 看转账说明里的金额，done 看结果里的金额 */
const E = {
  App: { size: APP, open: k => k.open('app/TopUp.html?clean=1'), type: async (k, v) => { for (let i = 0; i < 14 && !(await txt(k)).includes('¥ 0 '); i++) await k.p.getByRole('button', { name: /^(删除|⌫)$/ }).click(); for (const c of v) await k.p.getByRole('button', { name: c, exact: true }).last().click(); await k.wait(30); }, next: k => k.p.getByText('下一步', { exact: true }).last().click().then(() => k.wait(180)), at: async k => k.p.url().includes('TopUpPay.html'), shot: async k => { await k.p.locator('button:has-text("上传转账截图")').first().click(); await k.wait(60); await k.tap('从相册选'); await k.wait(60); }, send: k => k.p.getByText('我已转账，提交', { exact: true }).last().click().then(() => k.wait(210)), edit: k => k.tap('返回', { wait: 120 }) },
  网页版: { size: WEB, open: async k => { await k.open('web/WebWallet.html?clean=1'); await k.tap('充值', { in: '.ww-bal' }); }, type: (k, v) => put(k, '充值金额（元）', v), next: k => press(k, '下一步'), at: k => k.has('转账并上传凭证'), shot: k => press(k, '上传转账截图'), send: k => press(k, '我已转账，提交'), edit: k => press(k, '返回修改') }
};
const yuan = v => (+v).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/* 网页版只看弹窗里的，背后的账单本来就有别的金额 */
const see = async (k, v, id, w) => { const d = k.p.locator(DLG), t = (await d.count() ? await d.last().innerText() : await k.text()).replace(/\s+/g, ' '); ok(t.includes('¥ ' + yuan(v)) || t.includes(yuan(v) + ' 元'), w + ' 金额不是 ' + yuan(v) + '：' + t.slice(0, 160)); if (v !== '500') ok(!t.includes('500.00') || yuan(v).includes('500.00'), w + ' 出现 500.00'); eq(oid(k), id, w + ' 单号'); const o = (await orders(k)).find(o => o.id === id); eq(o.fen, Math.round(v * 100), w + ' 存的分'); ok(t.includes(o.code), w + ' 附言不是这一笔的'); };

/* ---------- 01 金额跟着充值单走 ---------- */
for (const [name, e] of Object.entries(E)) {
  test('十轮01 ' + name + '：各种金额从输入到提交结果都一样，刷新、返回修改也一样', e.size, async k => {
    for (const v of ['0.01', '100', '300', '500', '1000', '88.88']) {
      await e.open(k); await e.type(k, v); await e.next(k); ok(await e.at(k), v + ' 没到转账说明'); const id = oid(k); ok(/^CZ\d+$/.test(id), '没有单号'); await see(k, v, id, '转账说明'); await k.p.reload(); await k.wait(120); await see(k, v, id, '刷新后');
      await e.edit(k); if (name === 'App') ok((await txt(k)).includes('¥ ' + v + ' '), '返回修改的金额'); else eq(await field(k, '充值金额（元）').inputValue(), v, '返回修改的金额'); await e.next(k); await see(k, v, id, '没改再下一步');
      await e.shot(k); await e.send(k); await see(k, v, id, '提交结果'); ok(await k.has('等财务核对') && await k.has(id), '结果页'); eq((await orders(k)).find(o => o.id === id).st, 'wait', '状态'); await k.p.reload(); await k.wait(120); await see(k, v, id, '结果页刷新');
    }
    eq((await live(k)).length, 6, '多开了单');
  });
  for (const [how, init] of TWO) test('十轮01 ' + name + '：一边改了金额，另一边停在旧的一笔，不能再按旧金额提交（' + how + '）', e.size, async k => {
    await e.open(k); await e.type(k, '300'); await e.next(k); await e.shot(k); const a = oid(k), b = await tab(k, e.size, init); await b.p.goto(k.p.url()); await b.wait(120); await see(b, '300', a, '另一边');
    await front(k); await e.edit(k); await e.type(k, '200'); await e.next(k); const n = oid(k); ok(n !== a, '改了金额还是同一笔'); await see(k, '200', n, '改过以后'); eq((await orders(k)).find(o => o.id === a).st, 'void', '旧的没作废');
    await front(b); if (init) await e.send(b); ok(await b.has('金额改过了') && !(await b.has('等财务核对')), '旧的还能提交'); await b.tap('看改过的那一笔', { wait: 150 }); await see(b, '200', n, '看改过的'); eq((await live(k)).length, 1, '有效的笔数');
  });
  test('十轮01 ' + name + '：连开两笔、两个标签页各是各的，另一边提交过就不再提交', e.size, async k => {
    await e.open(k); await e.type(k, '300'); await e.next(k); const a = oid(k), b = await tab(k, e.size, DEAF); await e.open(b); await e.type(b, '88.88'); await e.next(b); const c = oid(b); ok(a !== c, '单号一样');
    await see(k, '300', a, '第一笔'); await see(b, '88.88', c, '第二笔'); await k.p.reload(); await k.wait(120); await see(k, '300', a, '第一笔刷新'); await e.shot(b); await e.send(b); await see(b, '88.88', c, '第二笔提交'); eq((await orders(k)).find(o => o.id === a).st, 'new', '第一笔被带着提交了');
    const d = await tab(k, e.size, DEAF); await d.p.goto(k.p.url()); await d.wait(120); await front(k); await e.shot(k); await e.send(k); await front(d); await e.send(d); ok(await d.has(name === 'App' ? '这笔充值已经提交' : '等财务核对'), '另一边没说明'); eq((await live(k)).length, 2, '笔数');
  });
}
test('十轮01 没有这一笔时，只给重新填写的入口，不显示 500 元；换品牌也看不到', APP, async k => {
  for (const u of ['app/TopUpPay.html', 'app/TopUpPin.html']) for (const q of ['', '?o=CZ20261228103512044', '?o=x']) { await k.open(u + q); const t = await txt(k); ok(t.includes('没有找到这笔充值') && !/\d\.\d\d|CZ\d/.test(t), u + q + '：' + t); ok(!(await k.has('我已转账')), '还能提交'); } await k.tap('去填金额', { wait: 120 }); ok(k.file().startsWith('TopUp.html'), '没回到填写');
  await E.App.next(k); const u = k.p.url(); await see(k, '500', oid(k), '500 元'); await js(k, () => Page.sample.set('b')); await k.wait(120); ok(await k.has('没有找到这笔充值'), '乙看到了甲的'); eq((await live(k)).length, 0, '乙的笔数'); await js(k, () => Page.sample.set('')); await k.p.goto(u); await k.wait(120); ok(await k.has('¥ 500.00'), '切回来没有了');
});
test('十轮01 App 撤回后不能再按它转账', APP, async k => {
  await E.App.open(k); await E.App.type(k, '300'); await E.App.next(k); const u = k.p.url(); await E.App.shot(k); await E.App.send(k); await k.p.evaluate(() => Feat.set('proposal', true)); await k.wait(30); await k.tap('撤回这次充值'); await k.tap('撤回', { wait: 150 }); ok(k.file().startsWith('Wallet.html'), '没回钱包'); await k.p.goto(u); await k.wait(120); ok(await k.has('这笔充值已经撤回') && !(await k.has('300.00')), '还能转');
});

/* ---------- 02 后台上限 ---------- */
for (const [name, e] of Object.entries(E)) {
  test('十轮02 ' + name + '：上限 100 元，99.99 和 100.00 可以，100.01 和 300 不行；上限带角分也准', e.size, async k => {
    await k.as('sup'); const a = await tab(k); await a.open(ST); for (const [c, yes, no, say] of [['100', ['99.99', '100.00'], ['100.01', '300'], '单笔充值最多 100 元'], ['99.99', ['99.99'], ['100'], '单笔充值最多 99.99 元'], ['300', ['300'], ['300.01'], '单笔充值最多 300 元']]) {
      await cap(a, c); await a.p.reload(); await a.wait(100); eq(await field(a, CAP).inputValue(), c, '后台重新打开'); await front(k);
      for (const v of yes) { await e.open(k); await e.type(k, v); await e.next(k); ok(await e.at(k), c + ' 时 ' + v + ' 不能充'); await see(k, v, oid(k), '转账说明'); }
      for (const v of no) { await e.open(k); await e.type(k, v); await e.next(k); ok(!(await e.at(k)) && await k.has(say), c + ' 时 ' + v + ' 没拦住'); }
    }
  });
  for (const [how, init] of TWO) test('十轮02 ' + name + '：填好以后调低上限，新的一笔按新上限；已经开出来的照旧（' + how + '）', e.size, async k => {
    await k.as('sup'); const a = await tab(k), b = await tab(k, e.size, init), c = await tab(k, e.size, init); await a.open(ST); await e.open(b); await e.type(b, '300'); await e.open(c); await e.type(c, '300'); await e.next(c); const id = oid(c); await cap(a, '100');
    await front(b); await e.next(b); ok(!(await e.at(b)) && await b.has('单笔充值最多 100 元'), '旧页面还能开 300'); await front(c); await see(c, '300', id, '已经开出来的'); await c.p.reload(); await c.wait(120); await e.shot(c); await e.send(c); await see(c, '300', id, '提交'); eq((await live(c)).length, 1, '笔数');
  });
}
test('十轮02 保存失败不生效；以前存过读不懂的值按 50,000 算；甲、乙分开；红包和转账额度不影响', WEB, async k => {
  const get = () => js(k, () => TopUp.cap()); await k.as('sup'); await k.open('admin/AdmSettings.html?g=all'); eq(await field(k, CAP).inputValue(), '50000', '示例初值'); for (const t of ['演示', '保存失败', '收起']) await k.tap(t);
  await put(k, CAP, '100'); await press(k, '保存修改'); await press(k, '保存'); ok(await k.has('没有保存成功'), '没提示'); eq(await get(), 5000000, '失败了却生效'); await press(k, '重试'); eq(await get(), 10000, '重试以后');
  await js(k, () => Page.sample.set('b')); await k.wait(150); eq(await field(k, CAP).inputValue(), '50000', '乙跟着变了'); await cap(k, '200.50'); eq(await get(), 20050, '乙'); await js(k, () => Page.sample.set('')); await k.wait(150); eq(await field(k, CAP).inputValue(), '100', '甲被改了');
  for (const x of ['abc', '0', '', '-5', '1.555', '99999999999']) { await js(k, x => TopUp.S.set('params', { ...TopUp.S.get('params', {}), topup: x }), x); eq(await get(), 5000000, '旧值 ' + x); } await k.p.reload(); await k.wait(100); eq(await field(k, CAP).inputValue(), '50000', '后台显示的旧值');
  await js(k, () => Page.sample.of(Page.store, 1).set('limits', { v: { rpMax: '1', trMax: '1' }, eff: { rpMax: '1', trMax: '1' } })); await E.网页版.open(k); await E.网页版.type(k, '300'); await E.网页版.next(k); ok(await E.网页版.at(k), '用了别的额度');
});
test('十轮02 上限可以填两位小数，不能超过系统能记的金额；邀请人数和分钟数还是整数，0 都不行', WEB, async k => {
  await k.as('sup'); await k.open(ST); const bad = async (l, x) => { await put(k, l, x); await press(k, '保存修改'); eq(await k.p.locator(DLG).count(), 0, l + ' 填 ' + x + ' 能保存'); return field(k, l).evaluate(i => document.getElementById(i.getAttribute('aria-describedby')).textContent); };
  ok((await bad(CAP, '100000000.01')).includes('不能超过'), '超过系统上限'); ok((await bad(CAP, '0')).includes('大于 0'), '0'); ok((await bad(CAP, '1.555')).includes('最多两位小数'), '三位小数'); for (const [v, s] of [['99.99', '99.99'], ['1234.5', '1234.50'], ['100000000', '100000000'], ['0.01', '0.01']]) { await cap(k, v); await k.p.reload(); await k.wait(80); eq(await field(k, CAP).inputValue(), s, '存的 ' + v); }
  for (const l of ['每人最多邀请', '多久没操作自动退出后台']) for (const x of ['0', '1.5']) { ok((await bad(l, x)).includes('大于 0 的整数'), l + x); await put(k, l, '30'); } for (const l of ['每人最多邀请', '多久没操作自动退出后台']) ok((await k.p.locator('.k-set', { hasText: l }).innerText()).includes('演示'), l + ' 没写演示');
});

/* ---------- 03、04 注册 ---------- */
const reg = (k, o) => js(k, o => { Page.store.load(); Reg.set(o); }, o), tick = k => k.p.locator('.k-agree input').first().click(), P = 'demo_7654', go = k => k.p.getByRole('button', { name: '注册', exact: true }).click(), wait = k => k.wait(650);
const fillIn = async (k, desk, o = {}) => { const l = o.sms ? [['手机号', '13700000007']] : [['账号', o.acc || 'demo_user7']]; if (o.sms) { await put(k, '手机号', '13700000007'); await k.p.getByRole('button', { name: '获取验证码' }).click(); await k.wait(40); await put(k, desk ? '短信验证码' : '验证码', '123456'); } else await put(k, ...l[0]); if (desk) await put(k, '昵称', '示例'); await put(k, '密码', P); if (!o.sms || desk) await put(k, '确认密码', P); if (o.inv !== '') await put(k, '邀请码', o.inv || 'AB12CD'); await tick(k); };
/* 变更要发生在等待期内，否则这一项没有测成 */
const during = async (b, fn) => { ok(await b.has('正在注册'), '测试未完成：没有进入等待'); await fn(); ok(await js(b, () => !!Page.now.state.busy), '测试未完成：变更太迟'); };
const late = async k => { for (const t of ['演示', '返回结果时', '收起']) await k.tap(t); };
for (const [name, size, u, login] of [['App', APP, 'app/Register.html', 'LoginPwd'], ['网页版', WEB, 'web/WebRegister.html', 'WebLogin']]) {
  const desk = size === WEB;
  test('十轮03 ' + name + '：等待时不能改，结果和去登录都是提交的那个；连点一次；失败后改号重试', size, async k => {
    const T = await tab(k); await T.open(ST); await k.open(u + '?clean=1'); await fillIn(k, desk); await front(k); await go(k); await js(k, () => { [...document.querySelectorAll('button')].filter(e => /注册/.test(e.textContent)).forEach(e => e.click()); });
    for (const l of ['账号', '密码', '确认密码', '邀请码']) ok(!(await field(k, l).isEnabled()), l + ' 还能改'); ok(!(await k.p.locator('.k-agree input').isEnabled()), '勾选还能改'); await js(k, () => Page.now.setState(s => ({ f: { ...s.f, acc: 'demo_user8' } }))); await wait(k); let t = await txt(k); ok(t.includes('已登录：demo_user7') && !t.includes('demo_user8'), '结果：' + t);
    await k.open(u); ok(!(await k.has('已登录')) && (await field(k, '账号').inputValue()) === '', '返回重进还是上次的'); for (const x of ['演示', '返回结果时']) await k.tap(x); await k.p.locator('.k-demo').getByRole('button', { name: '失败', exact: true }).last().click(); await k.tap('收起'); await fillIn(k, desk); await go(k); await during(k, () => reg(T, { mode: 'closed' })); await wait(k); ok(await k.has('这次没有注册'), '没拦住'); await reg(T, { mode: 'invite' }); await front(k); await js(k, () => Page.now.forceUpdate()); await k.wait(60);
    ok(await field(k, '账号').isEnabled(), '失败后不能改'); eq(await field(k, '账号').inputValue(), 'demo_user7', '内容没了'); await put(k, '账号', 'demo_user9'); await go(k); await js(k, () => Page.now.setState(s => ({ f: { ...s.f, acc: 'demo_user8' } }))); await wait(k); t = await txt(k); ok(t.includes('账号 demo_user9 已经建好') && !t.includes('demo_user8'), '自动登录失败：' + t);
    await k.tap('去登录', { wait: 120 }); ok(k.p.url().includes(login + '.html?acc=demo_user9') && !k.p.url().includes(P), '网址 ' + k.p.url()); eq(await field(k, desk ? '手机号或账号' : '账号').inputValue(), 'demo_user9', '去登录预填'); ok(!(await js(k, () => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))).includes(P), '密码存下来了');
  });
  test('十轮03 ' + name + '短信注册：手机号、区号按提交的显示，等待时不能改', size, async k => {
    const T = await tab(k); await T.open(ST); await reg(T, { app: 'sms', web: 'follow' }); await k.open(u + '?clean=1'); await fillIn(k, desk, { sms: 1 }); await go(k); for (const l of ['手机号', '国家和地区', desk ? '短信验证码' : '验证码']) ok(!(await field(k, l).isEnabled()), l + ' 还能改'); await js(k, () => Page.now.setState(s => ({ f: { ...s.f, tel: '13700000008', zone: '+60' } }))); await wait(k); const t = await txt(k); ok(t.includes('已登录：+86 13700000007') && !t.includes('0008'), t); ok(!k.p.url().includes('123456') && !k.p.url().includes(P), '网址里有验证码或密码');
  });
  for (const [how, init] of TWO) test('十轮04 ' + name + '：返回结果时按最新规则核对，点注册时受理的不受影响（' + how + '）', WEB, async k => {
    await k.open(ST); const RULE = [['改成邀请注册', { mode: 'invite' }, '请填写邀请码'], ['改成短信注册', { app: 'sms', web: 'follow' }, '注册方式刚刚改了'], ['关闭注册', { mode: 'closed' }, '这次没有注册']];
    for (const [w, o, say] of RULE) for (const x of [true, false]) {
      await reg(k, { mode: 'open', app: 'account', web: 'follow', sms: true }); const b = await tab(k, size, init); await b.open(u); if (x) await late(b); await fillIn(b, desk, { inv: '' }); await go(b); await during(b, () => reg(k, o)); await wait(b); eq(await b.has('注册成功'), !x, w + (x ? ' 返回时' : ' 点击时')); if (x) { ok(await b.has(say) && await b.has('这次没有注册'), w + ' 没说明：' + await txt(b)); if (w !== '关闭注册') eq(await field(b, '密码').inputValue(), P, w + ' 密码没留着'); if (desk && w !== '关闭注册') eq(await field(b, '昵称').inputValue(), '示例', '昵称没留着'); if (o.mode === 'invite') { eq(await field(b, '账号').inputValue(), 'demo_user7', '账号没留着'); await put(b, '邀请码', 'AB12CD'); await go(b); await wait(b); ok(await b.has('已登录：demo_user7'), '补上以后不能注册'); } } await b.p.close();
    }
    for (const x of [true, false]) { await reg(k, { mode: 'open', app: 'sms', web: 'follow', sms: true }); const b = await tab(k, size, init); await b.open(u); if (x) await late(b); await fillIn(b, desk, { sms: 1, inv: '' }); await go(b); await during(b, () => reg(k, { sms: false })); await wait(b); eq(await b.has('注册成功'), !x, '停短信' + x); if (x) ok(await b.has('短信服务刚刚停了，这次没有注册'), '停短信没说明'); await b.p.close(); }
  });
}

/* ---------- 05 权限说明 ---------- */
test('十轮05 权限说明只是说明：分清三种管理员，没定的不放在页面上；权限和日志都没变', WEB, async k => {
  for (const who of ['cs', 'sup']) { await k.as(who); await k.open('admin/AdmAdmins.html?clean=1'); const n = await js(k, () => Adm.logs().length); await k.tap('权限说明'); const t = await txt(k), row = async s => (await k.p.locator('tr', { hasText: s }).first().innerText()).replace(/\s+/g, ' '); for (const s of ['主超级管理员', '普通超级管理员', '获授权的管理员', '不会改变任何人的权限']) ok(t.includes(s), '缺少 ' + s);
    eq(await row('改实名配置'), '改实名配置 可以 可以 不可以 保留期限只管被驳回的资料', '实名配置'); eq(await row('强制后台二次验证'), '强制后台二次验证 可以 不可以 不可以 要不要强制，由各运营方决定', '二次验证'); ok(!/待确认|还没有定/.test(t), '页面上还有没定的讨论'); eq(await k.p.getByRole('button', { name: '保存修改' }).count(), 0, '说明页有保存');
    if (who === 'sup') { await k.tap('登录保护'); await put(k, '锁定时间', '25'); await save(k); await k.open(ST); await field(k, '被驳回的资料保留多久').selectOption('365'); await k.tap('让修改生效'); ok(await k.has('已生效'), who + ' 不能改了'); } eq(await js(k, () => Adm.logs().length), n, who + ' 多了日志'); }
});
