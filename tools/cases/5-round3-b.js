// 第三轮 05：群好友权限。示例品牌乙启用，品牌甲（默认）不受影响
const { test, eq, ok, APP, WEB } = require('../test.js');
const demo = async (k, ...a) => { await k.tap('演示'); for (const t of a) await k.tap(t); await k.tap('收起'); };
const dlg = k => k.p.locator('[role=dialog]').last().innerText();
const who = async (k, n) => { await k.css(`.k-cell:has-text("${n}")`); await k.tap('查看资料'); };
const row = (k, n) => k.p.locator(`.k-cell:has-text("${n}")`).first().innerText();
const fr = (k, js) => k.p.evaluate(js);
const ACC = ['liu_dashan', '80015527'];

test('三轮05 品牌甲不变：新群允许互加，没有授权入口，允许的群里能看账号、能申请', APP, async k => {
  await k.open('app/NewGroup.html?clean=1'); await k.css('.k-cell:has-text("安然"), label:has-text("安然")'); await k.css('.k-cell:has-text("老周"), label:has-text("老周")'); await k.tap('建群（2 人）', { wait: 300 }); ok(k.p.url().includes('c=new1') && !(await k.has('默认不能互相加好友')), '新群不对'); await k.open('app/GroupAdmin.html?c=new1&clean=1'); eq(await k.p.getByRole('switch', { name: '群成员可以互相加好友' }).getAttribute('aria-checked'), 'true', '新群开关');
  await k.open('app/Members.html?c=hike&clean=1'); await who(k, '大刘'); ok((await dlg(k)).includes(ACC[0]) && (await dlg(k)).includes(ACC[1]), '允许互加时账号不见了'); await k.tap('加为好友'); await k.tap('发送申请'); ok(await k.has('等对方同意'), '申请没发出'); await k.open('app/GroupInfo.html?c=hike&clean=1'); ok(!(await k.has('批量添加')), '多了批量入口');
  await k.p.setViewportSize({ width: 1366, height: 768 }); await k.open('admin/AdmFriend.html?clean=1'); ok(await k.has('这个品牌没有启用'), '甲也启用了'); await k.open('admin/AdmUser.html?id=gaoshou_z&clean=1'); ok(!(await k.has('直接加好友授权')), '用户详情多了授权'); await k.open('admin/AdmHome.html?clean=1'); ok(!(await k.has('群内加好友权限')), '菜单多了一项');
});
test('三轮05 品牌乙：新群默认禁止，已有的群不变，改默认只影响以后的群', APP, async k => {
  const mk = async () => { await k.open('app/NewGroup.html'); await k.css('.k-cell:has-text("安然"), label:has-text("安然")'); await k.css('.k-cell:has-text("老周"), label:has-text("老周")'); await k.tap('建群（2 人）', { wait: 300 }); }, sw = async c => { await k.open(`app/GroupAdmin.html?c=${c}`); return k.p.getByRole('switch', { name: '群成员可以互相加好友' }).getAttribute('aria-checked'); };
  await k.open('app/GroupInfo.html?c=hike'); await demo(k, '乙'); await mk(); ok(await k.has('默认不能互相加好友'), '新群没有说明'); eq(await sw('new1'), 'false', '新群默认'); await fr(k, () => Chats.setRole('hike', 'owner')); eq(await sw('hike'), 'true', '已有的群被改了');
  await k.p.setViewportSize({ width: 1366, height: 768 }); await fr(k, () => Adm.set('sup')); await k.open('admin/AdmFriend.html?clean=1'); await k.p.getByRole('switch', { name: '默认禁止互相加好友' }).click(); await k.wait(60); await k.p.setViewportSize({ width: 390, height: 844 }); await mk(); eq(await sw('new2'), 'true', '改默认后的新群'); eq(await sw('new1'), 'false', '以前的群跟着变了');
});
for (const [name, size, open] of [['App', APP, 'app/Members.html?c=hike'], ['网页版', WEB, 'web/WebChat.html?c=hike']]) test(`三轮05 ${name}：禁止互加时普通成员看不到账号、不能申请，好友和管理员不受影响`, size, async k => {
  const go = async () => { await k.open(open); if (name === '网页版') await k.tap('查看和管理成员', { has: 1 }); }; const mem = async n => { await go(); if (name === '网页版') { await k.p.locator(`.k-pop .k-cell:has-text("${n}")`).first().click(); await k.wait(60); await k.tap('查看资料'); } else await who(k, n); };
  await k.open(open); await demo(k, '禁止互加'); await mem('大刘'); let t = await dlg(k); ok(!ACC.some(a => t.includes(a)) && t.includes('不显示'), '账号没有隐藏'); ok(await k.p.getByRole('button', { name: '不能通过这个群加好友' }).isDisabled(), '还能申请'); await mem('林晓雨'); t = await dlg(k); ok(t.includes('xiaoyu_lin') && t.includes('发消息'), '好友也被隐藏');
  await fr(k, () => Chats.setRole('hike', 'admin')); await mem('大刘'); t = await dlg(k); ok(t.includes(ACC[0]) && t.includes('加为好友'), '管理员的权限没了'); await k.tap('加为好友'); await k.tap('发送申请'); ok(await k.has('等对方同意'), '管理员不能申请');
});
test('三轮05 填申请时群里刚好关掉互加，这次不发出', APP, async k => {
  await k.open('app/Members.html?c=hike&clean=1'); await who(k, '大刘'); await k.tap('加为好友'); await fr(k, () => Friend.setBan('hike', true)); await k.tap('发送申请'); ok(await k.has('没有发出申请') && await k.has('开启了群内禁止加好友'), '没拦住'); eq(await fr(k, () => Friend.sent().length), 0, '多了一条申请');
});
test('三轮05 知道账号或手机号可以搜到；对方关了搜索就找不到，说法一样', APP, async k => {
  await k.open('app/AddFriend.html?clean=1'); await fr(k, () => Friend.setBan('hike', true)); const q = async v => { await k.fill('搜索账号或手机号', v); await k.css('.k-cell:has-text("搜索「")'); }; await q('meng_hike'); const a = await k.p.locator('.k-note').first().innerText(); await q('nobody_1'); eq(await k.p.locator('.k-note').first().innerText(), a, '两种情况说法不同'); await q('13500000031'); await k.tap('加为好友'); ok(await k.has('等对方同意'), '搜索不能申请');
  await fr(k, () => Friend.agree('s1')); eq(await fr(k, () => Friend.is('daliu')), true, '搜索来的申请被群限制了'); await k.p.setViewportSize({ width: 1366, height: 768 }); await k.open('web/WebContacts.html?clean=1'); ok(await k.has('大刘') && await k.has('11 位好友'), '通讯录没有新好友'); await k.p.getByRole('button', { name: '添加朋友' }).click(); await k.p.locator('[role=dialog] input').fill('meng_hike'); await k.tap('发送申请'); ok(await k.has('关闭了搜索'), '网页版没说明');
});
test('三轮05 后台授权：说明两种影响；单独申请仍要同意，批量不用同意；收回后都停', WEB, async k => {
  await k.open('admin/AdmFriend.html'); await demo(k, '乙', '系统管理员'); ok(await k.has('群聊管理') && await k.p.locator('nav a:has-text("群内加好友权限")').count(), '菜单没有入口'); await k.p.locator('tr:has-text("宁远") button:has-text("授权")').click(); await k.wait(80); const t = await dlg(k); ok(t.includes('对方同意后才成为好友') && t.includes('不需要对方同意'), '没说清两种影响'); await k.tap('授权'); ok((await k.p.locator('table').last().innerText()).includes('宁远'), '没有记录');
  await k.open('web/WebChat.html?c=hike&clean=1'); await fr(k, () => Friend.setBan('hike', true)); await k.p.reload(); await k.wait(150); await k.tap('查看和管理成员', { has: 1 }); await k.p.locator('.k-pop .k-cell:has-text("大刘")').first().click(); await k.wait(60); await k.tap('查看资料'); ok(!(await dlg(k)).includes(ACC[0]), '有授权也不该看到账号'); await k.tap('加为好友'); await k.tap('发送申请'); ok(!(await fr(k, () => Friend.is('daliu'))) && await k.has('等对方同意'), '单独申请直接成了好友');
  await k.p.setViewportSize({ width: 390, height: 844 }); await k.open('app/GroupInfo.html?c=hike&clean=1'); await k.tap('批量添加群成员为好友', { has: 1 }); ok((await dlg(k)).includes('2 人') && !(await dlg(k)).includes('老周'), '预览不对'); await k.tap('下一步'); ok((await dlg(k)).includes('不需要对方同意') && (await dlg(k)).includes('按后台授权'), '确认没说明'); await k.tap('确认添加'); ok(await k.has('已添加 2 位好友'), '没加上'); await k.tap('知道了'); await k.tap('批量添加群成员为好友', { has: 1 }); ok(await k.has('没有可以添加的人'), '会重复添加'); await k.open('app/Contacts.html?clean=1'); ok(await k.has('大刘') && await k.has('小孟'), '通讯录没有');
});
test('三轮05 批量确认前授权被收回，一个都不加', APP, async k => {
  await k.open('app/GroupInfo.html?c=hike&clean=1'); await fr(k, () => { Friend.setBrand('b'); Adm.set('sup'); Friend.grant('me', true); }); await k.p.reload(); await k.wait(120); await k.tap('批量添加群成员为好友', { has: 1 }); await k.tap('下一步'); const a = await k.ctx.newPage(); await a.goto(k.p.url().replace(/app\/.*/, 'admin/AdmFriend.html?clean=1')); await a.locator('tr:has-text("宁远") button:has-text("收回")').click(); await a.getByRole('button', { name: '收回', exact: true }).last().click(); await a.waitForTimeout(80); await k.p.bringToFront();
  ok((await dlg(k)).includes('没有授权'), '收回后还能确认'); eq(await fr(k, () => Friend.addAll('hike').stop), '授权已经被收回，没有添加任何人', '提交没拦住'); eq(await fr(k, () => Friend.is('daliu')), false, '还是加上了'); await k.tap('知道了'); ok(!(await k.has('批量添加')), '入口还在');
});
/* 旧申请：点同意时再查一遍 */
const old = [['没有变化，正常通过', [], 1], ['群里打开了禁止互加', ['禁止互加'], 0, '现在不能互相加好友'], ['申请人是管理员', ['禁止互加', '管理员'], 1], ['管理员被降级', ['禁止互加', '管理员', '普通成员'], 0, '现在不能互相加好友'], ['申请人有授权', ['乙', '禁止互加', '有授权'], 1], ['授权被收回', ['乙', '禁止互加', '有授权', '普通成员'], 0, '现在不能互相加好友'], ['申请人退了群', ['已退群'], 0, '已经不在']];
for (const [n, steps, pass, why] of old) test('三轮05 同意旧申请：' + n, APP, async k => {
  await k.open('app/NewFriends.html'); if (steps[0] === '乙') await demo(k, '乙'); if (steps.length) await demo(k, ...steps.filter(s => s !== '乙')); await k.p.locator('.k-cell:has-text("大刘") button').click(); await k.wait(80); const t = await row(k, '大刘'); ok(t.includes(pass ? '已添加' : '已失效') && (!why || t.includes(why)), t); eq(await fr(k, () => Friend.is('daliu')), !!pass, '好友关系');
  if (!pass) { await fr(k, () => { Friend.setBan('hike', false); Chats.back('hike', '大刘'); }); await k.p.reload(); await k.wait(100); ok((await row(k, '大刘')).includes('已失效'), '失效后又活了'); } ok(await k.p.locator('.k-cell:has-text("孟晓") button').isEnabled(), '影响了别的申请');
  await k.p.setViewportSize({ width: 1366, height: 768 }); await k.open('web/WebContacts.html?clean=1'); await k.tap('新的朋友', { has: 1 }); ok((await row(k, '大刘')).includes(pass ? '已添加' : '已失效'), '网页版不一致');
});
test('三轮05 我发出的申请：我被收回授权、管理员被降级、我退群后，对方同意也不算', APP, async k => {
  for (const [on, off, why] of [["Friend.grant('me', true)", "Friend.grant('me', false)", '不能互相加'], ["Chats.setRole('hike', 'admin')", "Chats.setRole('hike', 'member')", '不能互相加'], ['0', "Chats.set('hike', { gone: 1 })", '你已经不在']]) {
    await k.open('app/NewFriends.html?clean=1'); await fr(k, () => { Page.reset(); Friend.setBrand('b'); }); await fr(k, on); if (on !== '0') await fr(k, () => Friend.setBan('hike', true)); eq(await fr(k, () => Friend.apply('meng', 'hike', '')), '', '没发出去'); await fr(k, off); await k.open('app/NewFriends.html'); await demo(k, '点同意'); const t = await k.p.locator('.k-group').filter({ hasText: '我发出的' }).last().innerText(); ok(t.includes('已失效') && t.includes(why), off + ' ' + t); eq(await fr(k, () => Friend.is('meng')), false, '还是成了好友');
  }
});
test('三轮05 已经是好友的，禁止互加、收回授权、退群后都还是好友', APP, async k => {
  await k.open('app/NewFriends.html'); await k.p.locator('.k-cell:has-text("大刘") button').click(); await k.wait(60); await demo(k, '禁止互加', '已退群'); await k.open('app/Contacts.html?clean=1'); ok(await k.has('大刘') && await k.has('林晓雨'), '好友没了'); await k.open('app/FriendCard.html?c=daliu&clean=1'); ok(await k.has('liu_dashan') && await k.has('发消息'), '资料打不开'); await k.open('app/Chat.html?c=daliu&clean=1'); ok(await k.has('大刘'), '聊天打不开');
});
