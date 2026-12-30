/*
 * 加好友的规则：群里能不能互相加、谁有授权、旧申请还算不算数。App、网页版、后台读同一份，存在 Page.store 的 friend。
 * 真实环境以服务端返回的结果为准，这里只演示界面该怎么跟着变。
 *
 * 通过群申请，发送前和对方点同意时都按这个顺序查一遍（Friend.check），两个人都要看：
 *   1. 两个人都还在群里。
 *   2. 申请人是群主或管理员：可以。
 *   3. 群里隐藏了成员：普通成员之间不能加。
 *   4. 群里允许互相加：可以。
 *   5. 禁止互加时，加普通成员看申请人有没有直接加好友授权；加群主或管理员看对方有没有接收权限，两项互不代替。
 * 搜账号或手机号找到的人不受群限制，能不能搜到由对方自己的设置决定。已经是好友的不受影响。
 * 能不能申请（check）和资料里显示什么（fields）是两件事：资料只显示返回了的字段，空的就空着，不从别处补。
 *
 * 示例品牌：甲是默认，新群允许互相加，没有授权和接收权限。乙按部署能力启用这些，新群默认禁止。甲、乙的数据分开存，切回来接着上次的进度。
 */
(function () {
  'use strict';
  const D = Page.sample.of(Page.store), T = Page.sample.of(Page.mem);
  const all = () => D.get('friend', {}), put = o => D.set('friend', { ...all(), ...o });
  const REQ = [
    { id: 'r1', from: 'mx', say: '我是孟晓，大学同学' }, { id: 'r2', from: 'jie2', say: '表哥，我换号了' }, { id: 'r3', from: 'daliu', say: '徒步群的大刘，周末一起走', k: 'hike' }];
  const gname = k => '「' + Chats.get(k).n + '」';
  const man = (k, u) => (u === 'me' && Chats.get(k).gone ? null : Chats.members(k).find(x => x.u === u)); // 还在不在群里
  const NO = { me: '你已经不在这个群里了', to: '对方已经不在这个群里了', both: '你和对方都不在这个群里了', out: '群成员状态已变化，请重新打开群成员', hide: '这个群隐藏了成员，普通成员之间不能加好友', ban: '群主或群管理员开启了群内禁止加好友', recv: '对方现在不接收这个群的好友申请' };
  const Friend = window.Friend = {
    BAN: NO.ban, NO,
    brand: () => Page.sample.id() === 'b',
    setBrand: v => Page.sample.set(v),
    /* 新建的群默认禁止互相加：只有乙有，只影响以后新建的群 */
    def: () => Friend.brand() && (all().def ?? true),
    setDef: v => put({ def: v }),
    ban: k => !!(all().groups || {})[k],
    setBan: (k, v) => put({ groups: { ...all().groups, [k]: !!v } }),

    /* 直接加好友授权，后台给。u 是人的 key，me 是我自己；by 是操作人，记下当时的身份 */
    granted: u => Friend.brand() && !!(all().grants || {})[u],
    grant: (u, on, by = '演示面板') => put({ grants: { ...all().grants, [u]: on ? '刚刚' : '' }, logs: [{ u, on, by, at: '刚刚' }].concat(all().logs || []) }),
    logs: () => all().logs || [],
    /* 群好友申请接收权限：群主、管理员能不能收到普通成员的申请 */
    recv: u => Friend.brand() && !!(all().recv || {})[u],
    setRecv: (u, on) => put({ recv: { ...all().recv, [u]: !!on } }),

    is: u => !!Chats.who(u),
    /* from 现在能不能通过群 k 加 to。返回 '' 能；from、to、both 谁不在群里；hide 隐藏了成员；ban 申请人没有授权；recv 对方不接收 */
    check(k, from, to) {
      const a = man(k, from), b = man(k, to);
      if (!a || !b) return a ? 'to' : b ? 'from' : 'both';
      if (a.role) return '';
      if (Chats.get(k).hideM && !b.role) return 'hide';
      if (!Friend.ban(k)) return '';
      return b.role ? (Friend.recv(to) ? '' : 'recv') : Friend.granted(from) ? '' : 'ban';
    },
    /* 资料接口返回的账号和用户号。不是好友时，普通成员在禁止互加或看不到的情况下拿到的是空的。演示面板可以改返回结果 */
    fields(k, u) {
      const p = Chats.person(u) || {}, m = man(k, u), back = T.get('back', ''), open = Friend.is(u) || Chats.role(k) !== 'member' || !(Friend.ban(k) || (Chats.get(k).hideM && m && !m.role));
      const has = f => (Friend.is(u) || !back ? open : back === 'all' || back === f);
      return { acc: (has('acc') && p.acc) || '', id: (has('id') && p.id) || '' };
    },

    /* 按完整的账号或手机号找人。搜不到和对方关了搜索，说法一样 */
    find: q => { q = q.trim(); return q ? Chats.P.concat(Chats.people()).find(p => (p.acc === q || p.tel === q) && !p.noFind) : null; },

    /* 申请：{ id, from 申请人, to 对方, k 来自哪个群（没有就是搜索）, say, st: wait 等同意 / ok 已同意 / dead 已失效, why } */
    reqs: () => REQ.map(r => ({ to: 'me', st: 'wait', ...r, ...(all().done || {})[r.id] })),
    sent: () => (all().sent || []).map(r => ({ ...r, ...(all().done || {})[r.id] })).reverse(),
    left: () => Friend.reqs().filter(r => r.st === 'wait').length,
    waiting: u => Friend.sent().find(r => r.to === u && r.st === 'wait'),
    /* 我发申请。返回空表示已发出，否则是没发出去的原因 */
    apply(u, k, say) {
      if (Friend.is(u)) return '你们已经是好友了';
      if (Friend.waiting(u)) return '已经申请过了，等对方同意';
      const no = k && Friend.check(k, 'me', u);
      if (no) return NO[no === 'from' ? 'me' : no];
      put({ sent: (all().sent || []).concat({ id: 's' + ((all().sent || []).length + 1), from: 'me', to: u, k: k || '', say: say || '', st: 'wait' }) });
      return '';
    },
    /* 点同意。先按这一刻的情况把两个人都再查一遍，返回处理后的申请 */
    agree(id) {
      const r = Friend.reqs().concat(Friend.sent()).find(x => x.id === id), other = r.from === 'me' ? r.to : r.from;
      if (r.st !== 'wait') return r;
      let why = r.k && !Friend.is(other) ? Friend.check(r.k, r.from, r.to) : '';
      if (/^(from|to|both)$/.test(why) && T.get('vague')) why = 'out'; // 服务端没说是谁离开的
      const o = why ? { st: 'dead', why } : { st: 'ok' };
      put({ done: { ...all().done, [id]: o } }); if (!why) Friend.join([other]);
      return { ...r, ...o };
    },
    join: l => put({ added: [...new Set((all().added || []).concat(l.filter(u => !Friend.is(u) && Chats.person(u) && !Chats.person(u).same)))] }),
    /* 失效原因。谁离开了群要说准，说不准就不说是谁 */
    why(r) {
      const g = gname(r.k), mine = r.from === 'me', who = r.why === 'from' ? mine : !mine, end = '，这条申请失效了';
      return { from: (who ? '你' : '对方') + '已经不在' + g + '里' + end, to: (who ? '你' : '对方') + '已经不在' + g + '里' + end, both: '你和对方都已经不在' + g + '里' + end,
        hide: g + '隐藏了成员，普通成员之间不能加好友' + end, ban: g + '现在不能互相加好友' + end, recv: (mine ? '对方' : '你') + '现在没有接收' + g + '好友申请的权限' + end }[r.why] || '群成员状态已变化，申请已失效';
    },
    via: r => (r.k ? '来自' + gname(r.k) : '来自搜索'),

    /* 批量直接添加：只看授权，不看群主、管理员身份。不用对方同意 */
    plan(k) { const M = Chats.members(k), can = M.filter(m => m.u !== 'me' && !m.role && !Friend.is(m.u)); return { all: M.length, can, no: M.length - can.length }; },
    /* 服务端给的上限。数字是示例，演示面板可以切到超限的情况 */
    cap(n) { const x = T.get('bulk', ''); return { one: x === 'one' ? Math.max(1, n - 1) : 100, hour: 2, full: x === 'hour', day: 300, left: x === 'day' ? Math.max(0, n - 1) : 300 }; },
    over(n) {
      const c = Friend.cap(n), end = '没有添加任何人。';
      return n > c.one ? '单次最多添加 ' + c.one + ' 人，这次有 ' + n + ' 人。' + end : c.full ? '每小时最多提交 ' + c.hour + ' 次，请过一会儿再试。' + end : n > c.left ? '每天最多新增 ' + c.day + ' 人，今天还能加 ' + c.left + ' 人，这次有 ' + n + ' 人。' + end : '';
    },
    /* seen 是预览时看到的名单：确认时名单变了就停下，让人重新看一遍 */
    addAll(k, seen) {
      if (!Friend.granted('me')) return { stop: '授权已经被收回，没有添加任何人' };
      if (!man(k, 'me')) return { stop: '你已经不在这个群里，没有添加任何人' };
      if (Friend.job()) return { run: true };
      const l = Friend.plan(k).can.map(m => m.u);
      if (seen && seen.join() !== l.join()) return { stop: '群成员或好友关系刚刚变了，请重新查看。没有添加任何人' };
      const no = Friend.over(l.length); if (no) return { stop: no };
      if (T.get('bulk') === 'run') { put({ job: { k, l } }); return { run: true }; }
      Friend.join(l); return { n: l.length };
    },
    /* 已提交、还在处理的那一批。关掉再打开还是它，不会提交第二次 */
    job: () => all().job,
    settle() { const j = all().job; if (!j) return 0; Friend.join(j.l); put({ job: undefined }); return j.l.length; }
  };

  /* ---------- 弹层：成员资料、批量添加。App 和网页版共用 ---------- */
  Friend.layers = {
    person(d) {
      const k = d.k, m = Chats.members(k).find(x => x.u === d.m.u) || d.m, u = m.u, f = Friend.fields(k, u), no = Friend.check(k, 'me', u), wait = Friend.waiting(u), is = Friend.is(u);
      const go = () => this.ask('ap', { title: '加 ' + m.n + ' 为好友', text: '对方同意后，才会成为好友', input: true, opt: true, val: '我是' + gname(k) + '的宁远', ph: '写一句话介绍自己', ok: '发送申请', fn: say => { const e = Friend.apply(u, k, say); e ? this.ask('no', { title: '没有发出申请', text: e, info: true }) : this.say('申请已发出，等对方同意'); this.forceUpdate(); } });
      return K.sheet(this, { title: '成员资料', w: 420, body: [h('div.fr-top', {}, K.img(m.i, 60), h('div', {}, h('strong', {}, m.n), h('span', {}, is ? '已经是好友' : m.role || '群成员'))),
        K.kv([['账号', f.acc || (is ? '没有设置' : '不显示')], ['用户号', f.id || (is ? '没有设置' : '不显示')], ['来自', Chats.get(k).n]]),
        !is && no && !wait && K.note(NO[no === 'from' ? 'me' : no] + '。')],
      foot: is ? K.btn('发消息', this.chatUrl(u)) : wait ? K.btn('等对方同意', () => {}, 'plain', { disabled: true }) : no ? K.btn('不能通过这个群加好友', () => {}, 'plain', { disabled: true }) : K.btn('加为好友', go) });
    },
    bulk(d) {
      const k = d.k, S = this.state.bulk || {}, set = bulk => this.setState({ bulk }), quit = () => { set(null); this.close(); }, n = Friend.plan(k), c = n.can.length, cap = Friend.cap(c), box = (body, foot) => K.sheet(this, { title: '批量添加', body, foot });
      if (S.done != null || S.stop) return box(S.stop ? K.state({ kind: 'wait', icon: 'lock', t: '没有添加', s: S.stop }) : K.state({ kind: 'ok', icon: 'check', t: '已添加 ' + S.done + ' 位好友', s: '在通讯录里能找到他们' }), K.btn('知道了', quit));
      const job = Friend.job(); // 处理中优先显示：已经提交的不受后来的变化影响，也不能再提交一次
      if (job) return box(K.state({ kind: 'wait', icon: 'clock', t: '正在处理', s: '「' + Chats.get(job.k).n + '」的 ' + job.l.length + ' 人已提交，结果还没回来。可以先关掉，不用重新提交。' }), [K.btn('先关掉', quit, 'plain'), K.btn('查看结果', () => set({ done: Friend.settle() }))]);
      if (!Friend.granted('me')) return box(K.state({ kind: 'wait', icon: 'lock', t: '没有授权', s: '这项由后台授权，现在不能使用。' }), K.btn('知道了', quit));
      const go = () => { const r = Friend.addAll(k, S.ok); set(r.stop ? { stop: r.stop } : r.run ? {} : { done: r.n }); };
      if (S.ok) return K.sheet(this, { title: '直接加 ' + S.ok.length + ' 人为好友？', body: [K.tip('不需要对方同意，确认后马上成为双向好友。', 'wait'), Friend.ban(k) && K.note('这个群禁止互相加好友，这次按后台授权添加。')], foot: [K.btn('返回', () => set({}), 'plain'), K.btn('确认添加', go)] });
      return K.sheet(this, { title: '批量添加群成员为好友', body: [K.kv([['群成员', n.all + ' 人'], ['可以直接添加', c + ' 人'], ['不会添加', n.no + ' 人']]), c > cap.one && K.tip('单次最多添加 ' + cap.one + ' 人，现在有 ' + c + ' 人，这次不能添加。', 'wait'), c > 0 && !Chats.hidden(k) && K.cells(n.can.map(m => ({ t: m.n, img: m.i }))), K.note('单次最多 ' + cap.one + ' 人，每小时最多 ' + cap.hour + ' 次，每天最多新增 ' + cap.day + ' 人。提交后以服务端结果为准。'), K.note('不会添加的包括你自己、群主和管理员、已经是好友的、停用的账号，以及任何一方拉黑过的。示例只算列出来的成员。')],
        foot: K.btn(c ? '下一步' : '没有可以添加的人', () => set({ ok: n.can.map(m => m.u) }), 'primary', { disabled: !c || c > cap.one }) });
    }
  };
  /* 群设置里的入口，没有授权就不出现 */
  Friend.entry = (page, k) => Friend.granted('me') && { t: '批量添加群成员为好友', s: '后台授权，不需要对方同意', go: () => { page.setState({ bulk: {} }); page.open('bulk', { k }); } };

  /* 一条申请的右边：同意按钮，或处理结果 */
  Friend.row = (page, r) => {
    const p = Chats.person(r.from === 'me' ? r.to : r.from), mine = r.from === 'me';
    return { key: r.id, t: p.n, img: p.i, s: r.st === 'dead' ? Friend.why(r) : mine ? Friend.via(r) : [r.say, r.k && h('small.fr-via', {}, Friend.via(r))],
      right: r.st === 'dead' ? K.tag('已失效', 'none') : r.st === 'ok' ? K.tag('已添加', 'none') : mine ? K.tag('等对方同意', 'wait') : K.btn('同意', () => { const x = Friend.agree(r.id); page.say(x.st === 'ok' ? '已添加 ' + p.n : '没有添加，申请已失效'); page.forceUpdate(); }) };
  };
  Friend.reqList = page => { const out = Friend.sent(), L = Friend.reqs(); return [K.cells(L.map(r => Friend.row(page, r)), page.centerDialog ? '' : '等你同意'), out.length > 0 && K.cells(out.map(r => Friend.row(page, r)), '我发出的')]; };
  /* 演示面板。群里的开关和权限，群成员、群设置、聊天页用 */
  const RECV = [[false, '不具备接收权限'], [true, '具备接收权限']], HIDE = [[false, '成员都能看到'], [true, '隐藏普通成员']], BANS = [[false, '允许互加'], [true, '禁止互加']];
  Friend.groupDemo = (page, k) => {
    const up = f => v => { f(v); page.forceUpdate(); }, adm = Chats.members(k).filter(m => m.role && m.u !== 'me');
    return [['互相加好友', BANS, Friend.ban(k), up(v => Friend.setBan(k, v))],
      Friend.brand() && ['我的加好友授权', [[false, '没有授权'], [true, '已授权']], Friend.granted('me'), up(v => Friend.grant('me', v))],
      Friend.brand() && ['群主和管理员接收申请', RECV, adm.length > 0 && adm.every(m => Friend.recv(m.u)), up(v => adm.forEach(m => Friend.setRecv(m.u, v)))],
      ['成员可见性', HIDE, !!Chats.get(k).hideM, up(v => Chats.set(k, { hideM: v ? 1 : 0 }))],
      ['非好友资料返回', [['', '按群规则'], ['none', '都为空'], ['id', '只有用户号'], ['all', '都有']], T.get('back', ''), up(v => T.set('back', v))],
      Friend.brand() && ['批量添加结果', [['', '正常完成'], ['one', '单次超限'], ['hour', '小时限频'], ['day', '当日额度不足'], ['run', '一直处理中']], T.get('bulk', ''), up(v => T.set('bulk', v))]];
  };
  /* 新的朋友：改两个人现在的情况，再点同意看结果 */
  Friend.reqDemo = page => {
    const k = 'hike', u = 'daliu', m = Chats.members(k).find(x => x.u === u), up = () => page.forceUpdate(), out = !!Chats.get(k).gone, b = Friend.brand();
    const set = v => { Chats[v === 'out' ? 'kick' : 'back'](k, '大刘'); Chats.setRank(k, '大刘', v === 'adm' ? '管理员' : ''); if (Friend.granted(u) !== (v === 'grant')) Friend.grant(u, v === 'grant'); up(); };
    return [['徒步群互相加好友', BANS, Friend.ban(k), v => { Friend.setBan(k, v); up(); }],
      ['大刘现在', [['', '普通成员'], ['adm', '管理员'], b && ['grant', '有授权'], ['out', '已退群']].filter(Boolean), !m ? 'out' : m.role ? 'adm' : Friend.granted(u) ? 'grant' : '', set],
      b && ['大刘接收申请', RECV, Friend.recv(u), v => { Friend.setRecv(u, v); up(); }],
      ['我现在', [['member', '我是普通成员'], ['admin', '我是管理员'], ['out', '我已退群']], out ? 'out' : Chats.role(k) === 'member' ? 'member' : 'admin', v => { Chats.set(k, { gone: v === 'out' ? 1 : 0 }); if (v !== 'out') Chats.setRole(k, v); up(); }],
      b && ['我接收申请', [[false, '我不接收'], [true, '我可以接收']], Friend.recv('me'), v => { Friend.setRecv('me', v); up(); }],
      ['成员可见性', HIDE, !!Chats.get(k).hideM, v => { Chats.set(k, { hideM: v ? 1 : 0 }); up(); }],
      ['有人离群时，服务端', [['', '说明是谁'], ['1', '没说明是谁']], T.get('vague', ''), v => { T.set('vague', v); up(); }],
      Friend.sent().some(r => r.st === 'wait') && ['对方处理我的申请', [['ok', '点同意']], '', () => { Friend.sent().filter(r => r.st === 'wait').forEach(r => Friend.agree(r.id)); up(); }]];
  };

  /* ---------- 后台授权：只有系统管理员（超级管理员）能看、能改。提交时再读一次当时的身份 ---------- */
  const EFFECT = [['单独申请', '群里禁止互相加时也能发，对方同意后才成为好友'], ['批量添加', '选好群，确认后马上成为好友，不需要对方同意']];
  Friend.admin = {
    grant({ u, n }) {
      if (!Adm.sup) return K.sheet(this, { title: '没有生效', w: 480, body: K.state({ kind: 'wait', icon: 'lock', t: '你现在不能授权', s: '身份已经变成' + Adm.name + '，没有改动任何授权。' }), foot: K.btn('知道了', () => this.close()) });
      return K.sheet(this, { title: '授权 ' + n + ' 直接加好友？', w: 480, body: [K.note('授权后，这两件事都能做：'), K.cells(EFFECT.map(([t, s]) => ({ t, s, noArrow: 1 }))), K.note('只在 TA 所在的群里有效。群主、管理员和拉黑过的人不会被批量添加。')], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('授权', () => Friend.save(this, () => { Friend.grant(u, true, Adm.name); this.close(); this.say('已授权 ' + n); }))] });
    }
  };
  Friend.save = (page, fn) => { if (Adm.sup) { fn(); return page.forceUpdate(); } page.closeAll(); page.ask('no', { title: '没有保存', text: '身份已经变成' + Adm.name + '，不能做这项操作，没有改动任何授权。', info: true }); };
  Friend.toggle = (page, u, n) => Friend.granted(u) ? page.ask('rv', { title: '收回 ' + n + ' 的授权？', text: '马上生效。还没同意的群内申请会失效，已经加上的好友不受影响。', ok: '收回', danger: true, fn: () => Friend.save(page, () => { Friend.grant(u, false, Adm.name); page.say('已收回'); }) }) : page.open('grant', { u, n });
})();
