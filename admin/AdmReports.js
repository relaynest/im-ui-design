// 举报处理：左边选，右边处理。查更多聊天内容会带上被举报的人和举报编号，原因仍要自己写、自己点查询
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); const l = Rp.open(), bad = p.k && Adm.wrong(), r = !bad && l.find(r => String(r.k) === p.k); this.state = { s: '', f: '', k: (r || l[0] || {}).k, msg: bad || (p.k && !r ? '这条举报已经处理过了，下面是最新的一条。' : ''), mk: 'wait' }; }
  /* 四种处理都是点一次就办；封号先选原因 */
  end(c, what, why = '', who = this.seenBy) {
    this.turn(() => {
      const no = !Adm.can('user') ? Adm.deny : Adm.other(who) || (Rp.get(c.k).was.res ? '这条举报刚刚在别处处理过，这次没有改动。' : ''), u = Dir.user(c.u); if (no) return { no };
      if (what === '禁言 7 天') Dir.set(c.u, { mute: ['12-28 10:32', c.s, '还剩 7 天'] }); if (what === '封号' && !u.ban) UI.Do.toBan(u, why);
      Rp.end(c.k, what); Adm.log('处理举报', c.n, '账号 ' + c.u + '，举报 ' + c.no + '，' + what + (why ? '，' + why : ''), who); return { ok: 1 };
    }, r => { this.close(); if (r.no) return this.ask('no', this.no_(r.no)); this.setState({ k: (this.list()[0] || {}).k, mk: 'ok', msg: '已处理：' + c.n + '，' + what }); });
  }
  list() { const S = this.state; return Rp.open().filter(r => (!S.s || r.s === S.s) && (!S.f || r.from === S.f)); }
  view() {
    const S = this.state, L = this.list(), c = L.find(r => r.k === S.k) || L[0], can = Adm.can('user'), here = c && Adm.here({ k: c.k }), F = (k, l, o) => K.select(l, S[k], [['', l]].concat(o), v => this.setState({ [k]: v, msg: '' })), u = c && Dir.user(c.u), m = (t, x) => h('div', {}, h('small', { style: 'color:var(--ink-label)' }, c.n + '　' + t), h('p', { style: 'margin:2px 0 0;font-size:16px' }, x));
    return K.admin({ title: '举报处理', body: [K.toolbar(F('s', '全部类型', ['诈骗', '骚扰', '广告', '色情低俗']), F('f', '全部来源', ['聊天', '群聊', '动态']), h('span.k-grow'), h('span', { style: 'color:var(--ink-label)' }, '等处理 ' + L.length + ' 条')), h('div.adm-split', {}, h('section.adm-q', {}, L.map(r => h('button', { type: 'button', key: r.k, 'aria-current': r === c, onclick: () => this.setState({ k: r.k, msg: '' }) }, K.img(r.i, 40), h('span', {}, r.n, h('small', {}, r.s)), h('span.r', {}, r.a, h('small', { class: r.risk ? 'red' : null }, r.f)))), !L.length && h('p.k-empty', {}, '都处理完了')),
      h('div.adm-d', { key: c ? c.k : 'none' }, S.msg && K.tip(S.msg, S.mk), c && [h('section.k-card', {}, h('div.adm-foot2', {}, h('b', {}, '被举报的内容 ', K.tag(c.s, c.risk ? 'bad' : 'wait')), h('a.k-link', { href: Adm.to('AdmUsers', { id: c.u }, here) }, '看用户')), m(c.t0, c.m0), m(c.t1, c.m1), h('div.adm-foot2', {}, K.note('这里是用户举报时提交的内容。'), can && h('a.k-link', { href: Adm.to('AdmAudit', { who: c.u, rp: c.no }, here) }, '查更多聊天内容'))),
        h('section.k-card', {}, h('b', {}, '处理'), K.kv([['被举报的人', c.n + '（' + c.u + '），' + u.st], c.g && ['在哪个群', h('a', { href: Adm.to('AdmGroups', { id: c.g }, here) }, Dir.group(c.g).n)], ['举报编号', c.no], ['举报人', c.by], ['以前被举报', c.old]]), can ? h('div.adm-acts', {}, K.btn('没有违规', () => this.end(c, '没有违规'), 'plain'), K.btn('警告', () => this.end(c, '警告'), 'plain'), K.btn('禁言 7 天', () => this.end(c, '禁言 7 天'), 'plain'), K.btn('封号', () => { this.setState({ why: c.s, note: '' }); this.open('ban', { c, who: this.seenBy }); }, 'danger')) : K.note('由客服处理。'))]))] });
  }
  layers = { ban({ c, who }) { const S = this.state; return K.sheet(this, { title: '封掉「' + c.n + '」', w: 460, body: [K.note('账号 ' + c.u + '。封号后不能登录，零钱会同时冻结。用户可以申诉。'), K.field({ label: '原因', opts: ['诈骗', '骚扰', '广告', '色情低俗'], value: S.why, on: why => this.setState({ why }) }), K.field({ label: '补充说明', area: 2, ph: '选填', value: S.note, on: note => this.setState({ note }) })], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('确认封号', () => this.end(c, '封号', [S.why, (S.note || '').trim()].filter(Boolean).join('，'), who), 'danger')] }); } };
}
Page.mount(Component);
