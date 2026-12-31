/*
 * 后台共用的面板：用户、群、单据。列表旁边展开的和单独打开的详情页是同一份，按编号取，只画有权限看的。
 *   UI.user(page, 账号, o)   o.full 整页，o.shut 关闭面板的函数，o.here 回来时的网址
 *   UI.group(page, 群号, o)  另有 o.q 成员搜索词，o.setQ 改搜索词，o.m 要突出的成员账号
 *   UI.trade(page, 单号, o)
 *   UI.who(账号)             头像、昵称和账号，表格里用；同名的人靠账号分清
 * 处理动作都再查一次权限和最新状态，点一次确认就办，写进操作日志。
 */
(function () {
  const RS = ['违反使用规则', '多人举报', '诈骗', '发广告', '本人申请', '其他'], NOW = '12-28 10:32', d = Dir;
  const same = u => () => { const n = d.user(u.id); return n && n.st === u.st ? '' : u.n + '的状态刚刚在别处变了，这次没有改动。请重新核对。'; };
  const act = (p, u, k, o) => p.ask(k, { power: 'user', old: same(u), sel: RS, ...o, text: '账号 ' + u.id + '。' + (o.text || ''), log: (v, why) => [o.what, u.n, ['账号 ' + u.id, o.memo, why, v].filter(Boolean).join('，')] });
  const Do = {
    mute: (p, u) => act(p, u, 'mute', { what: '禁言', memo: '7 天', title: '禁言「' + u.n + '」？', text: '7 天内在所有聊天里都不能发消息，可以收消息。', ok: '禁言', toast: '已禁言，已记入操作日志', fn: (v, why) => d.set(u.id, { mute: [NOW, why, '还剩 7 天'] }) }),
    unmute: (p, u) => act(p, u, 'unmute', { what: '恢复发言', title: '恢复「' + u.n + '」发言？', sel: ['误操作，恢复', '本人申诉通过', '其他'], ok: '恢复', toast: '已恢复', fn: () => d.set(u.id, { mute: 0 }) }),
    ban: (p, u) => act(p, u, 'ban', { what: '封号', memo: '永久', title: '封掉「' + u.n + '」的账号？', text: '封号后不能登录，零钱会一起冻结。用户可以申诉。', ok: '封号', danger: true, toast: '已封号，已记入操作日志', fn: (v, why) => Do.toBan(u, why) }),
    toBan(u, why) { Bans.add('u', u.n, u.id, why, '永久', u.i.split('/').pop().replace('.svg', '')); if (!u.frz) Fz.add([{ t: u.n, i: u.i }, { t: '冻结', c: 'red' }, K.yuan(u.bal), '系统自动', '封号时一起冻结', '刚刚', { t: '已同意', c: 'green' }], { u: u.id }); d.set(u.id, { frz: 1 }); },
    off: (p, u) => act(p, u, 'off', { what: '强制下线', title: '让「' + u.n + '」下线？', text: '所有设备都要重新登录。', ok: '强制下线', toast: '已下线' }),
    frz(p, u) { const w = u.frz ? '解冻' : '冻结'; act(p, u, 'frz', { what: '申请' + w + '零钱', sel: null, title: '申请' + w + '「' + u.n + '」的零钱？', text: '财务主管同意以后才生效。', input: true, ph: '写给财务主管看的原因', need: '请写原因', ok: '提交申请', toast: '已提交，等财务主管处理', fn: v => { if (!Fz.ask(u, w, v)) return { no: u.n + '已经有一条申请在等处理，不用再提。' }; } }); },
    gmute: (p, g) => gact(p, g, 'gm', g.st === '全群禁言' ? { what: '解除全群禁言', title: '解除「' + g.n + '」的全群禁言？', sel: ['误操作，恢复', '群主申诉通过', '其他'], ok: '解除全群禁言', toast: '已解除', fn: () => d.setG(g.id, { st: '' }) } : { what: '全群禁言', title: '让「' + g.n + '」全群禁言？', text: '全群 ' + g.cnt + ' 人里，只有群主和管理员能发言。只想管一个人，请在群成员里点「禁言此人」。', ok: '全群禁言', toast: '已全群禁言', fn: () => d.setG(g.id, { st: '全群禁言' }) }),
    gban: (p, g) => gact(p, g, 'gb', g.st === '已封群' ? { what: '解封群', title: '解封「' + g.n + '」？', sel: ['误操作，恢复', '群主申诉通过', '其他'], ok: '解封', toast: '已解封', fn: () => { const x = Bans.of(g.id); x ? Bans.drop(x) : d.setG(g.id, { st: '' }); } } : { what: '封群', title: '封掉「' + g.n + '」？', text: '群里的人都不能再发消息，群会从列表消失。', ok: '封群', danger: true, toast: '已封群', fn: (v, why) => Bans.add('g', g.n, g.id, why, '永久', g.i.split('/').pop().replace('.svg', '')) }),
    /* 只管这一个人在这个群里发言，全群禁言和他在别的群不受影响 */
    one: (p, g, m) => gact(p, g, 'g1', m.mute ? { what: '解除群内禁言', memo: m.n + '（' + m.u + '）', title: '让「' + m.n + '」恢复发言？', text: '只恢复他在这个群里发言。', sel: ['误操作，恢复', '本人申诉通过', '其他'], ok: '恢复发言', toast: '已恢复', fn: () => d.setG(g.id, { mute: { [m.u]: '' } }) } : { what: '群内禁言', memo: m.n + '（' + m.u + '），7 天', title: '在这个群里禁言「' + m.n + '」？', text: '账号 ' + m.u + '，7 天。只影响他一个人在这个群里发言，别人和他的其他聊天不变。', ok: '禁言此人', toast: '已禁言 ' + m.n + '，其他人不受影响', fn: () => d.setG(g.id, { mute: { [m.u]: '还剩 7 天' } }) })
  };
  const gact = (p, g, k, o) => p.ask(k, { power: 'user', sel: RS, old: () => { const n = d.group(g.id); return n && n.st === g.st && JSON.stringify(n.mem) === JSON.stringify(g.mem) ? '' : '这个群刚刚在别处改过，这次没有改动。请重新核对。'; }, ...o, text: '群号 ' + g.id + '。' + (o.text || ''), log: (v, why) => [o.what, g.n, ['群号 ' + g.id, o.memo, why, v].filter(Boolean).join('，')] });

  const top = (i, t, s, tag, shut) => h('div.adm-top', {}, i ? K.img(i, 48) : null, h('span', {}, h('strong', {}, t), h('small', {}, s)), tag, shut && h('button.k-x', { type: 'button', 'aria-label': '关闭详情', onclick: shut }, K.icon('close', 20)));
  const more = (t, to) => h('a.k-link', { href: to }, t), box = (title, right, rows, none) => h('section.k-card', {}, K.title(title, right), rows.length ? h('div.adm-rows', {}, rows.map(r => K.cell(r))) : none && K.note(none));
  const cell = o => ({ key: o.id, t: o.k + (o.st === '成功' ? '' : '　' + o.st), s: o.at + '　' + o.id, v: K.yuan(o.fen) });
  /* 和这个用户有关、现在这个岗位能办的事 */
  const links = (u, here) => {
    const l = [], add = (t, s, f, o) => l.push({ key: t + s, t, s, go: Adm.to(f, o, here) });
    if (Adm.can('user')) {
      Fb.open().filter(r => r.u === u.id).forEach(r => add(r.s + '等处理', r.say, 'AdmFeedback', { k: r.k })); Rp.open().filter(r => r.u === u.id).forEach(r => add('举报 ' + r.no + ' 等处理', r.s + '，' + r.a, 'AdmReports', { k: r.k }));
      Ky.open().filter(r => r.u === u.id).forEach(r => add('实名等审核', r.s + '，' + r.f, 'AdmKyc', { k: r.k })); const b = Bans.of(u.id); if (b) add('封禁记录', b.r[4] + '，' + b.r[5], 'AdmBans', { id: u.id });
    }
    if (Adm.can('topup')) Todo.rows().filter(r => r.u === u.id).forEach(r => add('充值等核对　' + r.a + ' 元', r.s + '，附言 ' + r.code, 'AdmTopup', { o: r.id }));
    if (Adm.can('payout')) Payout.all().filter(r => r.u === u.id && (r.st === 'a' || r.st === 'p')).forEach(r => add('提现' + (Payout.waiting(r.id) ? '结果待查' : Payout.WD[r.st][0]) + '　' + K.yuan(r.fen) + ' 元', r.at, 'AdmWithdraw', { o: r.id }));
    if (Adm.can('user') || Adm.can('adjust')) Fz.wait(u.id).forEach(r => add('申请' + r.c[1].t + '，等财务主管处理', r.c[4], 'AdmFreeze', { u: u.id }));
    return l;
  };
  const UI = window.UI = {
    Do, links, who: (id, x) => { const u = d.user(id); return h('span.k-tc', {}, K.img(u ? u.i : 'bamboo', 34), h('span.adm-n', {}, d.name(id), h('small', {}, x || (u ? id : '资料已注销')))); },
    st: u => K.tag(u.st, u.stc),
    user(p, id, o = {}) {
      const u = d.user(id); if (!u) return K.lost('没有找到这个用户', '账号 ' + id + ' 不存在，或者不属于现在的示例品牌。没有显示别人的资料。', 'AdmUsers.html', '回到用户');
      const can = Adm.can('user'), pay = Adm.can('adjust'), see = Adm.can('trade'), here = o.here || Adm.here({ id }), rel = links(u, here), asked = Fz.wait(id).length > 0, T = see ? Ord.of(id) : [], G = can ? d.groups().filter(g => g.mem.some(m => m.u === id)) : [];
      const acts = [pay && !u.ban && K.btn('人工充值', Adm.to('AdmRecharge', { u: id }, here)), pay && K.btn('资金调整', Adm.to('AdmAdjust', { u: id }, here), 'plain'),
        can && !u.ban && (u.mute ? K.btn('恢复发言', () => Do.unmute(p, u), 'plain') : K.btn('禁言', () => Do.mute(p, u), 'plain')), can && !u.ban && K.btn('封号', () => Do.ban(p, u), 'plain'), can && !asked && K.btn(u.frz ? '申请解冻零钱' : '申请冻结零钱', () => Do.frz(p, u), 'plain'), can && !u.ban && o.full && K.btn('强制下线', () => Do.off(p, u), 'plain')].filter(Boolean);
      const base = h('section.k-card', {}, top(u.i, u.n, u.id, UI.st(u), o.shut), K.kv([see && ['零钱', (u.frz ? '已冻结　' : '') + '¥ ' + K.yuan(u.bal)], !see && ['零钱', u.frz ? '已冻结' : '正常'], can && ['手机号', u.tel], ['实名', u.kyc], u.ban && ['封号', u.ban.join('，')], u.mute && ['禁言', u.mute.join('，')], o.full && ['地区', u.area], o.full && ['注册', u.reg], ['最近登录', u.last], o.full && ['登录设备', u.dev]]), acts.length > 0 && h('div.adm-acts', {}, acts), can && acts.length > 0 && K.note('处理时选好原因，会记入操作日志。解冻零钱要财务主管同意。'));
      const rl = rel.length > 0 && box('相关的事', null, rel), gl = can && box('在哪些群', null, G.map(g => ({ key: g.id, img: g.i, size: 34, t: g.n, s: g.id, go: Adm.to('AdmGroups', { id: g.id, m: id }, here) })), '没有加入示例里的群。'), tr = see && box('最近交易', T.length > 0 && more('全部流水', Adm.to('AdmTrades', { u: id }, here)), T.slice(0, o.full ? 8 : 4).map(t => ({ ...cell(t), go: Adm.to('AdmTrade', { id: t.id }, here) })), '还没有交易。');
      if (!o.full) return [base, rl, tr, gl, h('a.k-link', { href: Adm.to('AdmUser', { id }, here) }, '打开完整详情')];
      const L = Adm.logs().filter(l => l.c[4].includes('账号 ' + id) || l.c[3].includes('（' + id + '）')).map(l => [l.c[0], l.c[2], l.c[4], l.c[1]]), old = [u.was.ban && [u.was.ban[0], '封号', u.was.ban[1], '小何'], u.was.frz && id === 'gaoshou_z' && ['12-27 22:46', '冻结零钱', '短时间内收到多笔同额转账', '系统自动'], u.was.mute && [u.was.mute[0], '禁言', u.was.mute[1], '小何'], id === 'gaoshou_z' && ['12-20 11:05', '警告', '群里发广告', '小何']].filter(Boolean);
      return h('div.adm-two', {}, h('div', {}, base, o.extra), h('div', {}, rl, tr, gl, h('section.k-card', {}, K.title('处理记录'), L.concat(old).length ? K.table([{ t: '时间', w: '22%' }, { t: '处理', w: '20%' }, '说明', { t: '处理人', w: '16%' }], L.concat(old), { label: '处理记录', min: 480 }) : K.note('还没有处理过。'))));
    },
    group(p, id, o = {}) {
      const g = d.group(id); if (!g) return K.lost('没有找到这个群', '群号 ' + id + ' 不存在，或者不属于现在的示例品牌。没有显示别的群。', 'AdmGroups.html', '回到群聊');
      const can = Adm.can('user'), here = o.here || Adm.here({ id }), q = (o.q || '').trim(), M = g.mem.filter(m => !q || (m.n + m.u).toLowerCase().includes(q.toLowerCase())), own = d.user(g.own);
      const base = h('section.k-card', {}, top(g.i, g.n, '群号 ' + g.id, K.tag(g.st, g.stc), o.shut), K.kv([['群主', own ? h('a', { href: Adm.to('AdmUsers', { id: g.own }, here) }, g.owner) : g.owner], ['人数', g.cnt + ' 人'], o.full && ['昨日消息', g.msg.toLocaleString('en-US') + ' 条'], o.full && ['建群', g.reg]]),
        can && h('div.adm-acts', {}, g.st !== '已封群' && K.btn(g.st === '全群禁言' ? '解除全群禁言' : '全群禁言', () => Do.gmute(p, g), 'plain'), (o.full || g.st === '已封群') && K.btn(g.st === '已封群' ? '解封群' : '封群', () => Do.gban(p, g), 'plain'), o.full && g.st !== '已封群' && K.btn('通知群主', () => gact(p, g, 'gn', { what: '通知群主', sel: null, title: '给群主「' + g.owner + '」发通知', input: true, ph: '写通知内容', need: '请写通知内容', ok: '发送', toast: '已发送' }), 'plain'), o.full && g.st !== '已封群' && K.btn('转让群主', () => { p.setState({ own: '', oe: '' }); p.open('own', { id }); }, 'plain'), K.btn('查聊天记录', Adm.to('AdmAudit', { who: g.id }, here), 'plain')), can && o.full && K.note('全群禁言管所有人。只管一个人，在群成员里找到他，点「禁言此人」。'));
      const mem = h('section.k-card', {}, K.title('群成员'), K.search(o.q || '', o.setQ, '在这个群里找成员：昵称或账号'), h('div.adm-rows', {}, M.map(m => h('div.k-cell.two', { key: m.u, class: m.u === o.m ? 'adm-hit' : null }, K.img(m.i, 38), h('span.k-cell-main', {}, h('span.k-cell-t', {}, m.n, m.role && K.tag(m.role, 'info'), m.mute && K.tag('在本群被禁言', 'wait')), h('span.k-cell-s', {}, m.u + '　最近发言 ' + m.last)), can && g.st !== '已封群' && m.role !== '群主' && h('button.k-link', { type: 'button', onclick: () => Do.one(p, g, m), 'aria-label': (m.mute ? '解除禁言：' : '禁言此人：') + m.n }, m.mute ? '解除禁言' : '禁言此人')))), !M.length && K.note('示例成员里没有找到「' + q + '」。'), K.note('示例里只放了 ' + g.mem.length + ' 名成员，全群共 ' + g.cnt + ' 人。'));
      const fr = window.Friend && Friend.brand() && Adm.sup && h('section.k-card', {}, K.title('群内加好友权限'), K.kv([['这个群的设置', Friend.ban(g.k) ? '禁止互相加好友' : '允许互相加好友'], ['给个人的授权', g.mem.filter(m => Friend.granted(UI.fk[m.u])).map(m => m.n).join('、') || '没有人']]), K.note('群的设置由群主和管理员在群里改。给个人的授权只由系统管理员给，两样互不代替。'), K.btn('给个人授权', Adm.to('AdmFriend', {}, here), 'plain'));
      return o.full ? h('div.adm-two', {}, h('div', {}, base, fr), h('div', {}, mem)) : [base, mem, fr, h('a.k-link', { href: Adm.to('AdmGroup', { id }, here) }, '打开完整详情（封群、转让、通知群主）')];
    },
    /* 用户账号对应的联系人 key，只给加好友授权用 */
    fk: { ningyuan_88: 'me', gaoshou_z: 'gao', liu_dashan: 'daliu', meng_hike: 'meng' },
    trade(p, id, o = {}) {
      const t = Ord.get(id); if (!t) return K.lost('没有找到这张单', '单号 ' + (id || '没有填') + ' 不存在，或者不属于现在的示例品牌。没有显示别的单子。', 'AdmTrades.html', '回到交易流水');
      const here = o.here || Adm.here({ id }), u = d.user(t.u), to = d.user(t.to), lk = x => h('a', { href: Adm.to('AdmUsers', { id: x.id }, here) }, x.n + '（' + x.id + '）');
      return h('section.k-card', {}, top('', t.k + ' ' + K.yuan(t.fen) + ' 元', t.id, K.tag(t.st, { green: 'ok', red: 'bad', gray: 'none', amber: 'wait' }[t.c]), o.shut), K.kv([['付款方', u ? lk(u) : t.u ? t.u : '公司账户'], ['收款方', to ? lk(to) : t.to], ['时间', '2026-' + t.at], ...t.x.filter(Boolean)]),
        t.id === 'CZ20261226141503318' && t.st === '异常' && [K.tip('银行收到了这笔钱，但用户没写附言，系统对不上人。', 'bad'), Adm.can('topup') && !o.full && K.btn('处理这笔', Adm.to('AdmTrade', { id }, here))], t.go && Adm.can('topup') && K.btn({ 充值: '去核对', 提现: { 待审核: '去审核', 待打款: '去打款', 结果待查: '去查结果' }[t.st] || '看处理结果' }[t.k], Adm.to(t.go.split('.')[0], { o: t.id }, here), ['待审核', '待打款', '结果待查', '待确认'].includes(t.st) ? 'primary' : 'plain'));
    },
    /* 转让群主：只能选这个群的成员 */
    own(p, { id }) {
      const g = d.group(id), S = p.state, L = g.mem.filter(m => m.u !== g.own && d.user(m.u)), to = L.find(m => m.u === S.own), go = () => { if (!to) return p.setState({ oe: '请选新的群主' }); const was = JSON.stringify(g), who = p.seenBy; p.turn(() => { const no = !Adm.can('user') ? Adm.deny : Adm.other(who) || (JSON.stringify(d.group(id)) !== was ? '这个群刚刚在别处改过，这次没有改动。请重新核对。' : ''); if (no) return { no }; d.setG(id, { own: to.u }); Adm.log('转让群主', g.n, '群号 ' + id + '，由 ' + g.owner + ' 转给 ' + to.n + '（' + to.u + '）', who); return { ok: 1 }; }, r => { p.close(); r.no ? p.ask('no', p.no_(r.no)) : p.say('已转让，并通知双方'); }); };
      return K.sheet(p, { title: '把「' + g.n + '」转给谁', w: 460, body: [h('div.adm-pick', { role: 'radiogroup', 'aria-label': '新的群主' }, L.map(m => h('button', { type: 'button', role: 'radio', 'aria-checked': S.own === m.u, onclick: () => p.setState({ own: m.u, oe: '' }) }, K.img(m.i, 34), h('span', {}, h('b', {}, m.n), h('small', {}, m.u))))), K.err(S.oe)], foot: [K.btn('取消', () => p.close(), 'plain'), K.btn('确认转让', go)] });
    }
  };
})();
