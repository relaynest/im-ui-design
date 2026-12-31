// 第九轮：改成一样的值以后草稿就结束、注册提交时重新核对、三个数字的格式
const { test, eq, ok, APP, WEB } = require('../test.js');
const tab = async (k, size, init) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (init) await p.addInitScript(init); const [w, h] = size || WEB; await p.setViewportSize({ width: w, height: h }); return k.on(p); };
const DLG = '[role=dialog]', dlg = async k => (await k.p.locator(DLG).last().innerText()).replace(/\s+/g, ' '), js = (k, fn, x) => k.p.evaluate(fn, x), front = async k => { await k.p.bringToFront(); await k.wait(90); };
/* 挡住标签页之间的通知，模拟一直停在旧画面的标签页 */
const DEAF = () => addEventListener('storage', e => e.stopImmediatePropagation(), true), TWO = [['收到通知', null], ['没收到通知', DEAF]];
const yes = async (k, t) => { await k.p.locator(DLG).last().getByRole('button', { name: t, exact: true }).click(); await k.wait(80); }, gone = async k => eq(await k.p.locator(DLG).count(), 0, '弹窗没关'), AGAIN = '核对过了，保存';
const demo = async (k, ...l) => { await k.tap('演示'); for (const t of l) await k.tap(t); await k.tap('收起'); };
const field = (k, l) => k.p.getByLabel(l, { exact: true }).first(), val = (k, l) => field(k, l).inputValue(), saveBtn = k => k.p.getByRole('button', { name: /^保存( \d+ 项)?修改$/ }), off = async k => (await saveBtn(k).getAttribute('aria-disabled')) === 'true', press = async k => { if (await off(k)) return; await saveBtn(k).click(); await k.wait(80); }, save = async k => { await press(k); await yes(k, '保存'); await gone(k); };
const put = async (k, l, v) => { const f = field(k, l), t = await f.evaluate(e => e.tagName); if (t === 'SELECT') await f.selectOption(v); else if (t === 'INPUT') await f.fill(v); else if ((await f.getAttribute('aria-checked')) !== v) await f.click(); await k.wait(40); }, get = async (k, l) => ((await field(k, l).evaluate(e => e.tagName)) === 'BUTTON' ? field(k, l).getAttribute('aria-checked') : val(k, l));

/* ---------- 01 两边改成一样以后，旧草稿不再回来 ---------- */
const H = '财务工作时间', AREA = '可以注册的地区', ST = 'admin/AdmSettings.html?clean=1&g=all', LOGIN = async k => { await k.open('admin/AdmAdmins.html?clean=1'); await k.tap('登录保护'); }, page = u => k => k.open(u);
/* [页面, 身份, 打开, 那一项, 原值, 两边改成, 第三个值, 我只改的另一项, 新值] */
const P = [
  ['参数设置', 'sup', page(ST), H, '工作日 9:00 到 18:00', '工作日 10:00 到 17:00', '工作日 9:00 到 16:00', AREA, '示例地区'],
  ['登录保护', 'sup', LOGIN, '锁定时间', '15', '20', '25', '输错次数', '4'],
  ['签到规则', 'sup', page('admin/AdmCheckin.html?t=0&clean=1'), '连续奖励', '0.20', '0.50', '0.60', '每天奖励', '0.30'],
  ['应用名称', 'sup', page('admin/AdmFeatures.html?clean=1'), '应用名称', '', '演示版本甲', '演示版本乙', '单个视频最大', '300'],
  ['功能开关', 'sup', page('admin/AdmFeatures.html?clean=1'), '工作台', 'true', 'false', '', '单个视频最大', '300'],
  ['红包和转账额度', 'fin', page('admin/AdmLimits.html?clean=1&open=all'), '转账 单笔转账最多', '50000', '300', '400', '红包 单个红包最多', '150']];
for (const [name, who, go, f, old, both, third, g, v] of P)
  for (const [how, deaf] of TWO)
    test('九轮01 ' + name + '：两边改成一样，别处再改回原值或改成别的，我只改另一项，不带回旧草稿（' + how + '）', WEB, async k => {
      await k.as(who);
      for (const last of [old, third].filter((x, i) => !i || x)) {
        await go(k); await put(k, f, old); if (!(await off(k))) { await press(k); if (await k.p.locator(DLG).count()) await yes(k, '保存'); }
        const b = await tab(k, null, deaf); await go(b); await go(k); eq(await get(k, f), old, '开始'); for (const p of [k, b]) { await front(p); await put(p, f, both); }
        await front(k); await save(k); await front(b); await press(b); await gone(b); eq(await get(b, f), both, '认定没有修改时'); // 没有修改：这一项到此结束
        await front(k); await put(k, f, last); await save(k); await front(b); await put(b, g, v); await press(b); const t = await dlg(b), mine = t.split('别处')[0]; ok(!mine.includes(both + ' ') && !t.includes('两边都改了'), '旧草稿又出现了：' + t);
        await b.p.locator(DLG).last().getByRole('button', { name: /保存$/ }).click(); await b.wait(80); if (await b.p.locator(DLG).count()) await yes(b, AGAIN); await gone(b); await go(b); eq(await get(b, f), last, '别处最后改的'); eq(await get(b, g), v, '我改的'); await put(b, g, { '可以注册的地区': '中国', 输错次数: '5', 每天奖励: '0.10', 单个视频最大: '500', '红包 单个红包最多': '200' }[g]); await save(b); await b.p.close();
      }
    });
const DAY = '被驳回的资料保留多久', WHO = '谁来审核', LIVE = '让修改生效', kyc = k => js(k, () => { Page.store.load(); const v = Page.store.get('kyc', {}); return [v.who || '客服', v.days || '180'].join(); });
for (const last of ['180', '365'])
  test('九轮01 实名配置：两边都改成 30 天，别处再改成 ' + last + ' 天，我只改审核人', WEB, async k => {
    await k.as('sup'); const b = await tab(k); await b.open(ST); await k.open(ST); await put(k, DAY, '30'); await put(b, DAY, '30'); await front(k); await k.tap(LIVE); await front(b); ok(await b.p.getByRole('button', { name: LIVE }).isDisabled(), '还能生效'); await front(k); await put(k, DAY, last); await k.tap(LIVE); await front(b); eq(await val(b, DAY), last, '画面'); await put(b, WHO, '系统管理员'); await b.tap(LIVE); await gone(b); eq(await kyc(b), '系统管理员,' + last, '结果');
  });
test('九轮01 只结束一样的那一项，其他没保存的都还在；重新改同一项照常算', WEB, async k => {
  await k.as('sup'); const b = await tab(k); await b.open(ST); await put(b, H, '甲时间'); await put(b, AREA, '示例地区'); await b.p.getByRole('radio', { name: /^开放注册/ }).click(); await k.open(ST); await put(k, H, '甲时间'); await save(k); await front(b); eq(await val(b, AREA), '示例地区', '其他草稿没了'); await front(k); await put(k, H, '乙时间'); await save(k); await front(b); await press(b); let t = await dlg(b); ok(t.includes('示例地区') && t.includes('邀请注册 → 开放注册') && !t.includes('甲时间') && !t.includes('两边都改了'), '列得不对：' + t); await yes(b, '再看看');
  await put(b, H, '甲时间'); await press(b); t = await dlg(b); ok(t.includes('乙时间 → 甲时间') && !t.includes('两边都改了'), '重新改的不算：' + t); await yes(b, '保存'); eq(await js(b, () => [Page.store.get('params').hours, Page.store.get('params').area, Reg.get().mode].join()), '甲时间,示例地区,open', '结果');
});
for (const [how, deaf] of TWO)
  test('九轮01 确认框开着时别处改成一样、又改回去：旧草稿不回来，失败重试也不回来（' + how + '）', WEB, async k => {
    await k.as('sup'); const b = await tab(k, null, deaf); await b.open('admin/AdmSettings.html?g=all'); await demo(b, '保存失败'); await put(b, H, '甲时间'); await put(b, AREA, '示例地区'); await press(b); await yes(b, '保存'); ok((await dlg(b)).includes('没有保存成功'), '没说失败'); await k.open(ST); await put(k, H, '甲时间'); await save(k); await front(b); await yes(b, '重试').catch(() => {}); if (await b.p.locator(DLG).count()) { const t = await dlg(b); ok(!t.split('别处')[0].includes('→ 甲时间'), '一样的还列着：' + t); }
    await front(k); await put(k, H, '工作日 9:00 到 18:00'); await save(k); await front(b); if (!(await b.p.locator(DLG).count())) { await put(b, '每人最多邀请', '25'); await press(b); } for (let i = 0; i < 4 && await b.p.locator(DLG).count(); i++) await b.p.locator(DLG).last().getByRole('button', { name: /保存$|重试/ }).click().then(() => b.wait(80)); await gone(b); eq(await js(b, () => { Page.store.load(); const p = Page.store.get('params'); return [p.hours, p.area].join(); }), '工作日 9:00 到 18:00,示例地区', '结果');
  });
test('九轮01 从来没有一样过的草稿不会自己消失：别处改了又改回，我的还在', WEB, async k => {
  await k.as('sup'); const b = await tab(k); await b.open(ST); await put(b, H, '甲时间'); await k.open(ST); await put(k, H, '乙时间'); await save(k); await put(k, H, '工作日 9:00 到 18:00'); await save(k); await front(b); eq(await val(b, H), '甲时间', '草稿没了'); await save(b); eq(await js(b, () => Page.store.get('params').hours), '甲时间', '没保存');
});
test('九轮01 签到：两边都去掉同一档，别处又把它加回来，我只改每天奖励，不会再去掉', WEB, async k => {
  const C = 'admin/AdmCheckin.html?t=0&clean=1', del = async p => { await p.p.getByRole('button', { name: '去掉', exact: true }).first().click(); await p.wait(40); }; await k.as('sup'); const c = await tab(k, null, DEAF); await c.open(C); await put(c, '连续奖励', '0.60'); const b = await tab(k); await b.open(C); await del(b); await k.open(C); await del(k); await save(k); await front(b); await press(b); await gone(b); await front(c); await press(c); await yes(c, '保存'); await yes(c, AGAIN); await gone(c); ok((await js(c, () => Sign.rule().bonus.some(x => x[0] === 3 && x[1] === 60))), '没加回来'); await front(b); await put(b, '每天奖励', '0.30'); await save(b); ok(await js(b, () => Sign.rule().bonus.some(x => x[0] === 3 && x[1] === 60) && Sign.rule().base === 30), '又把那一档去掉了');
});

/* ---------- 02 注册提交时重新核对 ---------- */
const reg = (k, o) => js(k, o => { Reg.set(o); }, o), ENDS = [['App', 'app/Register', APP], ['网页版', 'web/WebRegister', WEB]], fillReg = async (p, desk, inv = 'AB12CD') => { await put(p, '账号', 'demo_user7'); if (desk) await put(p, '昵称', '示例'); await put(p, '密码', 'demo_7654'); await put(p, '确认密码', 'demo_7654'); if (inv) await put(p, '邀请码', inv); await p.p.locator('.k-agree input, .k-agree [role=checkbox]').first().click(); await p.wait(40); }, go = async p => { await p.p.getByRole('button', { name: '注册', exact: true }).click(); await p.wait(60); };
for (const [name, u, size] of ENDS) {
  test('九轮02 ' + name + '：填好以后后台关闭注册，旧页面点注册被拦下，内容还在；重新开放后能注册', WEB, async k => {
    const b = await tab(k, size, DEAF); await b.open(u + '.html?clean=1'); await fillReg(b, size === WEB); await k.open(ST); await reg(k, { mode: 'closed' }); await b.p.bringToFront(); await go(b); await b.wait(700); ok(await b.has('暂不开放注册') && await b.has('这次没有注册') && await b.has('已有账号可以照常登录') && !(await b.has('注册成功')), '没拦住'); await k.p.bringToFront(); await reg(k, { mode: 'invite' }); await b.p.bringToFront(); await js(b, () => Page.now.forceUpdate()); await b.wait(60); eq(await val(b, '账号'), 'demo_user7', '填的内容没了'); await go(b); await b.wait(700); ok(await b.has('注册成功'), '恢复后不能注册');
  });
  test('九轮02 ' + name + '：点了注册、结果还没回来时关闭。点的时候受理就成功，返回时才受理就不成功', WEB, async k => {
    for (const [late, deaf] of [[false, null], [false, DEAF], [true, null], [true, DEAF]]) { await k.open(ST); await reg(k, { mode: 'invite' }); const b = await tab(k, size, deaf); await b.open(u + '.html'); if (late) await demo(b, '返回结果时'); await fillReg(b, size === WEB); await b.p.getByRole('button', { name: '注册', exact: true }).click(); await reg(k, { mode: 'closed' }); await b.wait(30); await b.wait(800); eq(await b.has('注册成功'), !late, (late ? '返回时' : '点的时候') + '受理'); eq(await b.has('这次没有注册'), late, '说明'); await b.p.close(); }
  });
  test('九轮02 ' + name + '：邀请策略、注册方式变了，按最新的核对；连点只提交一次', WEB, async k => {
    const desk = size === WEB; await k.open(ST); await reg(k, { mode: 'open' }); let b = await tab(k, size, DEAF); await b.open(u + '.html?clean=1'); await fillReg(b, desk, ''); await reg(k, { mode: 'invite' }); await b.p.bringToFront(); await go(b); await b.wait(700); ok(await b.has('请填写邀请码') && !(await b.has('注册成功')), '没要邀请码'); await put(b, '邀请码', 'AB12CD');
    await reg(k, { app: 'sms' }); await b.p.bringToFront(); await go(b); await b.wait(700); ok(await b.has('注册方式刚刚改了') && !(await b.has('注册成功')), '按旧方式注册了'); ok(await b.p.getByLabel('手机号', { exact: true }).isVisible(), '没换成短信表单'); await reg(k, { app: 'account' }); await b.p.bringToFront(); await js(b, () => Page.now.forceUpdate()); await b.wait(60);
    const n = await js(b, async () => { let n = 0; const o = Page.now.setState.bind(Page.now); Page.now.setState = (x, d) => { if (x && x.busy === true) n++; return o(x, d); }; const e = [...document.querySelectorAll('button')].find(e => e.textContent === '注册'); e.click(); e.click(); e.click(); await new Promise(r => setTimeout(r, 750)); return n; }); eq(n, 1, '提交次数'); ok(await b.has('注册成功'), '没成功');
  });
}
test('九轮02 短信注册：短信服务关了不能获取验证码、不能注册，恢复后可以', APP, async k => {
  const s = await tab(k); await s.open(ST); await k.p.addInitScript(DEAF); await k.open('app/RegisterSms.html?clean=1'); await put(k, '手机号', '13700000000'); await k.tap('获取验证码'); await put(k, '验证码', '123456'); await put(k, '密码', 'demo_7654'); await put(k, '邀请码', 'AB12CD'); await k.p.locator('.k-agree input, .k-agree [role=checkbox]').first().click(); await reg(s, { sms: false }); await k.p.bringToFront(); await go(k); await k.wait(700); ok(await k.has('短信服务现在不能用') && !(await k.has('注册成功')), '还能注册'); await reg(s, { sms: true }); await k.p.bringToFront(); await go(k); await k.wait(700); ok(await k.has('注册成功'), '恢复后不能注册');
  await reg(s, { sms: false }); await k.open('app/RegisterSms.html?clean=1'); await put(k, '手机号', '13700000000'); await k.p.getByRole('button', { name: '获取验证码' }).click(); await k.wait(60); ok(!(await k.has('验证码已发送')), '还说已发送');
});

/* ---------- 03 三个数字 ---------- */
const NUM = [['单笔充值最多', 'topup', '20000'], ['每人最多邀请', 'invite', '15'], ['多久没操作自动退出后台', 'idle', '45']], par = k => js(k, () => { Page.store.load(); const p = Page.store.get('params', {}); return [p.topup, p.invite, p.idle].join(); });
test('九轮03 三个数字：空白、负号、小数、文字、太大都不能保存，错误在框旁边，草稿还在，改好能存', WEB, async k => {
  await k.as('sup'); await k.open(ST);
  // 充值上限是金额，可以带角分；另外两个只能是整数（第十轮起分开）
  for (const [l, key, good] of NUM) { const cash = key === 'topup', W = cash ? '要填大于 0 的金额，最多两位小数' : '要填大于 0 的整数'; for (const [x, why] of [['', '还没有填'], ['  ', '还没有填'], ['-5', W], [cash ? '1.555' : '1.5', W], ['abc', W], ['1e3', W], ['0', W], ['99999999999', cash ? '太大了，不能超过 100,000,000.00 元' : '太大了，最多 9 位数']]) { await put(k, l, x); await press(k); await gone(k); const f = field(k, l), e = await f.evaluate(i => { const m = document.getElementById(i.getAttribute('aria-describedby') || '-'), a = i.getBoundingClientRect(), b = m && m.getBoundingClientRect(); return [i.getAttribute('aria-invalid'), m && m.textContent, b && b.top - a.bottom < 24 && b.top >= a.bottom - 2, document.activeElement === i, i.value].join('|'); }); ok(e.startsWith('true|') && e.includes(why) && e.endsWith('|true|true|' + x), l + ' 填「' + x + '」：' + e); } await put(k, l, good); eq(await k.p.locator('[aria-invalid=true]').count(), 0, '改好了错误还在'); }
  eq(await par(k), ',,', '错的存进去了'); await save(k); eq(await par(k), '20000,15,45', '改好以后'); await put(k, NUM[0][0], '０２００００'); await press(k); ok(await k.has('没有修改'), '全角和前面带 0 的不算同一个数'); await k.p.reload(); await k.wait(100); eq(await val(k, NUM[0][0]), '20000', '刷新后');
});
test('九轮03 三个都填错：一次都标出来，光标在第一个；其他改动不会先存', WEB, async k => {
  await k.as('sup'); await k.open(ST); await put(k, H, '甲时间'); for (const [l] of NUM) await put(k, l, 'abc'); await press(k); await gone(k); eq(await k.p.locator('[aria-invalid=true]').count(), 3, '标出的个数'); eq(await js(k, () => document.activeElement.getAttribute('aria-label')), NUM[0][0], '光标'); eq(await js(k, () => (Page.store.get('params', {})).hours), undefined, '其他先存了');
});

/* ---------- 04 演示范围 ---------- */
test('九轮04 实名配置、登录保护、IP 名单写明是演示；只有系统管理员能改，别人直接打开也只能看', WEB, async k => {
  for (const who of ['cs', 'ops', 'fin', 'acc', 'sup']) { const can = who === 'sup'; await k.as(who); await k.open(ST); ok(await k.has('演示'), who + ' 实名配置没写'); eq(await k.p.getByLabel(DAY).isEnabled(), can, who + ' 实名配置'); eq(await field(k, H).isEnabled(), can, who + ' 参数'); await LOGIN(k); ok(await k.has('示例，不影响真实登录'), who + ' 登录保护没写'); eq(await k.p.getByRole('button', { name: '保存修改' }).count(), +can, who + ' 登录保护的保存'); eq(await k.has('这一页只能看'), !can, who + ' 的说明'); } await k.tap('IP 名单'); ok(await k.has('示例，不影响真实登录'), 'IP 名单没写');
});
