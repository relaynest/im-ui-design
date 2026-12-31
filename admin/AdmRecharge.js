// 人工充值：从用户详情点进来自动带上这个人（?u=账号），或者在这里搜。填金额和依据，确认一次就入账
// 每次打开确认框有一个编号，同一次只会入账一次；结果没回来先记成待查，按原来那次查，不会再开一笔。规则在 ../shared/adm-data.js 的 Rech
const NET = [['ok', '正常'], ['late', '已经充上，结果没传回来'], ['lost', '没有充上，结果没传回来']], BLANK = { amt: '', ref: '', e: '' };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.ls = Adm.keep('recharge'); const no = p.u && Adm.wrong(), u = p.u && !no && Dir.user(p.u); this.state = { q: '', why: '银行转账', net: 'ok', ...BLANK, ...this.ls.init, u: u ? u.id : p.u ? '' : this.ls.init.u || '', done: null, msg: no || (p.u && !u ? '没有找到账号 ' + p.u + '，请重新搜。' : '') }; if (u && this.ls.init.u && this.ls.init.u !== u.id) Object.assign(this.state, BLANK); }
  demo() { return [['点确认之后', NET, this.state.net, net => this.setState({ net })]]; }
  set(o) { this.setState(o, () => { const { u, amt, why, ref } = this.state; this.ls.save({ u, amt, why, ref }); }); }
  /* 换人：上一个人填的金额和依据一起清掉 */
  pick(u) { this.set({ u, q: '', done: null, msg: '', om: '', nw: 0, ...BLANK }); }
  /* 可能是哪几张：填的金额对得上的，一张都对不上就是全部等核对的 */
  match(u) { const w = Rech.same(u, K.fen(this.state.amt)); return w.length ? w : Rech.todo(u); }
  /* 去原单：点的时候再核对一次品牌、用户、单号、金额和是不是还在等核对。变了就不打开，请人重新看。
   * chosen：人在列表里点名选了这张。没有选过、只是当时只有这一张的，还要现在也只有这一张，多出来就改成列表让人选 */
  orig(r, brand, chosen) {
    const u = this.state.u, here = Page.sample.id() === brand && Rech.same(u, r.fen).some(x => x.id === r.id), L = here && !chosen ? this.match(u) : [];
    if (here && (chosen || (L.length === 1 && L[0].id === r.id))) return '';
    /* 链接换成了列表：键盘焦点跟到第一张上，只是停在那里，不替人选 */
    this.setState(here ? { nw: 1, om: '', e: '' } : { nw: 0, om: '单号 ' + r.id + ' 刚刚有变动，已经不在待核对里，没有打开。请重新核对。', e: '' }, () => { const f = here && document.querySelector('[aria-label="等核对的充值申请"] button'); if (f) f.focus(); }); return 1;
  }
  /* 这个人有等核对的申请：和填的金额一样的只有一张就直达；分不出是哪张就列出来，由人来选 */
  old(u, t, here) {
    const w = Rech.same(u.id, K.fen(this.state.amt)), L = this.match(u.id), b = Page.sample.id(), to = r => Adm.to('AdmTopup', { o: r.id }, here), one = L.length === 1 && L[0];
    return [K.tip((this.state.nw ? '刚刚又来了新的申请，没有直接打开。' : '') + (one ? u.n + '有 ' + t.length + ' 笔充值申请在等核对（' + t.map(r => r.a + ' 元').join('、') + '）。是这笔钱就去原单核对，不要在这里另外充。' : u.n + '有 ' + L.length + ' 笔' + (w.length ? '同样金额的' : '') + '充值申请在等核对。是这笔钱就选对应的那笔去核对，不要在这里另外充。'), 'wait', one && h('a.k-link', { href: to(one), onclick: e => { if (this.orig(one, b)) e.preventDefault(); } }, '去原单核对')),
      !one && h('div.adm-rows', { role: 'group', 'aria-label': '等核对的充值申请' }, L.map(r => K.cell({ key: r.id, t: r.a + ' 元', s: r.s + '　附言 ' + r.code + '　单号 ' + r.id, go: () => { if (!this.orig(r, b, 1)) location.href = to(r); } })))];
  }
  no(t) { this.ask('no', this.no_(t)); }
  go() {
    const S = this.state; if (!Adm.can('adjust')) return this.no(Adm.deny);
    const fen = K.fen(S.amt), x = { rid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), u: S.u, fen, why: S.why, ref: S.ref.trim(), brand: Page.sample.id() }, u = Dir.user(S.u);
    const e = !S.amt.trim() ? '请填写金额' : !fen ? K.moneyErr(S.amt) : !x.ref ? (S.why === '银行转账' ? '请填写银行流水号' : '请写依据，例如活动名称') : Rech.check(x); if (e) return this.setState({ e });
    this.open('sure', { x, who: this.seenBy || Adm.id(), n: u.n });
  }
  run(x, who) { this.turn(() => Rech.run(x, who, this.state.net), r => { this.close(); if (r.no) return this.no(r.no); this.set(r.lost ? { net: 'ok', done: null } : { done: r.ok, ...BLANK }); }); }
  look() { const who = this.seenBy; this.turn(() => Rech.look(who), r => { if (r.no) return this.no(r.no); this.set(r.ok ? { done: r.ok, u: r.ok.u, msg: '', ...BLANK } : r.none ? { u: r.none.u, amt: String(r.none.fen / 100), why: r.none.why, ref: r.none.ref, done: null, msg: '查过了：上次没有充上，零钱没有变。核对后可以重新确认。' } : { msg: '已经在别处查清了，请看下面的记录。' }); }); }
  view() {
    const S = this.state, can = Adm.can('adjust'), u = S.u && Dir.user(S.u), w = Rech.wait(), here = Adm.here({ u: S.u }), bank = S.why === '银行转账', page = (...b) => K.admin({ title: '人工充值', body: [Page.solo && K.tip('这个浏览器不能让几个窗口排队，请只在一个窗口里充值。', 'wait'), ...b] });
    if (!can) return page(); const L = Rech.all(), t = u ? Rech.todo(u.id) : [], hits = !u && S.q.trim() ? Dir.users().filter(x => Dir.match(x, S.q)) : [];
    const past = L.length > 0 && h('section.k-card', {}, K.title('最近的人工充值'), K.table([{ t: '用户', w: '22%' }, { t: '金额（元）', al: 'right' }, { t: '依据', w: '26%' }, '单号', '谁充的', '时间'], L.slice(0, 5).map(r => [UI.who(r.u), K.yuan(r.fen), r.why + '：' + r.ref, h('a', { href: Adm.to('AdmTrade', { id: r.id }, here) }, r.id), r.by, r.at]), { label: '最近的人工充值', min: 860 }));
    if (w) return page(h('section.k-card', {}, K.state({ kind: 'wait', icon: 'clock', t: '还不知道有没有充上', s: '给 ' + Dir.name(w.u) + ' 充 ' + K.yuan(w.fen) + ' 元，没收到结果。先查清楚，不要再充一次。', more: K.kv([['账号', w.u], ['依据', w.why + '：' + w.ref], ['谁提交的', Adm.staff(w.who)]]), btns: K.btn('查结果', () => this.look()) })), past);
    if (S.done) { const r = S.done, n = Dir.user(r.u); return page(h('section.k-card', {}, K.state({ kind: 'ok', icon: 'check', t: '已给 ' + n.n + ' 充 ' + K.yuan(r.fen) + ' 元', s: '账号 ' + n.id, more: K.kv([['现在的零钱', '¥ ' + K.yuan(n.bal)], ['依据', r.why + '：' + r.ref], ['单号', r.id]]), btns: [K.btn('查这笔流水', Adm.to('AdmTrade', { id: r.id }, here), 'plain'), K.btn('给别人充', () => this.pick(''))] })), past); }
    return page(S.msg && K.tip(S.msg, 'wait'), h('section.k-card.adm-set', {},
      !u ? [K.title('给谁充'), K.search(S.q, q => this.setState({ q }), '昵称或账号'), S.q.trim() && (hits.length ? h('div.adm-rows', {}, hits.slice(0, 6).map(x => K.cell({ key: x.id, img: x.i, size: 38, t: x.n, tag: x.st !== '正常' && UI.st(x), s: x.id + '　零钱 ' + K.yuan(x.bal), go: () => this.pick(x.id) }))) : K.note('没有找到「' + S.q.trim() + '」'))]
        : [h('div.adm-who', {}, K.img(u.i, 46), h('span', {}, h('b', {}, u.n, ' ', u.st !== '正常' && UI.st(u)), h('small', {}, '账号 ' + u.id + '　现在零钱 ¥ ' + K.yuan(u.bal))), h('button.k-link', { type: 'button', onclick: () => this.pick('') }, '换人')),
          S.om && K.tip(S.om, 'bad'), t.length > 0 && this.old(u, t, here),
          u.ban ? K.tip('这个用户已经封号，不能充值。', 'bad') : [h('div.adm-2', {}, K.field({ label: '充多少（元）', value: S.amt, on: amt => this.set({ amt, e: '', om: '', nw: 0 }), ph: '比如 500', mode: 'decimal', enter: () => this.go() }), K.field({ label: '入账依据', opts: Rech.WHY, value: S.why, on: why => this.set({ why, ref: '', e: '' }) }), K.field({ label: bank ? '银行流水号' : '依据说明', value: S.ref, on: ref => this.set({ ref, e: '' }), ph: bank ? '在网银流水里抄过来' : '例如：元旦活动', enter: () => this.go() })), K.err(S.e), h('div.k-btns.end', {}, K.btn('充值', () => this.go()))]]), u && K.note('要从零钱里扣钱，请到「资金调整」。'), past);
  }
  layers = {
    sure({ x, who, n }) {
      const no = !Adm.can('adjust') ? Adm.deny : Adm.other(who) || Rech.check(x), u = Dir.user(x.u); if (no && !this.run_) return K.sheet(this, { title: '没有充值', w: 440, body: K.tip(no, 'wait'), foot: K.btn('知道了', () => this.close()) });
      return K.sheet(this, { title: '给 ' + n + ' 充 ' + K.yuan(x.fen) + ' 元？', w: 440, body: K.kv([['账号', x.u], ['现在零钱', u && K.yuan(u.bal) + ' 元'], ['依据', x.why + '：' + x.ref]]), foot: [K.btn('取消', () => this.run_ || this.close(), 'plain'), K.btn(this.run_ ? '处理中…' : '确认充值 ' + K.yuan(x.fen) + ' 元', () => this.run(x, who), 'primary', { disabled: !!this.run_ })] });
    }
  };
}
Page.mount(Component);
