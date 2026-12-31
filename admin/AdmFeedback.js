// 反馈和申诉：申诉排前面。相关的封禁记录、冻结申请、充值单都能直接打开，回来还是这一条，写了一半的回复也在
// 只有点了「维持处理」「申诉通过」「回复并结束」才算处理，打开别的页面不会改任何东西
const M = Page.sample.of(Page.mem), rep = () => M.get('fb-rep', {});
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); const l = Fb.open(), bad = p.k && Adm.wrong(), r = !bad && l.find(r => String(r.k) === p.k); this.state = { k: (r || l[0] || {}).k, msg: bad || (p.k && !r ? '这条已经处理过了，下面是最新的一条。' : ''), mk: 'wait', e: '' }; }
  draft(v) { M.set('fb-rep', { ...rep(), [this.state.k]: v }); this.setState({ e: '' }); }
  end(c, res) {
    const say = (rep()[c.k] || '').trim(), who = this.seenBy; if (!say) return this.setState({ e: '请先写回复' });
    this.turn(() => {
      const no = !Adm.can('user') ? Adm.deny : Adm.other(who) || ((Fb.get(c.k).was || {}).res ? '这条刚刚在别处处理过，这次没有改动。' : ''); if (no) return { no };
      if (res === 'ok') { const b = Bans.of(c.u); if (c.ap === 'ban') b ? Bans.drop(b) : Dir.set(c.u, { ban: 0 }); else Dir.set(c.u, { mute: 0 }); }
      Fb.end(c.k, res); Adm.log({ ok: '申诉通过', no: '维持处理', re: '回复反馈' }[res], c.n, '账号 ' + c.u + '，' + c.s, who); return { ok: 1 };
    }, r => { if (r.no) return this.ask('no', this.no_(r.no)); const l = Fb.open(); this.draft(''); this.setState({ k: (l[0] || {}).k, mk: 'ok', msg: '已处理：' + c.n + (res === 'ok' ? '。账号已恢复' + (Dir.user(c.u).frz ? '，零钱还冻结着，要另外申请解冻' : '') : '') }); });
  }
  /* 充值没到账：能看交易的看单子，不能看的只看进度。交给财务只是留一条待办，不改钱 */
  money(c, here) {
    const o = Ord.get(c.o), w = Fb.get(c.k).was, can = Adm.can('trade'), end = ['已补入账', '已退回', '成功'].includes(o.st);
    return h('div.adm-who', {}, h('span', {}, h('b', {}, '充值单：' + (end ? o.st : w.ask ? '财务正在核对' : '还没有到账，要财务核对')), h('small', {}, c.o + (w.ask && !end ? '　已在 ' + w.askAt + ' 交给财务' : ''))),
      can && h('a.k-link', { href: Adm.to('AdmTrade', { id: c.o }, here) }, '看这笔'), !end && !w.ask && K.btn('交财务核对', () => { const who = this.seenBy; this.turn(() => { const no = !Adm.can('user') ? Adm.deny : Adm.other(who); if (no) return { no }; Fb.put(c.k, { ask: 1, askAt: Adm.log('交财务核对充值', c.o, '账号 ' + c.u + '，' + c.s, who) }); return { ok: 1 }; }, r => (r.no ? this.ask('no', this.no_(r.no)) : this.say('已交给财务，处理后这里会更新'))); }, 'tint'));
  }
  view() {
    const S = this.state, can = Adm.can('user'), L = Fb.open(), c = L.find(r => r.k === S.k) || L[0], here = c && Adm.here({ k: c.k }), u = c && Dir.user(c.u), b = c && Bans.of(c.u), fz = c ? Fz.wait(c.u)[0] : null;
    return K.admin({ title: '反馈和申诉', body: [h('span', { style: 'color:var(--ink-label)' }, '先处理申诉，24 小时内要回复。'), h('div.adm-split', {}, h('section.adm-q', {}, L.map(r => h('button', { type: 'button', key: r.k, 'aria-current': r === c, onclick: () => this.setState({ k: r.k, msg: '', e: '' }) }, K.img(r.i, 40), h('span', {}, r.n, h('small', {}, r.s)), h('span.r', {}, r.a, h('small', { class: r.ap ? 'red' : null }, r.ap ? '申诉' : '反馈')))), !L.length && h('p.k-empty', {}, '都处理完了')),
      h('div.adm-d', { key: c ? c.k : 'none' }, S.msg && K.tip(S.msg, S.mk), c && [h('section.k-card', {}, h('div.adm-foot2', {}, h('b', {}, c.s), h('a.k-link', { href: Adm.to('AdmUsers', { id: c.u }, here) }, '看用户')), h('p', { style: 'margin:0;font-size:17px;line-height:27px' }, c.say), K.kv([['用户', c.n + '（' + c.u + '）'], ['账号状态', u.st], c.r && ['相关记录', c.r]]),
        c.o && this.money(c, here), b && h('a.k-link', { href: Adm.to('AdmBans', { id: c.u }, here) }, '看封禁记录'), u.frz && h('a.k-link', { href: Adm.to('AdmFreeze', { u: c.u }, here) }, fz ? '看解冻申请' : '看冻结记录')),
        can ? h('section.k-card.adm-set', {}, K.field({ label: '回复用户', area: 3, value: rep()[c.k] || '', on: v => this.draft(v), ph: '用户会在 App 里收到' }), K.err(S.e), h('div.k-btns.end', {}, c.ap ? [K.btn('维持处理', () => this.end(c, 'no'), 'plain'), K.btn('申诉通过，恢复账号', () => this.end(c, 'ok'))] : K.btn('回复并结束', () => this.end(c, 're')))) : K.note('由客服处理。')]))] });
  }
}
Page.mount(Component);
