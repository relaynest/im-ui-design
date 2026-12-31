const { test, eq, ok, APP, WEB } = require('../test.js');

/* ---------- 01 注册、登录、首次打开 ---------- */
test('01 App 纯数字账号 12345678 可以注册', APP, async k => {
  await k.open('app/Register.html?clean=1'); await k.fill('账号', '12345678'); await k.fill('密码', 'abcd1234'); await k.fill('确认密码', 'abcd1234'); await k.fill('邀请码', 'AB12CD');
  await k.css('.k-agree input, .k-agree [role=checkbox]'); await k.tap('注册'); await k.wait(700); ok(await k.has('注册成功'), '没有注册成功');
});
test('01 注册出错提示在对应的框下面', APP, async k => {
  await k.open('app/Register.html?clean=1'); await k.fill('账号', 'ab'); await k.fill('密码', '1234'); await k.fill('确认密码', '1234'); await k.fill('邀请码', '000000'); await k.tap('注册');
  for (const t of ['账号为 4 到 40 位', '密码太短', '邀请码无效', '请先勾选同意']) ok(await k.has(t), '缺少提示：' + t);
  await k.fill('账号', 'ningyuan_88'); await k.tap('注册'); ok(await k.has('已经有人用了'), '没有提示账号被占用');
});
test('01 网页注册要填昵称和确认密码', WEB, async k => {
  await k.open('web/WebRegister.html?clean=1'); await k.fill('账号', 'a-b.c_1'); await k.fill('密码', '中文密码'); await k.fill('确认密码', '不一样'); await k.tap('注册');
  ok(await k.has('请填写昵称'), '没提示昵称'); ok(await k.has('两次输入的密码不一样'), '没提示确认密码'); ok(!(await k.has('密码太短')), '4 个汉字是 12 字节，不该提示太短');
});
test('01 注册成功但没登录上，带着账号去登录', APP, async k => {
  await k.open('app/Register.html?clean=1'); await k.fill('账号', 'retry_login'); await k.fill('密码', 'abcd1234'); await k.fill('确认密码', 'abcd1234'); await k.fill('邀请码', 'AB12CD'); await k.css('.k-agree input, .k-agree [role=checkbox]'); await k.tap('注册'); await k.wait(700);
  ok(await k.has('账号已注册，请登录'), '没有引导登录'); await k.tap('去登录', { wait: 300 }); eq(await k.p.getByLabel('账号', { exact: true }).inputValue(), 'retry_login', '账号');
});
test('01 后台改注册方式，App 短信、网页账号一起变', WEB, async k => {
  await k.as('sup'); await k.open('admin/AdmSettings.html?clean=1&g=all'); await k.tap('示例：App 短信、网页账号'); await k.css('.adm-pick button:has-text("开放注册")'); await k.tap('保存修改'); await k.tap('保存');
  await k.open('app/Register.html?clean=1'); ok(await k.has('手机号'), 'App 没变成短信注册'); eq(await k.p.getByLabel('邀请码', { exact: true }).getAttribute('placeholder'), '选填', '邀请码');
  await k.open('web/WebRegister.html?clean=1'); ok(await k.p.getByLabel('昵称', { exact: true }).count(), '网页没有昵称'); ok(!(await k.p.getByLabel('手机号', { exact: true }).count()), '网页不该要手机号');
});
test('01 关闭注册后仍可登录', WEB, async k => {
  await k.as('sup'); await k.open('admin/AdmSettings.html?clean=1&g=all'); await k.css('.adm-pick button:has-text("关闭注册")'); await k.tap('保存修改'); await k.tap('保存');
  await k.open('app/Register.html?clean=1'); ok(await k.has('暂不开放注册'), '没有显示关闭'); await k.tap('去登录', { wait: 300 }); ok(await k.has('忘记密码'), '登录页打不开'); ok(!(await k.has('注册新账号')), '登录页不该有注册入口');
});

/* ---------- 02 切换聊天 ---------- */
const row = n => `.w-cv[data-c=${n}]`;
test('02 免打扰按聊天分开保存', WEB, async k => {
  await k.open('web/WebChat.html?clean=1'); const sw = () => k.p.getByRole('switch', { name: '消息免打扰' }).getAttribute('aria-checked');
  await k.css(row('mom')); eq(await sw(), 'false', '妈妈默认'); await k.css(row('family')); await k.tap('消息免打扰'); eq(await sw(), 'true', '家庭群打开后');
  await k.css(row('mom')); eq(await sw(), 'false', '切回妈妈'); await k.css(row('family')); eq(await sw(), 'true', '切回家庭群');
});
test('02 草稿不丢也不串', WEB, async k => {
  await k.open('web/WebChat.html?clean=1'); const box = k.p.getByLabel('输入消息'); await k.css(row('family')); await box.fill('周六见');
  for (const c of ['mom', 'lin', 'hike', 'su']) { await k.css(row(c)); eq(await box.inputValue(), '', c + ' 的输入框'); }
  await k.css(row('family')); eq(await box.inputValue(), '周六见', '回到群里');
});
test('02 App 草稿和免打扰刷新后还在', APP, async k => {
  await k.open('app/Chat.html?c=lin&clean=1'); await k.p.locator('.m-foot textarea, .m-foot input, textarea').first().fill('到了说一声'); await k.open('app/Chat.html?c=mom&clean=1'); eq(await k.p.locator('textarea, .m-foot input').first().inputValue(), '', '妈妈的输入框');
  await k.open('app/ChatInfo.html?c=lin&clean=1'); await k.tap('消息免打扰'); await k.open('app/ChatInfo.html?c=mom&clean=1'); eq(await k.p.getByRole('switch', { name: '消息免打扰' }).getAttribute('aria-checked'), 'false', '妈妈的免打扰');
  await k.open('app/Main.html?clean=1'); ok(await k.has('到了说一声'), '消息列表没有显示草稿');
});
test('02 App 四个聊天标题和内容各是各的', APP, async k => {
  for (const [c, n, t] of [['mom', '妈妈', '清蒸！'], ['lin', '林晓雨', '南门见'], ['family', '相亲相爱一家人', '元旦几点到家'], ['hike', '周末徒步群', '路线我发群里了']]) { await k.open('app/Main.html?clean=1'); await k.css(`.c-row[data-c=${c}]`, 300); const s = await k.text(); ok(s.includes(n) && s.includes(t), n + ' 的内容不对'); }
});
test('02 大字版点小姑不会打开儿子', APP, async k => {
  await k.open('app/Elder.html?clean=1'); await k.p.getByText('小姑').first().click(); await k.wait(300); ok((await k.p.locator('header').innerText()).includes('小姑'), '标题不是小姑'); ok(await k.has('晚上一起跳舞吗'), '内容不对');
  await k.p.locator('.e-call').click(); await k.wait(300); ok(await k.has('小姑'), '通话对象不对'); ok(!(await k.has('儿子')), '出现了儿子');
});
test('02 免打扰的群仍显示自己的数字', APP, async k => { await k.open('app/Main.html?clean=1'); ok((await k.p.locator('.c-row[data-c=hike]').innerText()).includes('28'), '看不到 28'); });
test('02 标为未读后还在，点开才消失', WEB, async k => {
  await k.open('web/WebChat.html?clean=1'); await k.p.locator(row('lin')).click({ button: 'right' }); await k.p.getByText('标为未读').click(); ok(await k.p.locator(row('lin') + ' .w-dot').count(), '没有未读点'); await k.css(row('lin')); eq(await k.p.locator(row('lin') + ' .w-dot').count(), 0, '点开后');
});

/* ---------- 03 付款 ---------- */
const pay = async (k, out, amt = '200') => { await k.open('web/WebChat.html?c=mom'); await k.tap('演示'); await k.tap(out); await k.tap('收起'); await k.tap('转账', { in: '.w-tools' }); await k.fill('金额（元）', amt); await k.tap('下一步'); ok(await k.has('核对付款') && await k.has('妈妈') && await k.has('200.00'), '核对页缺收款人或金额'); await k.tap('确认，去付款'); };
const pin = async (k, v) => { await k.p.locator('.k-pin input, input.k-pin, [aria-label="支付密码"]').first().fill(v); await k.wait(50); };
test('03 网页转账：核对、密码、结果', WEB, async k => { await pay(k, '直接成功'); await pin(k, '123456'); await k.tap('付款', { wait: 900 }); ok(await k.has('转账已发出'), '没有成功页'); await k.tap('完成'); ok(await k.has('等对方收款'), '聊天里没有这笔'); });
test('03 超时后查到成功，中间不能付第二笔', WEB, async k => {
  await pay(k, '超时，再查成功'); await pin(k, '123456'); await k.tap('付款', { wait: 900 }); ok(await k.has('结果暂未确认'), '没有显示暂未确认'); ok(!(await k.p.getByRole('button', { name: '重新付款' }).count()), '这时不能重新付款');
  await k.tap('稍后再查'); await k.tap('转账', { in: '.w-tools' }); ok(await k.has('先查清楚，再付新的'), '没有拦住第二笔'); await k.tap('查询这笔', { wait: 900 }); ok(await k.has('转账已发出'), '没有查到成功');
});
test('03 查到明确失败才能重新付', WEB, async k => { await pay(k, '超时，再查没付'); await pin(k, '123456'); await k.tap('付款', { wait: 900 }); await k.tap('查询这笔', { wait: 900 }); ok(await k.has('没有付款'), '没有失败页'); await k.tap('重新付款'); ok(await k.p.getByLabel('金额（元）').count(), '没有回到填写'); });
test('03 断网时查不到，不说钱没扣', WEB, async k => { await pay(k, '断网'); await pin(k, '123456'); await k.tap('付款', { wait: 900 }); await k.tap('查询这笔', { wait: 900 }); ok(await k.has('结果暂未确认'), '状态不对'); ok(!/没有扣|没扣/.test(await k.text()), '不该承诺没扣钱'); });
test('03 密码输错、锁定、没设置都有下一步', WEB, async k => {
  await pay(k, '直接成功'); for (const n of [3, 2, 1]) { await pin(k, '000000'); await k.tap('付款'); ok(await k.has('还能再试 ' + n + ' 次'), '次数不对'); } await pin(k, '000000'); await k.tap('付款'); ok(await k.has('支付密码已锁定'), '没有锁定'); await k.tap('忘记密码'); ok(await k.has('找回支付密码'), '没有找回说明');
});
test('03 群聊只能发红包，单聊能转账', WEB, async k => { await k.open('web/WebChat.html?c=family&clean=1'); eq(await k.p.locator('.w-tools [aria-label=转账]').count(), 0, '群里的转账按钮'); eq(await k.p.locator('.w-tools [aria-label=发红包]').count(), 1, '群里的红包按钮'); });
test('03 App 转账：超时后查到成功', APP, async k => {
  await k.open('app/Transfer.html?c=lin&start=wait&out=slowok&clean=1'); ok(await k.has('林晓雨') && await k.has('结果暂未确认'), '缺收款人或状态'); await k.tap('查询这笔', { has: 1, wait: 1000 }).catch(() => k.tap('查询', { has: 1, wait: 1000 })); ok(await k.has('等林晓雨收款'), '没有查到成功');
});

/* ---------- 04 收款资料和后台核验 ---------- */
test('04 驳回后，App 看到原因，看不到内部备注', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await k.css('.adm-q button:has-text("宁远")'); await k.tap('驳回'); await k.fill('补充说明（用户能看到）', '请换成本人的收款码'); await k.p.getByLabel(/内部备注/).fill('内部：疑似代收'); await k.tap('确认驳回');
  await k.open('app/WithdrawDone.html?clean=1'); ok(await k.has('请换成本人的收款码'), '用户看不到原因'); ok(!(await k.has('疑似代收')), '内部备注泄露给用户');
});
test('04 看不到收款码就不能通过', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmWithdraw.html'); await k.css('.adm-q button:has-text("周建")'); await k.tap('审核通过'); ok(await k.has('请先查看并核对收款码'), '没有拦住');
  await k.tap('演示'); await k.tap('没有权限'); await k.tap('收起'); await k.tap('审核通过'); ok(await k.has('没有权限看收款码，不能通过'), '无权时没有拦住');
});
test('04 姓名不一致不能通过', WEB, async k => { await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await k.css('.adm-q button:has-text("安然")'); await k.tap('查看收款码', { wait: 800 }); ok(await k.has('姓名不一致'), '没有提醒'); await k.tap('审核通过'); ok(await k.has('姓名不一致，不能通过'), '没有拦住'); });
test('04 看清并勾选后才能通过', WEB, async k => {
  await k.as('fin'); await k.open('admin/AdmWithdraw.html?clean=1'); await k.css('.adm-q button:has-text("周建")'); await k.tap('查看收款码', { wait: 800 }); await k.tap('审核通过'); ok(await k.has('请先核对姓名和渠道'), '没勾选也能通过');
  for (const l of await k.p.locator('.k-agree').all()) await l.locator('input,[role=checkbox]').first().click(); await k.tap('审核通过'); ok(await k.has('已通过：周建'), '没有通过');
});
test('04 提现可以选银行卡和两种收款码', APP, async k => { await k.open('app/PayoutAccounts.html?clean=1'); for (const t of ['银行', '微信', '支付宝']) ok(await k.has(t), '缺少 ' + t); });

/* ---------- 05 尺寸 ---------- */
test('05 App 360×720 输入栏一直可见', [360, 720], async k => {
  for (const c of ['Chat.html?c=mom', 'Group.html?c=family']) { await k.open('app/' + c + '&clean=1'); ok(await k.inView('.m-foot, footer'), c + ' 输入栏不在屏幕里'); eq((await k.noScroll()).join(), 'true,true', c + ' 整页滚动'); ok(await k.p.locator('.m-list').evaluate(e => e.scrollHeight - e.scrollTop - e.clientHeight < 4), c + ' 没停在最后一条'); }
});
test('05 App 键盘弹出后能看到最后一条', [360, 720], async k => { await k.open('app/Chat.html?c=mom&clean=1'); await k.p.setViewportSize({ width: 360, height: 420 }); await k.wait(200); ok(await k.inView('.m-foot, footer'), '输入栏被挡住'); ok(await k.p.locator('.m-list').evaluate(e => e.scrollHeight - e.scrollTop - e.clientHeight < 4), '最后一条被挡住'); });
test('05 网页 1024×680 不滚动就能发送', [1024, 680], async k => { await k.open('web/WebChat.html?c=mom&clean=1'); ok(await k.inView('.w-send button'), '发送按钮不在屏幕里'); eq((await k.noScroll()).join(), 'true,true', '整页滚动'); });
test('05 网页 820×768 列表和聊天切换，返回位置不变', [820, 768], async k => {
  await k.open('web/WebChat.html?clean=1'); ok(await k.p.locator('.w-side').isVisible(), '没有会话列表'); await k.css(row('lin')); ok(!(await k.p.locator('.w-side').count()), '列表还在'); ok(await k.inView('.w-send button'), '发送按钮不在屏幕里');
  await k.tap('聊天资料', { has: 1 }); ok(await k.has('消息免打扰'), '资料抽屉没打开'); await k.p.keyboard.press('Escape'); await k.wait(80); await k.tap('返回会话列表'); ok(await k.p.locator('.w-side').isVisible(), '返回后没有列表');
});
test('05 电脑放大 125% 和 150% 仍能发送', [1093, 614], async k => { await k.open('web/WebChat.html?c=mom&clean=1'); ok(await k.inView('.w-send button'), '125% 发送按钮不可见'); await k.p.setViewportSize({ width: 911, height: 512 }); await k.wait(150); ok(await k.inView('.w-send button'), '150% 发送按钮不可见'); });
