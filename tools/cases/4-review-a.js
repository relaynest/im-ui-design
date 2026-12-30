// 独立复审 01 到 06。全部从界面上的按钮和输入框操作，不直接改数据
const { test, eq, ok, APP, WEB } = require('../test.js');
const demo = async (k, ...t) => { await k.tap('演示'); for (const x of t) await k.tap(x); await k.tap('收起'); };
const tab = (k, t) => k.tap(t, { has: 1, in: '.po-tabs' }), pick = (k, n) => k.css(`.adm-q button:has-text("${n}")`), cur = k => k.p.locator('.adm-q button[aria-current=true]').innerText();
const no = k => k.p.getByLabel('付款流水号').inputValue(), pinTo = async (k, v) => { await k.p.locator('.k-pin input').first().fill(v); await k.wait(60); };
const DLG = '[role=dialog]', dlg = k => k.p.locator(DLG).last().innerText();

/* ---------- 01 提现换单 ---------- */
test('复审01 换单、切标签、来回切，流水号和回单不串单', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await tab(k, '待打款'); await pick(k, 'Ahmad'); await k.fill('付款流水号', 'DEMO-AH-222'); await k.p.getByLabel('从哪个账户打款').selectOption('收款账户 A'); await k.tap('上传付款回单'); ok(await k.has('付款回单已上传'), '没有上传');
  await pick(k, '何建军'); eq(await no(k), '', '换单后流水号'); ok(!(await k.has('付款回单已上传')), '换单后回单还在'); eq(await k.p.getByLabel('从哪个账户打款').inputValue(), '打款账户 B', '换单后账户');
  await pick(k, 'Ahmad'); eq(await no(k), 'DEMO-AH-222', '回到原单'); ok(await k.has('付款回单已上传'), '原单自己的回单丢了');
  await tab(k, '待审核'); await tab(k, '待打款'); const c = await cur(k); eq(await no(k), c.includes('Ahmad') ? 'DEMO-AH-222' : '', '切标签后流水号'); eq(await k.has('付款回单已上传'), c.includes('Ahmad'), '切标签后回单');
  await k.p.reload(); await k.wait(200); await tab(k, '待打款'); await pick(k, 'Ahmad'); eq(await no(k), '', '刷新后要重新填'); ok(!(await k.has('付款回单已上传')), '刷新后要重新上传');
});
test('复审01 打完一笔自动跳到下一笔，不带上一笔的凭据', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await tab(k, '待打款'); await pick(k, '何建军'); await k.fill('付款流水号', 'DEMO-HE-111'); await k.tap('上传付款回单'); await k.tap('已经转好，确认打款');
  const t = await dlg(k); for (const x of ['TX20261228084711903', '何建军', '银行卡 3306', '2,000.00', '打款账户 B', 'DEMO-HE-111']) ok(t.includes(x), '确认框缺 ' + x);
  await k.tap('确认打款'); ok(await k.has('已打款：何建军'), '没有完成'); ok((await cur(k)).includes('Ahmad'), '没有跳到下一单'); eq(await no(k), '', '下一单流水号'); ok(!(await k.has('付款回单已上传')), '下一单带了回单');
  await k.tap('已经转好，确认打款'); ok(await k.has('请先查看并核对收款码'), '没看收款码就能打款'); await tab(k, '已结束'); await pick(k, '何建军'); ok(await k.has('DEMO-HE-111'), '结束后流水号不对');
});
test('复审01 换单后收款码要重新看，勾选要重新勾', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await pick(k, '周建'); await k.tap('查看收款码', { wait: 500 }); for (const l of await k.p.locator('.k-agree input').all()) await l.click();
  await pick(k, 'Tan Wei Ming'); ok(await k.has('查看收款码') && !(await k.p.locator('.k-agree').count()), '新单沿用了看码状态'); await pick(k, '周建'); await k.tap('通过，转去打款'); ok(await k.has('请先查看并核对收款码'), '回来后没有重新核对');
  await k.tap('查看收款码', { wait: 500 }); eq(await k.p.locator('.k-agree input:checked').count(), 0, '旧勾选还在');
});

/* ---------- 02 收款码 ---------- */
const QR = '**/qr-receive.svg';
test('复审02 收款码裂图：不能通过，重试成功后才能核对', WEB, async k => {
  let hit = 0; await k.p.route(QR, r => { hit++; return r.abort(); }); await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await pick(k, '周建'); await k.tap('查看收款码', { wait: 500 }); ok(hit, '没有请求图片');
  ok(await k.has('图片没加载出来') && await k.has('重试'), '没有原因或重试'); eq(await k.p.locator('.k-agree').count(), 0, '还能勾选'); await k.tap('通过，转去打款'); ok(await k.has('收款码没有显示出来') && !(await k.has('已通过：周建')), '裂图还能通过');
  await k.p.unroute(QR); await k.tap('重试', { wait: 500 }); ok(await k.p.locator('.po-code img').evaluate(e => e.naturalWidth > 0), '重试后没有图'); await k.tap('通过，转去打款'); ok(await k.has('请先核对姓名和渠道'), '重试后没有要求重新勾选');
  for (const l of await k.p.locator('.k-agree input').all()) await l.click(); await k.tap('通过，转去打款'); ok(await k.has('已通过：周建'), '正常图不能通过');
});
test('复审02 裂图同样拦住打款', WEB, async k => {
  await k.p.route(QR, r => r.abort()); await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await tab(k, '待打款'); await pick(k, 'Ahmad'); await k.fill('付款流水号', 'DEMO-1'); await k.tap('上传付款回单'); await k.tap('查看收款码', { wait: 500 }); await k.tap('已经转好，确认打款'); eq(await k.p.locator(DLG).count(), 0, '弹出了确认框'); ok(await k.has('请重试后再核对'), '没有提示');
});
test('复审02 过期、没权限都清掉旧确认', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmWithdraw.html'); await pick(k, '周建'); await k.tap('查看收款码', { wait: 500 }); for (const l of await k.p.locator('.k-agree input').all()) await l.click();
  await demo(k, '已过期'); await k.tap('查看收款码', { wait: 700 }); ok(await k.has('图片链接过期了'), '没有过期说明'); await k.tap('通过，转去打款'); ok(await k.has('请重新获取后再核对') && !(await k.has('已通过')), '过期还能通过'); await k.tap('重新获取', { wait: 500 }); eq(await k.p.locator('.k-agree input:checked').count(), 0, '旧勾选还在');
  await demo(k, '没有权限'); await k.tap('通过，转去打款'); ok(await k.has('没有权限看收款码，不能通过'), '无权还能通过');
});
test('复审02 上一单的图片晚回来，不影响新单', WEB, async k => {
  let n = 0; await k.p.route(QR, async r => { if (!n++) await new Promise(f => setTimeout(f, 900)); return r.continue().catch(() => {}); }); await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await pick(k, '周建'); await k.tap('查看收款码'); ok(await k.has('正在加载收款码'), '没有加载中'); await k.tap('通过，转去打款'); ok(await k.has('请等一下'), '加载中就能通过');
  await pick(k, 'Tan Wei Ming'); await k.wait(1300); ok(await k.has('查看收款码') && !(await k.p.locator('.k-agree').count()), '旧图片打开了新单的核对'); await k.tap('通过，转去打款'); ok(await k.has('请先查看并核对收款码'), '新单没拦住');
});

/* ---------- 03 金额 ---------- */
const BAD = [['-60', '不能是负数'], ['1e2', '只能填数字和小数点'], ['12.5.0', '小数点只能有一个'], ['12.505', '最多两位小数'], ['12。5。0', '小数点只能有一个'], ['1,200', '只能填数字和小数点'], ['￥60', '只能填数字和小数点']], GOOD = ['12.50', '12。50', '１２．５０', ' 12.50 '];
test('复审03 网页转账：读不懂的金额原样保留并报错，读得懂的都是 12.50', WEB, async k => {
  await k.open('web/WebChat.html?c=mom&clean=1'); await k.tap('转账', { in: '.w-tools' });
  for (const [v, m] of BAD) { await k.fill('金额（元）', v); eq(await k.p.getByLabel('金额（元）').inputValue(), v, '改了输入 ' + v); ok((await dlg(k)).includes(m), v + ' 没有报错'); await k.tap('下一步'); ok(!(await k.has('核对付款')), v + ' 能继续'); }
  for (const v of GOOD) { await k.fill('金额（元）', v); await k.tap('下一步'); ok(await k.has('核对付款') && (await k.p.locator('.pay-amt').innerText()).includes('12.50'), v + ' 不是 12.50'); await k.tap('返回修改'); }
  await k.fill('金额（元）', ''); await k.p.getByLabel('金额（元）').focus(); await k.p.evaluate(() => { const e = document.activeElement, d = new DataTransfer(); d.setData('text', '-60'); e.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d })); document.execCommand('insertText', false, '-60'); }); await k.wait(60); eq(await k.p.getByLabel('金额（元）').inputValue(), '-60', '粘贴后');
});
test('复审03 App 红包：金额和个数读不懂就拦住', APP, async k => {
  await k.open('app/SendPacket.html?c=family&clean=1'); const a = k.p.locator('.pa-row input').nth(1), n = k.p.locator('.pa-row input').first();
  for (const [v, m] of BAD) { await a.fill(v); await k.wait(40); eq(await a.inputValue(), v, '改了输入'); ok(await k.has(m), v + ' 没有报错'); await k.tap('塞钱进红包'); eq(await k.p.locator(DLG).count(), 0, v + ' 能继续'); }
  await a.fill('12。50'); await k.wait(40); ok((await k.p.locator('.pa-total').innerText()).includes('12.50'), '中文句号没读成 12.50'); await n.fill('1.5'); await k.wait(40); ok(await k.has('个数要填整数'), '个数 1.5 没有报错'); await n.fill('-3'); await k.wait(40); await k.tap('塞钱进红包'); eq(await k.p.locator(DLG).count(), 0, '负的个数能继续');
});
test('复审03 网页充值、提现，后台额度、调账、签到同一规则', WEB, async k => {
  await k.open('web/WebWallet.html?clean=1'); for (const [b, l] of [['充值', '充值金额（元）'], ['提现', '提现金额（元）']]) { await k.tap(b); if (b === '提现' && !(await k.p.getByLabel(l).count())) { await k.tap('知道了'); continue; } await k.fill(l, '-60'); await k.tap('下一步'); eq(await k.p.getByLabel(l).inputValue(), '-60', b + ' 改了输入'); ok(await k.has('金额不能是负数'), b + ' 没有报错'); await k.tap('关闭'); }
  await k.as('fin'); await k.open('admin/AdmLimits.html?clean=1'); await k.fill('转账 单笔转账最多', '1e2'); await k.tap('保存', { has: 1 }); ok(await k.has('要填大于 0 的整数'), '额度没拦住'); eq(await k.p.getByLabel('转账 单笔转账最多').inputValue(), '1e2', '额度改了输入'); eq(await k.p.locator(DLG).count(), 0, '额度还能保存');
  await k.as('sup'); await k.open('admin/AdmCheckin.html?clean=1'); await k.fill('每天奖励', '1e1'); await k.tap('保存修改'); ok(await k.has('奖励要在 0.01 到 100 元之间'), '签到没拦住');
  await k.as('fin'); await k.open('admin/AdmTopup.html?clean=1'); await k.p.locator('main input:not([type=checkbox])').first().fill('B99'); await k.p.locator('main input:not([type=checkbox])').nth(1).fill('12。5。0'); await k.tap('存入零钱'); ok(await k.has('小数点只能有一个'), '充值确认没拦住');
});

/* ---------- 04 同一笔付款 ---------- */
const PAY = '137.28', send = async (k, out) => { await k.open('web/WebChat.html?c=mom'); await demo(k, out); await k.tap('转账', { in: '.w-tools' }); await k.fill('金额（元）', PAY); await k.tap('下一步'); await k.tap('确认，去付款'); await pinTo(k, '123456'); await k.tap('付款'); };
const id = async k => ((await k.text()).match(/SAMPLE\d+/) || [])[0], stored = k => k.p.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
test('复审04 提交中刷新：还是原来那笔，不能开新单', WEB, async k => {
  await send(k, '超时，再查成功'); ok(await k.has('正在提交'), '不在提交中'); ok(!(await stored(k)).includes('123456'), '存了密码'); await k.p.reload(); await k.wait(200); ok(await k.has('¥ ' + PAY + ' 还没查清'), '刷新后没有提示');
  await k.tap('发红包', { in: '.w-tools' }); let t = await dlg(k); ok(t.includes('结果暂未确认') && t.includes('妈妈') && t.includes(PAY) && t.includes('转账'), '不是原来那笔：' + t); eq(await k.p.getByLabel('金额（元）').count(), 0, '能填新金额');
  const a = await id(k); await k.tap('查询这笔', { wait: 900 }); t = await dlg(k); ok(t.includes('转账已发出') && t.includes(PAY) && t.includes(a), '结果不是原单'); await k.tap('完成'); eq(await k.p.locator('.m-money:has-text("137.28")').count(), 1, '聊天里不是一条'); ok(!(await k.has('还没查清')), '提示还在');
});
test('复审04 换到网页付款页、钱包、App，单号对象金额都一样', WEB, async k => {
  await send(k, '超时，再查没付'); await k.wait(900); const a = await id(k); ok(a, '没有单号'); await k.tap('稍后再查');
  await k.open('web/WebPay.html?clean=1'); let t = await dlg(k); ok(t.includes(a) && t.includes(PAY) && t.includes('妈妈') && !t.includes('88.00'), '付款页不一致');
  await k.open('web/WebWallet.html?clean=1'); await k.tap('去查询'); t = await dlg(k); ok(t.includes(a) && t.includes(PAY), '钱包不一致');
  await k.open('app/Transfer.html?c=lin&clean=1'); t = await k.text(); ok(t.includes(a) && t.includes(PAY) && t.includes('妈妈'), 'App 转账页不一致'); await k.open('app/SendPacket.html?c=family&clean=1'); t = await k.text(); ok(t.includes(a) && t.includes(PAY) && !t.includes('塞钱进红包'), 'App 红包页能开新单');
  await k.tap('查询这笔', { wait: 1000 }); t = await k.text(); ok(t.includes('没有付款') && t.includes(a), '没有查到失败'); await k.tap('重新付款', { wait: 300 }); ok(k.file().startsWith('Transfer.html?c=mom'), '没有回到原来的转账'); eq((await k.p.locator('.po-amt strong').innerText()), PAY, '金额不是原来的');
});
test('复审04 App 提交中刷新、连点，只有一笔', APP, async k => {
  await k.open('app/Transfer.html?c=lin'); await demo(k, '超时，再查成功'); for (const x of '66.8') await k.tap(x, { in: '.k-keys' }); await k.tap('转账'); await k.tap('确认，去付款'); await pinTo(k, '123456'); ok(await k.has('正在提交'), '不在提交中'); await k.p.reload(); await k.wait(200); let t = await k.text(); ok(t.includes('先查清楚') && t.includes('66.80') && t.includes('林晓雨'), '刷新后不是原单');
  await k.p.getByRole('button', { name: '查询这笔' }).dblclick(); await k.wait(1100); ok(await k.has('等林晓雨收款'), '没有查到'); await k.tap('完成', { wait: 250 }); eq(await k.p.locator('.m-money:has-text("66.80")').count(), 1, '聊天里不是一条');
});
test('复审04 网页连点付款只提交一次，88 元只用于新建演示单', WEB, async k => {
  await k.open('web/WebPay.html'); ok((await dlg(k)).includes('88.00'), '演示单不是 88'); await demo(k, '直接成功'); await k.tap('确认，去付款'); await pinTo(k, '123456'); await k.p.getByRole('button', { name: '付款', exact: true }).dblclick(); await k.wait(1000); ok(await k.has('红包已发出'), '没有发出'); await k.tap('完成'); eq(await k.p.locator('.m-money:has-text("元旦快乐")').count(), 1, '发了不止一个');
});
test('复审04 大字版没查清的转账，关掉再进来还是那一笔', [360, 640], async k => {
  await k.open('app/ElderTransfer.html?c=gu'); await demo(k, '超时，再查成功'); for (const x of '35') await k.tap(x); await k.tap('下一步'); await k.tap('对，就是小姑'); for (let i = 0; i < 6; i++) await k.tap('1'); await k.wait(900); ok(await k.has('给小姑转 35.00 元'), '没有说清是哪一笔');
  await k.open('app/ElderTransfer.html?c=son&clean=1'); ok(await k.has('给小姑转 35.00 元'), '能开新单'); await k.tap('查这一笔', { wait: 950 }); ok(await k.has('已转给小姑 35.00 元'), '没有查到');
});

/* ---------- 05 专属红包 ---------- */
const only = async (k, who) => { await k.tap('专属'); await k.css('.k-cell:has-text("发给谁")'); await k.css('.k-page .k-cell:has-text("' + who + '")'); };
test('复审05 现有业务没有专属红包，默认不出现', APP, async k => { await k.open('app/SendPacket.html?c=family&clean=1'); eq(await k.p.getByRole('tab').count(), 2, '种类数'); ok(!(await k.has('专属')), '默认出现了专属'); });
test('复审05 专属红包：核对、密码、结果、聊天、详情都写明给谁和哪个群', APP, async k => {
  await k.open('app/SendPacket.html?c=family&clean=1&proposal=1'); await k.tap('专属'); await k.tap('塞钱进红包'); eq(await k.p.locator(DLG).count(), 0, '没选人就能继续'); await only(k, '姑姑'); await only(k, '爸爸'); await k.tap('塞钱进红包');
  let t = await dlg(k); ok(t.includes('专属') && t.includes('爸爸') && t.includes('相亲相爱一家人') && t.includes('188.00') && !t.includes('普通') && !t.includes('姑姑'), '核对页：' + t); await k.tap('确认，去付款'); t = await dlg(k); ok(t.includes('爸爸') && t.includes('专属') && t.includes('相亲相爱一家人'), '密码页：' + t);
  await pinTo(k, '123456'); await k.wait(1000); t = await k.text(); ok(t.includes('只有爸爸能领') && t.includes('相亲相爱一家人'), '结果页：' + t); await k.open('app/Group.html?c=family&clean=1&proposal=1'); const m = k.p.locator('.m-money').last(); t = await m.innerText(); ok(t.includes('专属红包') && t.includes('等爸爸领取'), '聊天气泡：' + t); await m.click(); await k.wait(80); t = await dlg(k); ok(t.includes('指定的人') && t.includes('爸爸') && t.includes('SAMPLE'), '详情：' + t);
});
test('复审05 失败重试保留指定的人，换成普通就不带人', APP, async k => {
  await k.open('app/SendPacket.html?c=family&proposal=1'); await demo(k, '明确失败'); await only(k, '爸爸'); await k.tap('塞钱进红包'); await k.tap('确认，去付款'); await pinTo(k, '123456'); await k.wait(1000); ok(await k.has('只有爸爸能领'), '失败页没写给谁'); await k.tap('重新付款'); ok(await k.has('只有爸爸能领') && await k.has('188.00'), '重试没带人');
  await k.tap('普通'); await k.tap('塞钱进红包'); const t = await dlg(k); ok(t.includes('普通') && !t.includes('爸爸'), '换成普通还带着人：' + t);
});

/* ---------- 06 网页大字 ---------- */
const LONG = '这是一段很长的草稿，用来看输入框会不会把发送按钮挤出屏幕。'.repeat(6) + '\n第二行\n第三行\n第四行';
for (const [w, hh, n] of [[1366, 768, ''], [1024, 680, ''], [820, 768, ''], [1093, 614, '（1366 放大到 125%）'], [656, 614, '（820 放大到 125%）']]) for (const z of ['标准', '大', '特大'])
  test(`复审06 网页 ${w}×${hh}${n} ${z}：输入、发送、最新消息都在屏幕里`, [w, hh], async k => {
    await k.open('web/WebSettings.html?clean=1'); await k.css('button:has-text("显示")'); await k.p.getByLabel('字号').selectOption({ label: z }); await k.wait(80); await k.open('web/WebChat.html?c=mom&clean=1'); await k.wait(120);
    for (const s of ['.w-send button', '.w-foot textarea', '.w-head h1']) ok(await k.inView(s), s + ' 不在屏幕里'); eq((await k.noScroll()).join(), 'true,true', '整页滚动');
    const box = k.p.getByLabel('输入消息'); await box.fill(LONG); await k.wait(60); ok(await k.inView('.w-send button'), '多行草稿把发送挤走了'); await k.tap('发送', { wait: 700 }); eq(await box.inputValue(), '', '没有发出去'); await box.fill('收到，' + z); await box.press('Enter'); await k.wait(700);
    ok(await k.inView('.m:last-child .m-b'), '最新消息看不到'); ok((await k.p.locator('.m').last().innerText()).includes('收到，' + z), '最后一条不对'); ok(await k.p.locator('.m-list').evaluate(e => e.clientHeight > 90), '消息区太矮');
  });
