// 充值审核。待办从 ../shared/topup-todo.js 取：用户提交的充值单和固定示例排在一起，按单号处理。同一笔只能处理一次，同一个流水号只能用一次，实收金额和申请金额一致才能存入
// 申请金额、付款人、流水号和实收金额放在一起核对，实收要自己照银行流水填，不替人填好。平时只看要点，有问题才多说
// 几个窗口同时点时排队办（Page.turn），后一个重新核对；没办成就说明原因，填的内容不丢
// 只有财务能处理，打开和确认时都查。「宁远」就是 App 和网页版里的我，存入后零钱、账单和充值进度跟着变
const WHY = ['银行没有收到这笔钱', '付款人不是本人', '金额不对', '重复提交', '其他'], CLR = { no: '', amt: '', ck: false, e: '' };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) {
    super(p); this.ls = Adm.keep('topup'); const l = Todo.rows(), q = p.o, bad = q && Adm.wrong(), r = !bad && q && l.find(r => r.id === q || r.k === q), was = this.ls.init, o = q && !r && !bad && Ord.get(q);
    /* 指明了单号却找不到：不拿别的单顶替，右边先空着，由人来选 */
    this.state = { k: q && !r ? '' : (r || l[0] || {}).k, hold: !!q && !r, msg: bad || (q && !r ? (o ? '你要找的那笔已经处理过：' + o.st + '。' : '没有找到单号 ' + q + '。') + (l.length ? '要核对别的，请从左边选。' : '') : ''), mk: 'wait', past: !!o, last: o ? q : '', ...CLR, ...(was.k && r && was.k === r.k ? { no: was.no, amt: was.amt } : {}) };
  }
  set(o) { this.setState(o, () => { const { k, no, amt } = this.state; this.ls.save({ k, no, amt }); }); }
  /* 正在看的这笔在别处处理掉或撤回了：换到最新的第一笔，填了一半的流水号和金额一起清掉，不带给别人 */
  settle() {
    const S = this.state, g = S.k && Todo.gone(S.k); if (S.k ? !g : S.hold) return;
    const k = (Todo.rows()[0] || {}).k; if (!g && !k) return;
    this.state = { ...S, k, last: '', ...CLR, ...(g ? { mk: 'wait', msg: g === 'off' ? '刚才那笔用户已经撤回，请重新核对' : '刚才那笔已经在别处处理过，请重新核对' } : {}) };
  }
  no_t(t) { this.closeAll(); this.ask('no', this.no_(t)); }
  /* 处理完：写明结果，接着显示排在它后面的那一笔 */
  end(r, at) { const l = Todo.rows(); this.close(); this.set({ k: (l[at] || l[l.length - 1] || {}).k, msg: '已处理：' + r.n + '，' + r.a + ' 元', mk: 'ok', last: r.id, ...CLR }); }
  /* 正在处理时画面先不动，等结果 */
  view() { if (!this.run_ || !this.vs) { this.settle(); this.vs = this.draw(); } return this.vs; }
  pass(c) {
    const S = this.state; if (!Adm.can('topup')) return this.no_t(Adm.deny);
    const n = S.no.trim(), real = K.fen(S.amt), e = !n ? '请填写银行流水号' : Bank.used(n) ? (Bank.used(n) === 'wait' ? Bank.WAIT : '这个流水号已经用过了，请再核对') : !(real > 0) ? (S.amt.trim() ? K.moneyErr(S.amt) : '请填写银行实收金额') : Todo.gap(c, real) ? '没有存入。实收金额和申请金额一致才能存入。' : !S.ck ? '请先确认已在银行流水里看到这笔钱' : '';
    if (e) return this.setState({ e }); const x = { st: 'ok', real, no: n }, at = Todo.rows().findIndex(r => r.k === c.k), who = this.seenBy || Adm.id(); // 点的时候画面上是谁，就记谁；轮到时不是同一个人就停下
    this.ask('ps', { power: 'topup', old: () => Todo.check(c, x), title: '给' + c.n + '存入 ' + K.yuan(real) + ' 元？', text: '单号 ' + c.id + '，附言 ' + c.code + '。银行流水号 ' + n + (c.name.includes('不一致') ? '。金额一致，付款人与实名不一致，请先核对。' : '，实收和申请金额一致。'), ok: '确认存入 ' + K.yuan(real) + ' 元', toast: '已存入，并通知用户', fn: () => Todo.end(c, x, who), done: () => this.end(c, at) });
  }
  draw() {
    const S = this.state, can = Adm.can('topup'), L = Todo.rows(), c = L.find(r => r.k === S.k), past = Todo.past(), here = c ? Adm.here({ o: c.id }) : Adm.here({ o: '' }), real = K.fen(S.amt), gap = c && S.amt.trim() && !K.moneyErr(S.amt) ? Todo.gap(c, real) : '', dup = c && Bank.used(S.no);
    const u = c && Dir.user(c.u), row = r => h('button', { type: 'button', key: r.k, 'aria-current': !!c && r.k === c.k, onclick: () => (c && r.k === c.k) || this.set({ k: r.k, msg: '', last: '', ...CLR }) }, K.img(r.i, 40), h('span', {}, r.n, h('small', {}, r.s)), h('span.r', {}, r.a, h('small', { class: r.risk ? 'red' : null }, r.f)));
    return K.admin({ title: '充值审核', body: [Page.solo && K.tip('这个浏览器不能让几个窗口排队，请只在一个窗口里处理充值。', 'wait'), h('span', { style: 'color:var(--ink-label)' }, '等核对 ' + L.length + ' 笔。先在银行流水里找到这笔钱，再存入。截图可以造假，不能只看截图。'),
      h('div.adm-split', {}, h('section.adm-q', {}, L.map(row), !L.length && h('p.k-empty', {}, '都处理完了')), h('div.adm-d', { key: c ? c.k : 'none' }, S.msg && K.tip(S.msg, S.mk || 'wait', S.last && h('a.k-link', { href: Adm.to('AdmTrade', { id: S.last }, here) }, '查这笔流水')), c && h('section.k-card.adm-set', {},
        h('div.adm-foot2', {}, h('div', {}, h('span', { style: 'color:var(--ink-label)' }, '申请充值'), h('div.adm-big', {}, '¥ ' + c.a)), h('a.k-link', { href: Adm.to('AdmUsers', { id: c.u }, here) }, '查看用户')),
        c.risk && K.tip(c.tip, 'bad'), h('div.adm-pay', {}, h('div.adm-slip', { role: 'img', 'aria-label': '用户上传的转账截图' }, h('small', {}, '用户上传的转账截图（示意）'), h('strong', {}, c.a), h('span', {}, '收款账号　尾号 0001'), h('span', {}, '附言　' + c.code), h('span', {}, '时间　' + c.s)),
          K.kv([['付款人', c.name, c.name.includes('不一致')], ['付款卡', c.card], ['附言', c.code, c.code === '没有写'], ['单号', c.id]])),
        can && h('div.adm-2', {}, K.field({ label: '银行流水号', value: S.no, on: no => this.set({ no, e: '' }), ph: '银行流水里的编号' }), K.field({ label: '银行实收（元）', value: S.amt, on: amt => this.set({ amt, e: '' }), ph: '照银行流水填', mode: 'decimal' })),
        dup && K.tip(dup === 'wait' ? Bank.WAIT : '这个流水号已经用过了，请再核对。', 'bad'), gap && K.tip(gap, 'bad'), can && K.agree(S.ck, ck => this.setState({ ck, e: '' }), '我在银行流水里看到了这笔钱，流水号没有用过'), K.err(S.e),
        can ? h('div.k-btns.end', {}, K.btn('驳回', () => { if (!Adm.can('topup')) return this.no_t(Adm.deny); this.setState({ why: WHY[0], memo: '', de: '' }); this.open('rej', { r: c, who: this.seenBy || Adm.id() }); }, 'plain'), K.btn('核对入账', () => this.pass(c))) : K.note('充值由财务核对。'),
        h('details.adm-old', {}, h('summary', {}, '以前的充值'), K.kv([['以前充值', c.old], ['实名', u ? u.kyc : ''], ['系统提示', c.tip]]))))), past.length > 0 && K.fold('处理过的（' + past.length + '）', '已存入和已驳回的都在这里', S.past, () => this.setState({ past: !S.past }), K.table([{ t: '单号', w: '24%' }, '用户', '附言', { t: '申请（元）', al: 'right' }, { t: '存入（元）', al: 'right' }, '结果', { t: '流水号或原因', w: '20%' }, '谁处理的'], past.map(r => [r.id, r.n, r.code, r.a, r.st === 'ok' && r.real ? K.yuan(r.real) : '—', r.st === 'ok' ? { t: '已存入', c: 'ok' } : { t: '已驳回', c: 'none' }, r.no || r.why, (r.by || '') + '　' + (r.done || '')]), { label: '处理过的充值', min: 980 }))] });
  }
  layers = {
    /* 驳回的是打开弹窗时那一笔，不是现在排在第一的那一笔 */
    rej({ r, who }) {
      const S = this.state, why = S.why || WHY[0], at = Todo.rows().findIndex(x => x.k === r.k); if (!Adm.can('topup')) return K.sheet(this, { title: '没有生效', w: 440, body: K.tip(Adm.deny, 'wait'), foot: K.btn('知道了', () => this.close()) });
      const fin = () => { const memo = (S.memo || '').trim(); if (why === '其他' && !memo) return this.setState({ de: '请写给用户看的说明' }); const x = { st: 'rej', why: why === '其他' ? memo : why + (memo ? '。' + memo : '') }; this.turn(() => Todo.end(r, x, who), z => (z && z.no ? this.no_t(z.no) : this.end(r, at))); };
      return K.sheet(this, { title: '驳回这笔充值', w: 460, body: [K.note(r.n + '，' + r.a + ' 元。附言 ' + r.code + '，单号 ' + r.id + '。用户的零钱不会增加。驳回不会自动退款，钱已经到账的，先和用户核对凭证。'), K.field({ label: '原因', opts: WHY, value: why, on: v => this.setState({ why: v, de: '' }) }), K.field({ label: '写给用户看的说明', area: 2, value: S.memo, on: memo => this.setState({ memo, de: '' }), err: S.de })], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('确认驳回', fin, 'danger')] });
    }
  };
}
Page.mount(Component);
