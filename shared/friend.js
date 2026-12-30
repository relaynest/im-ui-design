/*
 * 加好友的规则：群里能不能互相加、谁有授权、旧申请还算不算数。App、网页版、后台读同一份，存在 Page.store 的 friend。
 * 真实环境以服务端返回的结果为准，这里只演示界面该怎么跟着变。
 *
 * 规则
 *   1. 群里允许互相加时，谁都能申请。禁止时，只有群主、管理员和有授权的人能通过群申请。
 *   2. 搜账号或手机号找到的人不受群限制，能不能搜到由对方自己的设置决定。
 *   3. 通过群发的申请，对方点同意时再查一遍：申请人还在不在群里、现在能不能加。不能加就失效，要重新申请。
 *   4. 已经是好友的不受影响。
 *
 * 示例品牌：甲是默认，新群允许互相加，没有授权这一项。乙的新群默认禁止，后台可以给人授权。乙的设置不会带到甲。
 */
(function () {
  'use strict';
  const all = () => { Page.store.load(); return Page.store.get('friend', {}); }, put = o => Page.store.set('friend', { ...all(), ...o });
  const REQ = [
    { id: 'r1', from: 'mx', say: '我是孟晓，大学同学' }, { id: 'r2', from: 'jie2', say: '表哥，我换号了' }, { id: 'r3', from: 'daliu', say: '徒步群的大刘，周末一起走', k: 'hike' }];
  const gname = k => '「' + Chats.get(k).n + '」';
  const Friend = window.Friend = {
    BAN: '群主或群管理员开启了群内禁止加好友',
    brand: () => all().brand === 'b',
    setBrand: v => put({ brand: v }),
    /* 新建的群默认禁止互相加：只有乙有，只影响以后新建的群 */
    def: () => Friend.brand() && (all().def ?? true),
    setDef: v => put({ def: v }),
    ban: k => !!(all().groups || {})[k],
    setBan: (k, v) => put({ groups: { ...all().groups, [k]: !!v } }),

    /* 后台授权。u 是人的 key，me 是我自己 */
    granted: u => Friend.brand() && !!(all().grants || {})[u],
    grant: (u, on) => put({ grants: { ...all().grants, [u]: on ? '刚刚' : '' }, logs: [{ u, on, at: '刚刚' }].concat(all().logs || []) }),
    since: u => (all().grants || {})[u],
    logs: () => all().logs || [],

    is: u => !!Chats.who(u),
    /* 现在能不能通过群 k 加好友。返回 '' 能 / out 不在群里 / ban 群里禁止 */
    stop(k, u) {
      const m = Chats.members(k).find(x => x.u === u);
      if (!m || (u === 'me' && Chats.get(k).gone)) return 'out';
      return !Friend.ban(k) || m.role || Friend.granted(u) ? '' : 'ban';
    },
    /* 群里不能互相加时，普通成员看不到非好友的账号和用户号 */
    hides: (k, u) => Friend.ban(k) && Chats.role(k) === 'member' && u !== 'me' && !Friend.is(u),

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
      const no = k && Friend.stop(k, 'me');
      if (no) return no === 'out' ? '你已经不在这个群里了' : Friend.BAN;
      put({ sent: (all().sent || []).concat({ id: 's' + ((all().sent || []).length + 1), from: 'me', to: u, k: k || '', say: say || '', st: 'wait' }) });
      return '';
    },
    /* 点同意。先按这一刻的情况再查一遍，返回处理后的申请 */
    agree(id) {
      const r = Friend.reqs().concat(Friend.sent()).find(x => x.id === id), other = r.from === 'me' ? r.to : r.from;
      if (r.st !== 'wait') return r;
      const why = r.k && !Friend.is(other) ? Friend.stop(r.k, r.from) || (Friend.stop(r.k, r.to) === 'out' ? 'out' : '') : '', o = why ? { st: 'dead', why } : { st: 'ok' };
      put({ done: { ...all().done, [id]: o } }); if (!why) Friend.join([other]);
      return { ...r, ...o };
    },
    join: l => put({ added: [...new Set((all().added || []).concat(l.filter(u => !Friend.is(u) && Chats.person(u) && !Chats.person(u).same)))] }),
    why: r => (r.why === 'out' ? (r.from === 'me' ? '你' : '对方') + '已经不在' + gname(r.k) + '里，这条申请失效了' : gname(r.k) + '现在不能互相加好友，这条申请失效了'),
    via: r => (r.k ? '来自' + gname(r.k) : '来自搜索'),

    /* 批量直接添加：只看授权，不看群主、管理员身份。不用对方同意 */
    plan(k) { const M = Chats.members(k), can = M.filter(m => m.u !== 'me' && !m.role && !Friend.is(m.u)); return { all: M.length, can, no: M.length - can.length }; },
    addAll(k) {
      if (!Friend.granted('me')) return { stop: '授权已经被收回，没有添加任何人' };
      if (Friend.stop(k, 'me') === 'out') return { stop: '你已经不在这个群里，没有添加任何人' };
      const l = Friend.plan(k).can.map(m => m.u); Friend.join(l); return { n: l.length };
    }
  };

  /* ---------- 弹层：成员资料、批量添加。App 和网页版共用 ---------- */
  Friend.layers = {
    person(d) {
      const k = d.k, m = Chats.members(k).find(x => x.u === d.m.u) || d.m, u = m.u, p = Chats.person(u) || {}, hide = Friend.hides(k, u), no = Friend.stop(k, 'me'), wait = Friend.waiting(u), is = Friend.is(u);
      const go = () => this.ask('ap', { title: '加 ' + m.n + ' 为好友', text: '对方同意后，才会成为好友', input: true, opt: true, val: '我是' + gname(k) + '的宁远', ph: '写一句话介绍自己', ok: '发送申请', fn: say => { const e = Friend.apply(u, k, say); e ? this.ask('no', { title: '没有发出申请', text: e, info: true }) : this.say('申请已发出，等对方同意'); this.forceUpdate(); } });
      return K.sheet(this, { title: '成员资料', w: 420, body: [h('div.fr-top', {}, K.img(m.i, 60), h('div', {}, h('strong', {}, m.n), h('span', {}, is ? '已经是好友' : m.role || '群成员'))),
        K.kv([['账号', hide ? '不显示' : p.acc || '没有设置'], ['用户号', hide ? '不显示' : p.id || '没有设置'], ['来自', Chats.get(k).n]]),
        !is && hide && K.note('这个群不能互相加好友，所以不显示账号和用户号。'), !is && no && !hide && K.note(Friend.BAN)],
      foot: is ? K.btn('发消息', this.chatUrl(u)) : wait ? K.btn('等对方同意', () => {}, 'plain', { disabled: true }) : no ? K.btn('不能通过这个群加好友', () => {}, 'plain', { disabled: true }) : K.btn('加为好友', go) });
    },
    bulk(d) {
      const k = d.k, S = this.state.bulk || {}, set = bulk => this.setState({ bulk }), quit = () => { set(null); this.close(); }, n = Friend.plan(k), yes = Friend.granted('me');
      if (S.done != null || S.stop) return K.sheet(this, { title: '批量添加', body: S.stop ? K.state({ kind: 'wait', icon: 'lock', t: '没有添加', s: S.stop }) : K.state({ kind: 'ok', icon: 'check', t: '已添加 ' + S.done + ' 位好友', s: '在通讯录里能找到他们' }), foot: K.btn('知道了', quit) });
      if (!yes) return K.sheet(this, { title: '批量添加', body: K.state({ kind: 'wait', icon: 'lock', t: '没有授权', s: '这项由后台授权，现在不能使用。' }), foot: K.btn('知道了', quit) });
      const go = () => { const r = Friend.addAll(k); set(r.stop ? { stop: r.stop } : { done: r.n }); };
      if (S.ok) return K.sheet(this, { title: '直接加 ' + n.can.length + ' 人为好友？', body: [K.tip('不需要对方同意，确认后马上成为双向好友。', 'wait'), Friend.ban(k) && K.note('这个群禁止互相加好友，这次按后台授权添加。')], foot: [K.btn('返回', () => set({}), 'plain'), K.btn('确认添加', go)] });
      return K.sheet(this, { title: '批量添加群成员为好友', body: [K.kv([['群成员', n.all + ' 人'], ['可以直接添加', n.can.length + ' 人'], ['不会添加', n.no + ' 人']]), n.can.length > 0 && K.cells(n.can.map(m => ({ t: m.n, img: m.i }))), K.note('不会添加的包括你自己、群主和管理员、已经是好友的、停用的账号，以及任何一方拉黑过的。示例只算列出来的成员。')],
        foot: K.btn(n.can.length ? '下一步' : '没有可以添加的人', () => set({ ok: 1 }), 'primary', { disabled: !n.can.length }) });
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
  /* 演示面板：改申请人现在的情况，再点同意看结果 */
  Friend.reqDemo = page => {
    const k = 'hike', u = 'daliu', m = Chats.members(k).find(x => x.u === u), up = () => page.forceUpdate();
    const set = v => { Page.mem.set('kick', Page.mem.get('kick', []).filter(x => x !== k + '大刘').concat(v === 'out' ? k + '大刘' : [])); Chats.setRank(k, '大刘', v === 'adm' ? '管理员' : ''); if (Friend.granted(u) !== (v === 'grant')) Friend.grant(u, v === 'grant'); up(); };
    return [['徒步群互相加好友', [[false, '允许互加'], [true, '禁止互加']], Friend.ban(k), v => { Friend.setBan(k, v); up(); }],
      ['大刘现在', [['', '普通成员'], ['adm', '管理员'], Friend.brand() && ['grant', '有授权'], ['out', '已退群']].filter(Boolean), !m ? 'out' : m.role ? 'adm' : Friend.granted(u) ? 'grant' : '', set],
      Friend.sent().some(r => r.st === 'wait') && ['对方处理我的申请', [['ok', '点同意']], '', () => { Friend.sent().filter(r => r.st === 'wait').forEach(r => Friend.agree(r.id)); up(); }]];
  };

  /* ---------- 后台授权 ---------- */
  const EFFECT = [['单独申请', '群里禁止互相加时也能发，对方同意后才成为好友'], ['批量添加', '选好群，确认后马上成为好友，不需要对方同意']];
  Friend.admin = {
    grant({ u, n }) {
      return K.sheet(this, { title: '授权 ' + n + ' 直接加好友？', w: 480, body: [K.note('授权后，这两件事都能做：'), K.cells(EFFECT.map(([t, s]) => ({ t, s, noArrow: 1 }))), K.note('只在 TA 所在的群里有效。群主、管理员和拉黑过的人不会被批量添加。')], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('授权', () => { Friend.grant(u, true); this.close(); this.say('已授权 ' + n); })] });
    }
  };
  Friend.toggle = (page, u, n) => Friend.granted(u) ? page.ask('rv', { title: '收回 ' + n + ' 的授权？', text: '马上生效。还没同意的群内申请会失效，已经加上的好友不受影响。', ok: '收回', danger: true, fn: () => { Friend.grant(u, false); page.say('已收回'); page.forceUpdate(); } }) : page.open('grant', { u, n });
})();
