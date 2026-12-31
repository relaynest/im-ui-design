// 第八轮：参数设置、实名配置、登录安全，两个标签页各改各的，保存时只写自己改过的项
const { test, eq, ok, APP, WEB } = require('../test.js');
const tab = async (k, size, init) => { const p = await k.ctx.newPage(); p.setDefaultTimeout(4000); if (init) await p.addInitScript(init); const [w, h] = size || WEB; await p.setViewportSize({ width: w, height: h }); return k.on(p); };
const DLG = '[role=dialog]', dlg = async k => (await k.p.locator(DLG).last().innerText()).replace(/\s+/g, ' '), js = (k, fn, x) => k.p.evaluate(fn, x), front = async k => { await k.p.bringToFront(); await k.wait(90); };
/* 挡住标签页之间的通知，模拟一直停在旧画面的标签页 */
const DEAF = () => addEventListener('storage', e => e.stopImmediatePropagation(), true), TWO = [['收到通知', null], ['没收到通知', DEAF]];
const yes = async (k, t) => { await k.p.locator(DLG).last().getByRole('button', { name: t, exact: true }).click(); await k.wait(80); }, gone = async k => eq(await k.p.locator(DLG).count(), 0, '弹窗没关'), AGAIN = '核对过了，保存', all = (t, l, m) => l.forEach(x => ok(t.includes(x), (m || '没列清楚') + '，缺「' + x + '」：' + t));
const demo = async (k, ...l) => { await k.tap('演示'); for (const t of l) await k.tap(t); await k.tap('收起'); };
const ST = 'admin/AdmSettings.html?clean=1&g=all', SE = 'admin/AdmAdmins.html?clean=1', H = '财务工作时间', H2 = '工作日 10:00 到 17:00', H3 = '每天 8:00 到 20:00';
const val = (k, l) => k.p.getByLabel(l, { exact: true }).inputValue(), pick = async (k, l, v) => { await k.p.getByLabel(l, { exact: true }).selectOption(v); await k.wait(30); }, radio = async (k, t) => { await k.p.getByRole('radio', { name: new RegExp('^' + t) }).first().click(); await k.wait(30); };
const save = async k => { await k.tap('保存修改'); await yes(k, '保存'); await gone(k); }, first = async k => { await k.tap('保存修改'); await yes(k, '保存'); return dlg(k); };
const reg = k => js(k, () => { Page.store.load(); const r = Reg.get(); return [r.mode, r.app, r.web, r.sms].join(); }), par = (k, x) => js(k, x => { Page.store.load(); return Page.store.get('params', {})[x]; }, x), logs = k => js(k, () => { Page.store.load(); return Adm.logs().map(l => l.c[4]); });
const at = page => async (k, deaf, mine, his) => { await k.as('sup'); const go = async p => { await p.open(page); if (page === SE) await p.tap('登录保护'); }, b = await tab(k, null, deaf); await go(b); await mine(b); await go(k); await his(k); await front(b); return b; };
const two = at(ST), prefs = at(SE);

/* ---------- 01 参数设置 ---------- */
for (const [name, deaf] of TWO) {
  test('八轮01 改财务时间，不会把别处关掉的注册重新打开（' + name + '）', WEB, async k => {
    const b = await two(k, deaf, b => b.fill(H, H2), async a => { await radio(a, '关闭注册'); await save(a); }); await b.tap('保存修改'); all(await dlg(b), ['你要改的 财务工作时间', '别处改过的，会保留 注册开关 邀请注册 → 关闭注册']); await yes(b, '保存'); await gone(b);
    await b.p.reload(); await b.wait(100); eq(await reg(b), 'closed,account,follow,true', '注册'); eq(await val(b, H), H2, '财务时间'); eq(JSON.stringify(await logs(b)), JSON.stringify(['财务工作时间：工作日 9:00 到 18:00 → ' + H2, '注册开关：邀请注册 → 关闭注册']), '日志');
    const p = await tab(k, APP); await p.open('app/Register.html?clean=1'); ok(await p.has('暂不开放注册'), 'App 又开了'); await p.open('app/LoginPwd.html?clean=1'); ok(await p.p.getByRole('button', { name: '登录', exact: true }).isVisible(), '登录入口没了'); await p.p.setViewportSize({ width: 1366, height: 768 }); await p.open('web/WebRegister.html?clean=1'); ok(await p.has('暂不开放注册'), '网页版又开了');
  });
  test('八轮01 反过来：改注册方式，别处改的财务时间和地区还在（' + name + '）', WEB, async k => {
    const b = await two(k, deaf, b => radio(b, '开放注册'), async a => { await a.fill(H, H2); await a.fill('可以注册的地区', '中国'); await save(a); }); await save(b); eq([await reg(b), await par(b, 'hours'), await par(b, 'area')].join('|'), 'open,account,follow,true|' + H2 + '|中国', '结果'); eq((await logs(b))[0], '注册开关：邀请注册 → 开放注册', '日志');
  });
}
test('八轮01 旧确认框没关、别处又改了：先换成最新的核对，再点一次才保存', WEB, async k => {
  const b = await two(k, DEAF, async b => { await b.fill(H, H2); await b.tap('保存修改'); }, async a => { await radio(a, '关闭注册'); await save(a); }); await yes(b, '保存'); all(await dlg(b), ['请再核对一遍', '还没有保存', '邀请注册 → 关闭注册']); eq(await par(b, 'hours'), undefined, '没核对就存了'); await yes(b, AGAIN); await gone(b); eq([await reg(b), await par(b, 'hours')].join('|'), 'closed,account,follow,true|' + H2, '结果');
});
for (const [name, deaf] of TWO)
  test('八轮01 同一项两边都改：列出三个值；核对时又有人改，再核对一次；取消留着草稿，放弃按最新的（' + name + '）', WEB, async k => {
    const b = await two(k, deaf, b => b.fill(H, H2), async a => { await a.fill(H, H3); await save(a); }), t = await first(b); all(t, ['两边都改了', '你开始改时 工作日 9:00 到 18:00', '现在 ' + H3, '保存后 ' + H2]); await k.p.bringToFront(); await k.fill(H, '每天 7:00 到 21:00'); await save(k); await front(b); await yes(b, AGAIN); all(await dlg(b), ['刚刚又有人改过', '现在 每天 7:00 到 21:00']); eq(await par(b, 'hours'), '每天 7:00 到 21:00', '没再核对就存了');
    await b.p.keyboard.press('Escape'); await b.wait(80); eq(await val(b, H), H2, '草稿没了'); ok(await b.has('在别处改过，页面上已经是最新的'), '页面没说明'); await first(b); await yes(b, AGAIN); await gone(b); eq((await logs(b))[0], '财务工作时间：每天 7:00 到 21:00 → ' + H2, '日志的前值');
    await b.fill(H, H3); await front(k); await k.fill(H, '每天 9:00 到 17:00'); await save(k); await front(b); await b.tap('保存修改'); await yes(b, '再看看'); await b.tap('放弃我的修改'); eq(await val(b, H), '每天 9:00 到 17:00', '放弃后'); await b.tap('保存修改'); ok(await b.has('没有修改'), '还有没保存的');
  });
test('八轮01 两边改成一样：不重复写，也不多记日志；改了又改回去不算修改', WEB, async k => {
  const b = await two(k, DEAF, async b => { await b.fill(H, H2); await b.tap('保存修改'); }, async a => { await a.fill(H, H2); await save(a); }); await yes(b, '保存'); ok((await dlg(b)).includes('没有要保存的修改'), '还要保存'); await yes(b, '知道了'); eq((await logs(b)).length, 1, '日志'); await b.fill(H, H3); await b.fill(H, H2); await b.tap('保存修改'); ok(await b.has('没有修改'), '改回去还算修改'); await gone(b);
});
test('八轮01 合并后不对就停下：别处关了短信，我改成短信注册；网页跟随 App 也一样', WEB, async k => {
  const b = await two(k, DEAF, async b => { await radio(b, '短信注册'); await b.tap('保存修改'); }, async a => { await a.tap('短信服务'); await save(a); }); await yes(b, '保存'); all(await dlg(b), ['和最新的设置合在一起不对', '短信服务没有开通']); eq(await b.p.getByRole('button', { name: AGAIN }).count(), 0, '还能保存'); await yes(b, '回去修改'); eq(await reg(b), 'invite,account,follow,false', '存进去了'); await b.tap('短信服务'); await save(b); eq(await reg(b), 'invite,sms,follow,true', '改好以后');
});
test('八轮01 保存失败后重试：草稿还在；重试前别处又改了，先核对', WEB, async k => {
  await k.as('sup'); const b = await tab(k, null, DEAF); await b.open('admin/AdmSettings.html?g=all'); await demo(b, '保存失败'); await b.fill(H, H2); let t = await first(b); all(t, ['没有保存成功', '重试']); eq(await par(b, 'hours'), undefined, '失败却存了'); eq((await logs(b)).length, 0, '失败却记了日志'); await k.open(ST); await radio(k, '关闭注册'); await save(k); await b.p.bringToFront(); await yes(b, '重试'); all(await dlg(b), ['请再核对一遍', '邀请注册 → 关闭注册']); await yes(b, AGAIN); await gone(b); eq([await reg(b), await par(b, 'hours'), (await logs(b)).length].join('|'), 'closed,account,follow,true|' + H2 + '|2', '重试');
});
test('八轮01 演示「别人刚改过」：真的有人改了同一项，走同一套核对，日志前后接得上', WEB, async k => {
  await k.as('sup'); await k.open('admin/AdmSettings.html?g=all'); await demo(k, '别人刚改过'); await k.fill(H, H2); const t = await first(k); all(t, ['两边都改了', '你开始改时 工作日 9:00 到 18:00', '保存后 ' + H2]); ok(!t.includes('覆盖'), '还是旧说法'); const his = await par(k, 'hours'); ok(his && his !== H2, '没有真的改'); await yes(k, AGAIN); await gone(k); eq(JSON.stringify(await logs(k)), JSON.stringify([`财务工作时间：${his} → ${H2}`, `财务工作时间：工作日 9:00 到 18:00 → ${his}`]), '日志');
});
test('八轮01 确认前换成客服：不保存，也不记日志；换回系统管理员再改能存', WEB, async k => {
  const b = await two(k, DEAF, async b => { await b.fill(H, H2); await b.tap('保存修改'); }, async a => { await a.as('cs'); }); await yes(b, '保存'); ok(await b.has('这次没有改动'), '没拦住'); eq(await par(b, 'hours'), undefined, '存进去了'); eq((await logs(b)).length, 0, '记了日志'); await yes(b, '知道了'); await b.as('sup'); await b.open(ST); await b.fill(H, H2); await save(b); eq(await par(b, 'hours'), H2, '没保存'); eq(await js(b, () => Adm.logs()[0].c[1]), '系统管理员', '日志的人');
});

/* ---------- 02 实名配置 ---------- */
const WHO = '谁来审核', DAY = '被驳回的资料保留多久', LIVE = '让修改生效', kyc = k => js(k, () => { Page.store.load(); const v = Page.store.get('kyc', {}); return [v.who || '客服', v.days || '180'].join(); });
for (const [name, deaf] of TWO)
  test('八轮02 审核人和保留时间各改各的，两个顺序都保留（' + name + '）', WEB, async k => {
    for (const [mine, his] of [[[WHO, '系统管理员'], [DAY, '30']], [[DAY, '365'], [WHO, '客服和财务']]]) {
      const b = await two(k, deaf, b => pick(b, ...mine), async a => { await pick(a, ...his); await a.tap(LIVE); await gone(a); }); await b.tap(LIVE); if (deaf) { all(await dlg(b), ['还没有保存', '别处改过的，会保留 ' + his[0]]); await yes(b, '核对过了，生效'); } await gone(b); await b.p.reload(); await b.wait(100); eq(await val(b, mine[0]), mine[1], '我改的'); eq(await val(b, his[0]), his[1], '别处改的'); await b.p.close();
    } eq(await kyc(k), '客服和财务,365', '最后');
  });
test('八轮02 同一项两边都改：先核对；取消不生效，草稿还在；页面顶部的保存不会带上它', WEB, async k => {
  const b = await two(k, null, b => pick(b, DAY, '365'), async a => { await pick(a, DAY, '30'); await a.tap(LIVE); }); ok(await b.has('「被驳回的资料保留多久」在别处改过'), '页面没说明'); await b.tap(LIVE); all(await dlg(b), ['两边都改了', '你开始改时 180 天', '现在 30 天', '保存后 1 年']); await yes(b, '再看看'); eq(await kyc(b), '客服,30', '取消却生效了'); eq(await val(b, DAY), '365', '草稿没了'); await b.fill(H, H2); await save(b); eq(await kyc(b), '客服,30', '顶部保存带上了实名配置'); ok(await b.has('已保存，没生效'), '草稿状态没了'); await b.tap(LIVE); await yes(b, '核对过了，生效'); await gone(b); eq(await kyc(b), '客服,365', '生效');
});
test('八轮02 检查结果、草稿、已生效分开：换检查结果不改已生效的值；没通过不能生效', WEB, async k => {
  await k.as('sup'); await k.open('admin/AdmSettings.html?g=all'); await pick(k, WHO, '系统管理员'); await k.tap(LIVE); await demo(k, '校验失败'); ok(await k.has('检查没有通过，用户现在不能提交实名'), '没说明'); eq(await val(k, WHO), '系统管理员', '已生效的值被检查结果改了'); await pick(k, DAY, '30'); ok(await k.p.getByRole('button', { name: LIVE }).isDisabled(), '没通过还能生效'); eq(await kyc(k), '系统管理员,180', '写进去了'); await k.p.reload(); await k.wait(100); eq(await val(k, DAY), '180', '刷新后');
});
test('八轮02 失败后重试、别人刚改过：和参数设置同一套', WEB, async k => {
  await k.as('sup'); await k.open('admin/AdmSettings.html?g=all'); await demo(k, '保存失败'); await pick(k, WHO, '客服和财务'); await k.tap(LIVE); await yes(k, '生效'); ok((await dlg(k)).includes('没有保存成功'), '没说失败'); eq(await kyc(k), '客服,180', '失败却生效了'); await yes(k, '重试'); await gone(k); eq(await kyc(k), '客服和财务,180', '重试'); await demo(k, '别人刚改过'); await pick(k, DAY, '30'); await k.tap(LIVE); await yes(k, '生效'); all(await dlg(k), ['两边都改了', '保存后 30 天']); await yes(k, '核对过了，生效'); eq(await kyc(k), '客服和财务,30', '结果');
});

/* ---------- 03 登录安全 ---------- */
const sec = k => js(k, () => { Page.store.load(); const s = Page.store.get('sec', {}); return [s.max || 5, s.lock || 15, s.mode || 'off', s.must !== false].join(); }), ips = (k, x) => js(k, x => { Page.store.load(); return (Page.store.get('sec', {})[x] || []).join(); }, x), add = async (k, l, x) => { const f = k.p.getByLabel(l + '，添加'); await f.fill(x); await f.locator('xpath=..').getByRole('button', { name: '添加' }).click(); await k.wait(40); };
for (const [name, deaf] of TWO)
  test('八轮03 旧弹窗里确认锁定时间，别处改的输错次数还在（' + name + '）', WEB, async k => {
    const b = await prefs(k, deaf, async b => { await b.fill('锁定时间', '20'); await b.tap('保存修改'); all(await dlg(b), ['锁定时间 15 分钟 → 20 分钟']); }, async a => { await a.fill('输错次数', '4'); await a.tap('管理员必须开二次验证'); await save(a); }); await yes(b, '保存'); if (deaf) { all(await dlg(b), ['请再核对一遍', '输错次数 5 次 → 4 次', '管理员必须开二次验证 开启 → 关闭']); eq(await sec(b), '4,15,off,false', '没核对就存了'); await yes(b, AGAIN); } await gone(b); eq(await sec(b), '4,20,off,false', '结果'); await b.p.reload(); await b.wait(100); await b.tap('登录保护'); eq([await val(b, '输错次数'), await val(b, '锁定时间')].join(), '4,20', '刷新后');
  });
test('八轮03 同一项两边都改要核对；改成一样、写成 05 都不算修改；范围照旧拦住', WEB, async k => {
  const b = await prefs(k, DEAF, b => b.fill('输错次数', '6'), async a => { await a.fill('输错次数', '4'); await save(a); }); all(await first(b), ['两边都改了', '你开始改时 5 次', '现在 4 次', '保存后 6 次']); await yes(b, '再看看'); await b.fill('输错次数', '04'); await b.tap('保存修改'); ok(await b.has('没有修改'), '一样的还要存'); await b.fill('输错次数', '11'); await b.tap('保存修改'); ok(await b.has('输错次数要在 3 到 10 之间'), '次数没拦住'); await b.fill('输错次数', '4'); await b.fill('锁定时间', '0'); await b.tap('保存修改'); ok(await b.has('锁定时间要在 1 到 1440 分钟之间'), '时间没拦住'); await gone(b); eq(await sec(b), '4,15,off,true', '结果');
});
test('八轮03 两个人各加各的 IP、各去各的，都在；加了又去掉不算修改', WEB, async k => {
  const b = await prefs(k, DEAF, async b => { await b.tap('IP 名单'); await add(b, '限制名单', '203.0.113.50'); await add(b, '允许名单', '198.51.100.9'); }, async a => { await a.tap('IP 名单'); await add(a, '限制名单', '203.0.113.60'); await a.p.locator('tr', { hasText: '203.0.113.24' }).getByRole('button', { name: '去掉' }).click(); await a.wait(40); await save(a); await a.tap('登录保护'); await a.fill('锁定时间', '30'); await save(a); }); await b.tap('保存修改'); const t = await dlg(b); all(t, ['限制名单 加上 203.0.113.50', '允许名单 加上 198.51.100.9', '限制名单 去掉 203.0.113.24', '限制名单 加上 203.0.113.60', '锁定时间 15 分钟 → 30 分钟']); await yes(b, '保存'); await gone(b); eq([await ips(b, 'deny'), await ips(b, 'allow'), await sec(b)].join('|'), '203.0.113.60,203.0.113.50|198.51.100.0/24,198.51.100.9|5,30,off,true', '结果'); await add(b, '限制名单', '203.0.113.70'); await b.p.locator('tr', { hasText: '203.0.113.70' }).getByRole('button', { name: '去掉' }).click(); await b.wait(40); await b.tap('保存修改'); ok(await b.has('没有修改'), '加了又去掉还算修改');
});
test('八轮03 合并后会把自己挡在外面：停下，不保存', WEB, async k => {
  const b = await prefs(k, DEAF, async b => { await b.tap('IP 名单'); await pick(b, '后台登录 IP 限制', 'allow'); await b.tap('保存修改'); }, async a => { await a.tap('IP 名单'); await a.p.locator('tr', { hasText: '198.51.100.0/24' }).getByRole('button', { name: '去掉' }).click(); await a.wait(40); await save(a); }); await yes(b, '保存'); all(await dlg(b), ['和最新的设置合在一起不对', '保存后你自己也进不来']); await yes(b, '回去修改'); eq(await sec(b), '5,15,off,true', '存进去了'); await add(b, '允许名单', '198.51.100.23'); await save(b); eq([await sec(b), await ips(b, 'allow')].join('|'), '5,15,allow,true|198.51.100.23', '改好以后');
});
test('八轮03 失败后重试、别人刚改过、放弃：和参数设置同一套', WEB, async k => {
  await k.as('sup'); await k.open('admin/AdmAdmins.html'); await k.tap('登录保护'); await demo(k, '保存失败'); await k.fill('锁定时间', '20'); await first(k); ok((await dlg(k)).includes('没有保存成功'), '没说失败'); eq(await sec(k), '5,15,off,true', '失败却存了'); await yes(k, '重试'); await gone(k); eq(await sec(k), '5,20,off,true', '重试'); await demo(k, '别人刚改过'); await k.fill('锁定时间', '45'); all(await first(k), ['两边都改了', '你开始改时 20 分钟', '保存后 45 分钟']); await yes(k, '再看看'); const now = (await sec(k)).split(',')[1]; ok(now !== '20' && now !== '45', '没有真的改'); await k.tap('放弃我的修改'); eq(await val(k, '锁定时间'), now, '放弃后');
});

/* ---------- 共用 ---------- */
test('八轮 草稿按内容比较：数组、对象内容一样不算修改', WEB, async k => {
  await k.open(ST); eq(await js(k, () => { const d = K.draft(), L = { a: [1, { x: 2 }], o: { p: 1, q: [3] } }, c = o => JSON.parse(JSON.stringify(o)); d.put('a', '', c(L.a), L); d.put('o', '', { q: [3], p: 1 }, L); const r = [d.keys(L).length]; d.put('a', '', [1], L); r.push(d.keys(L).join(), d.keys({ ...L, a: [1] }).length, d.clash('a', c(L)), d.clash('a', { ...L, a: [2] })); return r.join('|'); }), '0|a|0|false|true', '结果');
});
for (const [w, h, x] of [[1024, 680, '&theme=dark'], [1366, 768, '']])
  test('八轮 长文案和很多项：弹窗能滚动，按钮看得到，焦点不丢（' + w + '×' + h + (x ? ' 深色' : '') + '）', [w, h], async k => {
    const L = '一段很长的说明'.repeat(14); const b = await two(k, DEAF, async b => { await b.p.setViewportSize({ width: w, height: h }); await b.open(ST + x); await b.fill('可以注册的地区', L); await b.fill(H, H2); await b.fill('自动退出后台', '45').catch(() => b.p.getByLabel('多久没操作自动退出后台', { exact: true }).fill('45')); await b.fill('每人最多邀请', '30'); await b.fill('单笔充值最多', '40000'); }, async a => { await a.fill('可以注册的地区', '中国'); await a.fill(H, H3); await a.fill('每人最多邀请', '25'); await radio(a, '关闭注册'); await save(a); }); await first(b);
    const r = await js(b, () => { const d = [...document.querySelectorAll('[role=dialog]')].pop(), q = d.getBoundingClientRect(), s = [d, ...d.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)), b = [...d.querySelectorAll('button')].pop().getBoundingClientRect(); if (s) s.scrollTop = 9999; return { in: q.top >= 0 && q.bottom <= innerHeight, scroll: !!s && s.scrollTop > 0, wide: d.scrollWidth <= d.clientWidth + 1 && (!s || s.scrollWidth <= s.clientWidth + 1), btn: b.bottom <= innerHeight && b.top >= 0, focus: d.contains(document.activeElement) }; }); eq(JSON.stringify(r), JSON.stringify({ in: true, scroll: true, wide: true, btn: true, focus: true }), '弹窗');
    for (let i = 0; i < 6; i++) { await b.p.keyboard.press('Tab'); ok(await js(b, () => !!document.activeElement.closest('[role=dialog]')), '焦点跑到背后'); } await b.p.keyboard.press('Escape'); await b.wait(80); await gone(b); eq(await js(b, () => document.activeElement.textContent), '保存修改', '焦点没还回去');
  });
