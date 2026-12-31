// 独立复审 07 到 11。开关和额度都在后台页面里改，文件和视频都从聊天工具栏发
const { test, eq, ok, APP, WEB } = require('../test.js');
const DLG = '[role=dialog]', dlg = k => k.p.locator(DLG).last().innerText(), pin = async (k, v = '123456') => { await k.p.locator('.k-pin input').first().fill(v); await k.wait(60); };
/* 后台「功能开关和品牌」：点开关、改上限、保存 */
const feat = async (k, names, max) => { await k.as('sup'); /* 第十六轮起，功能开关都只有系统管理员能改 */ await k.open('admin/AdmFeatures.html?clean=1'); for (const n of names) await k.tap(n); if (max) await k.fill('单个视频最大', String(max)); await k.tap('保存修改'); await k.tap('保存'); ok(await k.has('已保存'), '没有保存'); };
const limit = async (k, o) => { await k.as('fin'); await k.open('admin/AdmLimits.html?clean=1&open=all'); for (const n in o) await k.fill(n, String(o[n])); await k.tap('保存', { has: 1, first: 1 }); await k.tap('保存'); ok(await k.has('已保存，已生效'), '额度没有保存'); };
const webPay = async (k, who, kind, amt, x = {}) => { await k.open('web/WebChat.html?clean=1&c=' + who); await k.tap(kind, { in: '.w-tools' }); await k.fill(x.label || '金额（元）', String(amt)); if (x.count) await k.fill('红包个数', String(x.count)); await k.tap('下一步'); };
const webDone = async k => { await k.tap('确认，去付款'); await pin(k); await k.tap('付款', { wait: 850 }); ok(await k.has('已发出'), '没有付成'); return ((await dlg(k)).match(/SAMPLE\d+/) || [])[0]; };
const video = async k => { await k.tap('文件', { in: '.w-tools' }); await k.tap('发送大视频'); };
const last = k => k.p.locator('.m').last().innerText(), files = k => k.p.locator('.m-file').count();

/* ---------- 07 功能开关 ---------- */
test('复审07 后台关掉转账、红包、零钱、已读，网页版入口和实际操作一起关', WEB, async k => {
  await feat(k, ['个人转账', '红包', '零钱', '群消息已读未读']);
  await k.open('web/WebChat.html?c=mom&clean=1'); eq(await k.p.locator('.w-tools [aria-label=转账]').count(), 0, '转账还在'); eq(await k.p.locator('.w-tools [aria-label=发红包]').count(), 0, '红包还在'); eq(await k.p.locator('.rail a:has-text("钱包")').locator('visible=true').count(), 0, '钱包还在');
  await k.open('web/WebChat.html?c=family&clean=1'); ok(!(await k.has('人已读')) && !(await k.has('未读')), '群已读还在'); await k.p.locator('.m-b').last().click({ button: 'right' }); await k.wait(60); ok(!(await k.has('已读情况')), '右键还能看已读'); await k.p.keyboard.press('Escape');
  await k.open('web/WebWallet.html?clean=1'); ok(await k.has('零钱暂未开放') && !(await k.has('1,286.50')), '直接打开钱包还能用'); await k.open('web/WebPay.html?clean=1'); ok(await k.has('红包暂未开放'), '直接打开付款页还能付'); eq(await k.p.getByLabel('六位支付密码').count(), 0, '能输密码');
  await k.open('web/WebChat.html?c=mom&clean=1'); ok(await k.has('已读'), '单聊的已读不该受影响');
});
test('复审07 同一份开关在 App 生效，旧页面直接打开也用不了', APP, async k => {
  await feat(k, ['个人转账', '红包', '零钱', '群消息已读未读']);
  await k.open('app/Me.html?clean=1'); ok(!(await k.has('零钱')) && !(await k.has('钱包')), '「我」里还有零钱'); await k.open('app/Chat.html?c=mom&clean=1'); await k.tap('更多功能'); ok((await k.p.locator('.m-tools').innerText()).includes('文件'), '工具栏不对'); ok(!/红包|转账/.test(await k.p.locator('.m-tools').innerText()), 'App 还有红包或转账');
  await k.open('app/Group.html?c=family&clean=1'); ok(!(await k.has('人已读')), 'App 群已读还在'); await k.open('app/Main.html?clean=1'); await k.tap('更多操作'); ok(!(await k.has('收付款')), '收付款还在');
  for (const [u, t] of [['Transfer.html?c=mom', '转账'], ['TransferPin.html', '转账'], ['ElderTransfer.html?c=son', '转账'], ['ElderContacts.html?do=pay', '转账'], ['SendPacket.html?c=family', '红包'], ['Wallet.html', '零钱'], ['Balance.html', '零钱'], ['TopUp.html', '零钱'], ['Withdraw.html', '零钱'], ['ReceiveCode.html', '零钱']]) { await k.open('app/' + u + (u.includes('?') ? '&' : '?') + 'clean=1'); ok(await k.has(t + '暂未开放'), u + ' 还能打开'); ok(!/转账金额|塞钱|1,286/.test(await k.text()), u + ' 还看得到内容'); }
  await k.open('app/Chat.html?c=mom&clean=1'); await k.css('.m-money:has-text("元旦快乐，平安喜乐")'); await k.tap('拆开红包'); ok(await k.has('已存入零钱'), '已经发出的红包应该还能领');
});
test('复审07 只关转账，红包和零钱不受影响；重新打开后恢复', WEB, async k => {
  await feat(k, ['个人转账']); await k.open('web/WebChat.html?c=mom&clean=1'); eq(await k.p.locator('.w-tools [aria-label=转账]').count(), 0, '转账还在'); eq(await k.p.locator('.w-tools [aria-label=发红包]').count(), 1, '红包不见了'); await k.open('web/WebWallet.html?clean=1'); ok(await k.has('1,286.50'), '零钱不见了'); eq(await k.p.locator('.ww-bal button:has-text("转账")').locator('visible=true').count(), 0, '钱包里转账还在');
  await feat(k, ['个人转账']); await webPay(k, 'mom', '转账', '1'); ok(await k.has('核对付款'), '重新打开后不能转账');
});
test('复审07 填到一半被关掉，最后一步也付不出去', WEB, async k => {
  await webPay(k, 'mom', '转账', '10'); await k.tap('确认，去付款'); await pin(k); const b = await k.ctx.newPage(), kb = { ...k, p: b, open: q => b.goto(k.p.url().replace(/web\/.*/, q)).then(() => b.waitForTimeout(150)), as: w => kb.open('admin/AdmHome.html').then(() => b.evaluate(w => Adm.set(w), w)), tap: async t => { await b.getByRole('switch', { name: t }).or(b.getByRole('button', { name: t, exact: true })).last().click(); await b.waitForTimeout(80); }, has: async t => (await b.evaluate(() => document.body.innerText)).includes(t) };
  await feat(kb, ['个人转账']); await k.p.bringToFront(); await k.wait(100); await k.tap('付款'); await k.wait(900); ok(!(await k.has('转账已发出')) && await k.has('这次没有付款'), '还是付出去了');
});
test('复审07 视频上限和续传开关分开算', WEB, async k => {
  await feat(k, ['大视频暂停和续传'], 100); await k.open('web/WebChat.html?c=lin&clean=1'); await video(k); ok(await k.has('现在单个视频最多 100 MB'), '开了续传就不看上限了'); eq(await files(k), 0, '超过上限还在上传'); await k.tap('知道了');
  await feat(k, [], 500); await k.open('web/WebChat.html?c=lin&clean=1'); await video(k); await k.wait(600); ok((await last(k)).includes('上传中'), '500 MB 时没有上传'); await k.tap('暂停'); ok((await last(k)).includes('已暂停'), '不能暂停'); await k.tap('继续'); await k.wait(400); ok((await last(k)).includes('上传中'), '不能继续');
  await feat(k, ['大视频暂停和续传']); await k.open('web/WebChat.html?c=zhou&clean=1'); const n = await files(k); await video(k); await k.wait(500); eq(await files(k), n + 1, '关了续传就不能发了'); eq(await k.p.getByRole('button', { name: '暂停', exact: true }).count(), 0, '关了续传还能暂停');
});

/* ---------- 08 刷新恢复 ---------- */
const poll = async (k, t, ms = 9000) => { for (let i = 0; i < ms / 100; i++) { if ((await last(k)).includes(t)) return; await k.wait(100); } throw Error('等不到「' + t + '」，现在是：' + (await last(k))); };
test('复审08 网页文件传到一半刷新：说明原因，重选后传完，只有一条', WEB, async k => {
  await k.open('web/WebChat.html?c=lin&clean=1'); await k.tap('文件', { in: '.w-tools' }); await k.tap('发送文件'); await k.wait(620); ok((await last(k)).includes('上传中'), '没有在上传'); await k.p.reload(); await k.wait(300);
  ok((await last(k)).includes('页面刷新过，没有传完'), '没有说明：' + await last(k)); await k.tap('重新选文件'); ok(await k.has('重新上传'), '没有说明要重选'); await k.tap('选文件'); await poll(k, '已发送'); eq(await files(k), 1, '多了一条');
});
test('复审08 网页续传视频刷新后从原来的进度接着传', WEB, async k => {
  await feat(k, ['大视频暂停和续传']); await k.open('web/WebChat.html?c=lin&clean=1'); await video(k); await k.wait(1150); const a = +(await last(k)).match(/(\d+)%/)[1]; await k.p.reload(); await k.wait(300); const t = await last(k), b = +(t.match(/(\d+)%/) || [])[1]; ok(t.includes('页面刷新过，已暂停') && b >= a, '没有停在原来的进度：' + t);
  await k.tap('继续'); await k.tap('选文件'); await k.wait(350); ok(+(await last(k)).match(/(\d+)%/)[1] >= b, '从头开始了'); await poll(k, '已发送'); eq(await files(k), 1, '多了一条');
});
test('复审08 等待确认、发送中刷新都会自己走完', WEB, async k => {
  await k.open('web/WebChat.html?c=lin&clean=1'); await k.tap('文件', { in: '.w-tools' }); await k.tap('发送文件'); await poll(k, '等待确认'); await k.p.reload(); await poll(k, '已发送'); eq(await files(k), 1, '多了一条');
  await k.fill('输入消息', '刷新试试'); await k.tap('发送', { wait: 20 }); await k.p.reload(); await k.wait(900); eq(await k.p.locator('.k-spin').count(), 0, '还在转圈'); eq(await k.p.locator('.m-b:has-text("刷新试试")').count(), 1, '文字不是一条'); ok(!(await k.p.locator('.m-bad').count()), '变成了失败');
});
test('复审08 App 文件和视频刷新后自动接着传；失败重试还是同一条', APP, async k => {
  await k.open('app/Chat.html?c=lin&clean=1'); await k.tap('更多功能'); await k.tap('文件'); await k.wait(620); await k.p.reload(); await poll(k, '已发送'); eq(await files(k), 1, '多了一条');
  await k.open('app/Chat.html?c=lin'); await k.tap('演示'); await k.tap('断网'); await k.tap('收起'); await k.tap('更多功能'); await k.tap('文件'); await k.wait(700); ok((await last(k)).includes('网络不通'), '断网没有提示'); await k.tap('演示'); await k.tap('已连接'); await k.tap('收起'); await k.tap('重试'); await poll(k, '已发送'); eq(await files(k), 2, '重试多了一条');
});

/* ---------- 09 余额、额度、账单 ---------- */
test('复审09 余额不够付不出去，带到充值；余额不变', WEB, async k => {
  await webPay(k, 'mom', '转账', '2389.67'); ok((await dlg(k)).includes('零钱不够，还差 1,103.17 元') && !(await k.has('核对付款')), '余额不够还能继续'); await k.tap('去充值', { wait: 250 }); ok(await k.has('充值到零钱') && await k.has('1,286.50'), '没有到充值');
});
test('复审09 付成以后扣零钱，网页版和 App 的账单都能按单号查到', WEB, async k => {
  await webPay(k, 'mom', '转账', '73.21'); const id = await webDone(k); await k.tap('看账单', { wait: 250 }); ok(await k.has('转账给妈妈') && await k.has('−73.21') && await k.has('共 1 笔'), '网页账单没有'); await k.tap('转账给妈妈'); ok((await dlg(k)).includes(id), '单号不对'); await k.open('web/WebWallet.html?clean=1'); ok(await k.has('1,213.29') && await k.has('−73.21'), '余额没扣');
  await k.p.setViewportSize({ width: 390, height: 844 }); await k.open('app/Wallet.html?clean=1'); ok(await k.has('1,213.29') && await k.has('−73.21'), 'App 余额不一样'); await k.open('app/Bills.html?clean=1'); await k.css('a:has-text("−73.21")', 250); ok(await k.has(id) && await k.has('等对方收款'), 'App 账单详情不是这一笔');
  await k.open('app/Chat.html?c=mom&clean=1'); await k.css('.m-money:has-text("73.21")', 250); ok(await k.has(id), '从聊天点进去不是这一笔');
});
test('复审09 没付成不扣钱、不进账单；查清成功只扣一次', WEB, async k => {
  await k.open('web/WebChat.html?c=mom'); await k.tap('演示'); await k.tap('超时，再查没付'); await k.tap('收起'); await k.tap('转账', { in: '.w-tools' }); await k.fill('金额（元）', '50'); await k.tap('下一步'); await k.tap('确认，去付款'); await pin(k); await k.tap('付款', { wait: 850 }); await k.tap('查询这笔', { wait: 850 }); ok(await k.has('没有付款'), '没有失败'); await k.open('web/WebWallet.html'); ok(await k.has('1,286.50') && !(await k.has('−50.00')), '没付成也扣了');
  await k.tap('演示'); await k.tap('超时，再查成功'); await k.tap('收起'); await k.tap('转账', { in: '.ww-bal' }); await k.css('.k-cell:has-text("妈妈")'); await k.fill('金额（元）', '50'); await k.tap('下一步'); await k.tap('确认，去付款'); await pin(k); await k.tap('付款', { wait: 850 }); await k.p.getByRole('button', { name: '查询这笔' }).dblclick(); await k.wait(900); await k.tap('完成'); ok(await k.has('1,236.50'), '扣的不是一次'); eq(await k.p.locator('td:has-text("−50.00")').count(), 1, '账单不是一条');
});
test('复审09 默认例子能走通：网页家庭群 5×88，App 普通 3×100', WEB, async k => {
  await k.open('web/WebChat.html?c=family&clean=1'); await k.tap('发红包', { in: '.w-tools' }); await k.tap('下一步'); ok(await k.has('核对付款') && await k.has('440.00'), '默认例子被拦'); await webDone(k);
  await k.p.setViewportSize({ width: 390, height: 844 }); await k.open('app/SendPacket.html?c=family&clean=1'); await k.tap('普通'); const L = k.p.locator('.pa-row input'); await L.first().fill('3'); await L.nth(1).fill('100'); await k.wait(40); ok(!(await k.has('单个红包最多')), '按总额算了单个上限'); await k.tap('塞钱进红包'); ok((await dlg(k)).includes('300.00'), '走不通'); await k.tap('确认，去付款'); for (let i = 0; i < 6; i++) await k.tap('1', { in: '.k-pin' }); await k.wait(950); ok(await k.has('红包已发出'), '没有发出'); await k.open('app/Wallet.html?clean=1'); ok(await k.has('546.50'), '两笔以后余额不对');
});
test('复审09 每个、一次合计、每天总额、每天笔数、短时间笔数分开拦，并说清哪一条', WEB, async k => {
  await limit(k, { '红包 单个红包最多': 60, '红包 一次发的合计最多': 100, '红包 每人每天总额': 150, '转账 单笔转账最多': 300, '转账 每人每天总额': 450, '转账 每人每天笔数': 3, '短时间 窗口内最多': 2 });
  const L = { label: '每个金额（元）' }; await webPay(k, 'family', '发红包', 70, { ...L, count: 1 }); ok((await dlg(k)).includes('单个红包最多 60 元'), '每个'); await webPay(k, 'family', '发红包', 40, { ...L, count: 3 }); ok((await dlg(k)).includes('合计最多 100 元'), '合计');
  await webPay(k, 'family', '发红包', 50, { ...L, count: 2 }); await webDone(k); await webPay(k, 'family', '发红包', 30, { ...L, count: 2 }); ok((await dlg(k)).includes('今天的红包最多 150 元，已付 100 元，还能付 50 元'), '每天总额：' + await dlg(k));
  await webPay(k, 'mom', '转账', 301); ok((await dlg(k)).includes('单笔转账最多 300 元'), '单笔'); await webPay(k, 'mom', '转账', 251); ok((await dlg(k)).includes('已付 200 元，还能付 250 元'), '转账每天总额'); await webPay(k, 'mom', '转账', 1); await webDone(k); await webPay(k, 'lin', '转账', 1); await webDone(k); await webPay(k, 'lin', '转账', 1); ok((await dlg(k)).includes('今天最多付 3 笔转账'), '每天笔数');
  await limit(k, { '转账 每人每天笔数': 50 }); await webPay(k, 'lin', '转账', 1); ok((await dlg(k)).includes('10 分钟内最多付 2 笔转账'), '短时间'); await webPay(k, 'mom', '发红包', 10); ok(await k.has('核对付款'), '转账次数算到红包里了');
});
test('复审09 后台额度不能互相矛盾', WEB, async k => { await k.as('fin'); await k.open('admin/AdmLimits.html?clean=1&open=all'); await k.fill('红包 单个红包最多', '20000'); await k.tap('保存', { has: 1, first: 1 }); ok(await k.has('单个红包上限不能超过一次发的合计'), '没拦住'); });
test('复审09 提现冻结、驳回退回，零钱和账单一起变', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await k.css('.adm-q button:has-text("宁远")'); await k.tap('驳回'); await k.tap('确认驳回'); await k.open('web/WebWallet.html?clean=1'); ok(await k.has('1,786.50'), '驳回后没有退回'); ok(await k.has('已驳回，已退回'), '账单状态没变');
  await k.tap('提现', { in: '.ww-bal' }); await k.fill('提现金额（元）', '300'); await k.tap('下一步'); await k.tap('确认，输支付密码'); await pin(k); await k.p.locator(DLG).getByRole('button', { name: '提现', exact: true }).click(); await k.wait(80); await k.tap('知道了'); ok(await k.has('1,486.50') && await k.has('−300.00'), '提交后没有冻结');
});
test('复审09 领红包、收转账都存进零钱，重复打开不多加', APP, async k => {
  for (let i = 0; i < 2; i++) { await k.open('app/ReceiveTransfer.html?clean=1'); if (!i) await k.tap('收款', { has: 1 }); ok(await k.has('已收款'), '没有收款'); } await k.open('app/Chat.html?c=mom&clean=1'); await k.css('.m-money:has-text("元旦快乐，平安喜乐")'); await k.tap('拆开红包'); await k.open('app/Wallet.html?clean=1'); ok(await k.has('1,419.50'), '余额不对'); ok(await k.has('妈妈的红包') && await k.has('陈立转来'), '账单没有');
});

/* ---------- 10 搜索 ---------- */
const GS = '搜索联系人、群聊和聊天记录';
test('复审10 网页窄屏：点进结果再返回，关键词、分类、位置都在', [820, 420], async k => {
  await k.open('web/WebChat.html?clean=1'); await k.fill(GS, '防晒'); await k.css('.w-side .k-cell:has-text("防晒")', 300); ok(await k.has('周末徒步群（36）'), '没有进聊天'); ok(await k.inView('.m.hit'), '没有定位到那一条'); await k.tap('返回会话列表'); eq(await k.p.getByLabel(GS).inputValue(), '防晒', '关键词丢了'); ok(await k.p.locator('.w-side .k-cell:has-text("防晒")').isVisible(), '结果丢了');
  await k.fill(GS, 'a'); await k.tap('联系人', { in: '.w-side .k-chips' }); await k.p.locator('.w-list').evaluate(e => { e.scrollTop = 120; }); await k.wait(40); const y = await k.p.locator('.w-list').evaluate(e => e.scrollTop); ok(y > 40, '结果不够长，测不了位置'); await k.p.locator('.w-side .k-cell').last().click(); await k.wait(120); await k.tap('返回会话列表'); eq(await k.p.locator('.w-side .k-chips [aria-selected=true]').innerText(), '联系人', '分类丢了'); ok(Math.abs(await k.p.locator('.w-list').evaluate(e => e.scrollTop) - y) < 60, '位置丢了');
});
test('复审10 语音命中显示那句话并标出来，没转文字的搜不到', WEB, async k => {
  await k.open('web/WebChat.html?c=mom&clean=1'); await k.tap('查找聊天记录'); await k.fill('在「妈妈」里查找', '鲈鱼'); const r = k.p.locator(DLG + ' .k-cell:has-text("语音")'); eq(await r.count(), 1, '没有命中'); ok((await r.innerText()).includes('你爸买了条鲈鱼'), '没有显示那句话'); eq(await r.locator('mark').innerText(), '鲈鱼', '没有标出来'); await r.click(); await k.wait(120); ok(await k.inView('.m.hit'), '没有定位'); await k.tap('返回查找结果'); eq(await k.p.getByLabel('在「妈妈」里查找').inputValue(), '鲈鱼', '会话内关键词丢了');
  await k.fill('在「妈妈」里查找', '路上慢点'); ok(await k.has('没有找到'), '没转的语音被搜到了'); await k.tap('关闭'); await k.css('[data-c=lin]'); await k.tap('查找聊天记录'); eq(await k.p.getByLabel('在「林晓雨」里查找').inputValue(), '', '查找词串到别人那里'); await k.tap('关闭');
  await k.fill(GS, '鲈鱼'); eq(await k.p.locator('.w-side mark').first().innerText(), '鲈鱼', '全局搜索没有标出来'); await k.fill(GS, '不着急'); ok(await k.has('没有找到「不着急」'), '全局搜到了没转的语音'); eq(await k.p.locator('.m-txt').locator('visible=true').count(), 0, '不该默认出现转文字');
});
test('复审10 App：语音命中有片段，从结果返回还在原来的搜索', APP, async k => {
  await k.open('app/Search.html?clean=1'); await k.fill('搜索', '鲈鱼'); await k.tap('聊天记录'); eq(await k.p.locator('mark').first().innerText(), '鲈鱼', '没有标出来'); await k.css('.k-cell:has-text("鲈鱼")', 300); ok(await k.inView('.m.hit'), '没有定位'); await k.tap('返回搜索结果', { wait: 200 }); eq(await k.p.getByLabel('搜索', { exact: true }).inputValue(), '鲈鱼', '关键词丢了'); eq(await k.p.locator('.sr-tabs [aria-selected=true]').innerText(), '聊天记录', '分类丢了');
});

/* ---------- 11 首次进入定位 ---------- */
const gap = k => k.p.locator('.m-list').evaluate(e => e.scrollHeight - e.scrollTop - e.clientHeight), top = k => k.p.locator('.m-list').evaluate(e => e.scrollTop);
for (const [w, h] of [[820, 768], [656, 614]]) test(`复审11 网页 ${w}×${h}：第一次点进聊天就在最新一条，看到才消未读`, [w, h], async k => {
  await k.open('web/WebChat.html?clean=1'); ok((await k.p.locator('[data-c=mom]').innerText()).includes('2'), '初始没有未读'); await k.css('[data-c=mom]', 400); ok(await gap(k) < 4 && await top(k) > 0, '没有到最新：' + await gap(k)); ok(await k.inView('.m:last-child'), '最后一条看不到'); await k.tap('返回会话列表'); ok(!/\n2$/.test(await k.p.locator('[data-c=mom]').innerText()), '看过了未读还在');
  await k.css('[data-c=hike]', 400); ok(await gap(k) < 4, '换一个没有到最新'); await k.tap('返回会话列表'); await k.css('[data-c=mom]', 400); ok(await gap(k) < 4, '第二次进没有到最新');
});
test('复审11 从搜索进来停在那一条，不跳到最新，也不提前消未读', [820, 420], async k => {
  await k.open('web/WebChat.html?clean=1'); await k.fill(GS, '清蒸！'); await k.css('.w-side .k-cell:has-text("清蒸")', 400); ok(await k.inView('.m.hit'), '没有停在命中的那条'); ok(await gap(k) > 60, '跳到最新了'); await k.tap('返回会话列表'); await k.tap('清空'); ok((await k.p.locator('[data-c=mom]').innerText()).includes('2'), '没看到最新就消了未读');
});
