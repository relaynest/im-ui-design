// 第十七轮：每一类的「更多」各管各的；疑似把两个地址粘在一起时提示
const { test, ok, eq, WEB } = require('../test.js');
const { DLG, js } = require('../topup-kit.js');
const A = 'admin/', go = async (k, w, u) => { await k.open(A + 'AdmHome.html?clean=1'); await js(k, w => Adm.set(w), w); await k.open(A + u); };
/* 菜单现在的样子：{ 类名: [展开标记, 「更多」后面看得见的页面] } */
const menu = k => js(k, () => { const o = {}; let g = '', on = 0; [...document.querySelector('.adm-links').children].forEach(n => { if (n.matches('.adm-group')) { g = n.innerText.trim(); on = 0; } else if (n.matches('.adm-rest')) { on = 1; o[g] = [n.getAttribute('aria-expanded'), []]; } else if (on && n.offsetParent) o[g][1].push(n.getAttribute('href').replace('.html', '')); }); return o; });
const more = (k, g) => k.p.locator('.adm-links').evaluateHandle((e, g) => { let on = ''; for (const n of e.children) { if (n.matches('.adm-group')) on = n.innerText.trim(); else if (n.matches('.adm-rest') && on === g) return n; } }, g), tap = async (k, g) => { await (await more(k, g)).asElement().click(); await k.wait(40); }, brief = m => Object.entries(m).map(([g, [s, l]]) => g + s + l.length).join();

for (const [w, n] of [['fin', '财务主管'], ['sup', '系统管理员']]) test('十七轮04 ' + n + '：财务和运营的「更多」点哪个只动哪个，画面和展开标记一致', WEB, async k => {
  await go(k, w, 'AdmHome.html?clean=1'); const F = '财务管理', O = '运营管理', m0 = await menu(k); eq([m0[F][0], m0[O][0], m0[F][1].length, m0[O][1].length].join(), 'false,false,0,0', '一开始');
  await tap(k, F); const m1 = await menu(k); ok(m1[F][0] === 'true' && m1[F][1].length > 0, '财务没展开'); eq(JSON.stringify(m1[O]), JSON.stringify(m0[O]), '运营跟着动'); await tap(k, O); const m2 = await menu(k); ok(m2[O][0] === 'true' && m2[O][1].length > 0, '运营没展开'); eq(JSON.stringify(m2[F]), JSON.stringify(m1[F]), '财务跟着收'); await tap(k, F); const m3 = await menu(k); eq(JSON.stringify(m3[F]), JSON.stringify(m0[F]), '财务没收起'); eq(JSON.stringify(m3[O]), JSON.stringify(m2[O]), '运营跟着收');
});
test('十七轮04 只用键盘展开；当前页在「更多」里时自动展开，收起来也还看得见当前页', WEB, async k => {
  await go(k, 'fin', 'AdmFunds.html?clean=1'); const F = '财务管理', m = await menu(k); ok(m[F][0] === 'true' && m[F][1].includes('AdmFunds'), '当前页没展开'); eq(m['运营管理'][0], 'false', '运营跟着展开'); await (await more(k, F)).asElement().focus(); await k.p.keyboard.press('Enter'); await k.wait(40); const c = await menu(k); eq(c[F].join('|'), 'false|AdmFunds', '收起后'); eq(await k.p.locator('.adm-links a[aria-current=page]').innerText(), '资金对账', '当前页');
  ok(await js(k, () => document.activeElement.matches('.adm-rest')), '焦点丢了'); await k.p.keyboard.press('Space'); await k.wait(40); eq(brief(await menu(k)), brief(m), '空格展开');
});
test('十七轮04 客服、财务、运营没有多出别的入口；两种窗口里都能从系统设置找到第三方服务和线路配置', WEB, async k => {
  for (const [w, no] of [['cs', /财务|Topup|Withdraw|Recharge|Funds|Health|Lines|Roles/], ['acc', /Health|Lines|Settings|Roles|Admins|Features/], ['ops', /Topup|Withdraw|Recharge|Funds|Health|Lines|Roles/]]) { await go(k, w, 'AdmHome.html?clean=1'); for (const g of Object.keys(await menu(k))) await tap(k, g); const l = await js(k, () => [...document.querySelectorAll('.adm-links a')].map(a => a.getAttribute('href')).join()); ok(!no.test(l), w + ' 多了入口：' + l); }
  for (const [x, y] of [[1366, 768], [1024, 680]]) { await k.p.setViewportSize({ width: x, height: y }); await go(k, 'sup', 'AdmSettings.html?clean=1'); for (const f of ['AdmHealth', 'AdmLines']) ok(await js(k, f => { const r = document.querySelector('.adm-links a[href^="' + f + '"]').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }, f), x + ' 下看不到 ' + f); }
});

/* ---------- 05 ---------- */
const TWO = '这里像是填了两个地址，请只保留一个', OLD = 'wss://rtc.example/ws', NEW = 'wss://rtc-b.example/ws', host = k => k.p.getByLabel('通话服务地址', { exact: true }), saved = k => js(k, () => { Page.store.load(); return Svc.get('rtc').v.host + '|' + Svc.get('rtc').ver; });
const rtc = async k => { await go(k, 'sup', 'AdmHealth.html?clean=1&s=rtc'); }, run = async k => { await k.tap('检查并启用'); await k.wait(750); };
test('十七轮05 新地址粘在旧地址前面或后面：字段旁提示，内容留着，原来的配置照用；改好就能启用', WEB, async k => {
  await rtc(k); for (const v of [NEW + OLD, OLD + NEW, OLD + OLD, 'wss://rtc-b.examplewss://rtc.example', 'wss://rtc-b.example/wss://rtc.example/ws', NEW + ' ' + OLD, NEW + '?a=1' + OLD, 'wss://rtc-b.example:8443/ws' + OLD]) { await host(k).fill(v); await run(k); ok((await k.p.locator('[data-f=host]').innerText()).includes(TWO), '没提示：' + v); eq(await host(k).inputValue(), v, '内容没留着'); eq(await k.p.locator(DLG).count(), 0, '多了弹窗'); ok(!(await k.has('检查都通过了')), '说通过了'); eq(await saved(k), OLD + '|0', '配置被改'); }
  eq(await js(k, () => document.activeElement.closest('[data-f]').dataset.f), 'host', '光标没到这一项'); await k.p.keyboard.press('ControlOrMeta+A'); await k.p.keyboard.type(NEW); eq(await host(k).inputValue(), NEW, '框里不只有新地址'); ok(!(await k.has(TWO)), '改了还提示'); await run(k); ok(await k.has('检查都通过了，已生效'), '改好后启用不了'); await k.p.reload(); await k.wait(80); eq(await saved(k), NEW + '|1', '没存');
});
test('十七轮05 正常的端口、路径和参数不误伤', WEB, async k => {
  await rtc(k); let n = 0; for (const v of ['wss://rtc-b.example', 'wss://rtc-b.example:8443/ws', 'wss://rtc-b.example/a/b/wss', 'wss://wss.example/ws?room=1&x=https', 'wss://rtc-b.example/ws?to=wss://node.example/ws', 'wss://rtc-b.example/ws?to=wss%3A%2F%2Fnode.example']) { await host(k).fill(v); await run(k); ok(!(await k.has(TWO)) && await k.has('检查都通过了，已生效'), '误伤：' + v); eq(await saved(k), v + '|' + ++n, '没存'); }
});
test('十七轮05 主备线路也一样：粘成两个地址不能发布，用户用的不变；正常地址照常检查、发布', WEB, async k => {
  await go(k, 'sup', 'AdmLines.html?clean=1'); const f = t => k.p.getByLabel(t, { exact: true }), live = () => js(k, () => { Page.store.load(); const g = Lines.get(); return g.ver + JSON.stringify(g.live); }), was = await live();
  for (const [t, v, good] of [['主线路接口地址', 'https://api-n.examplehttps://api.example', 'https://api-n.example:8443/v1'], ['备用线路 1消息地址', 'wss://im-n.example/wswss://im-b.example', 'wss://im-n.example/ws?via=a']]) { await f(t).fill(v); await k.tap('检查全部'); await k.wait(650); ok(await k.has(TWO), '没提示：' + v); await k.p.getByRole('button', { name: '发布', exact: true }).click(); await k.wait(60); eq(await k.p.locator(DLG).count(), 0, '能发布'); eq(await live(), was, '用户用的变了'); eq(await f(t).inputValue(), v, '内容没留着'); await f(t).fill(good); }
  await k.tap('检查全部'); await k.wait(650); ok(!(await k.has(TWO)), '误伤'); await k.p.getByRole('button', { name: '发布', exact: true }).click(); await k.wait(60); await k.p.keyboard.press('Escape'); await k.wait(60); eq(await live(), was, 'Esc 却发布了'); await k.p.getByRole('button', { name: '发布', exact: true }).click(); await k.wait(60); await k.tap('发布', { in: DLG, wait: 100 }); ok((await live()).startsWith('13') && (await live()).includes('https://api-n.example:8443/v1'), '发布不了');
});
