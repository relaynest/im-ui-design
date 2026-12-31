// 充值确认。待办从 ../shared/topup-todo.js 取：用户提交的充值单和固定示例排在一起，按单号处理。同一笔只能处理一次，同一个流水号只能用一次，实际到账和申请金额一致才能存入
// 几个窗口同时点时排队办（Page.turn），后一个重新核对；没办成就说明原因，填的内容不丢
// 只有财务能处理，打开和确认时都查。「宁远」就是 App 和网页版里的我，存入后零钱、账单和充值进度跟着变
const ACTS = {}, WHY = ['银行没有收到这笔钱', '付款人不是本人', '金额不对', '重复提交', '其他'], CLR = { no: '', amt: '', ck: false, e: '' };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); const l = Todo.rows(), q = new URLSearchParams(location.search).get('o'); this.state = { k: (l.find(r => r.k === q) || l[0] || {}).k, d: 0, msg: '', ...CLR }; }
  /* 正在看的这笔在别处处理掉或撤回了：换到最新的第一笔，填了一半的流水号和金额一起清掉，不带给别人 */
  settle() {
    const S = this.state, g = S.k && Todo.gone(S.k); if (S.k && !g) return;
    const k = (Todo.rows()[0] || {}).k; if (!g && !k) return;
    this.state = { ...S, k, d: 0, ...CLR, ...(g ? { msg: g === 'off' ? '刚才那笔用户已经撤回，请重新核对' : '刚才那笔已经在别处处理过，请重新核对' } : {}) };
  }
  /* 正在处理时画面先不动，等结果 */
  renderVals() { if (!this.run_ || !this.vs) { this.settle(); this.vs = this.vals(); } return { ...this.ui(ACTS), ...this.vs }; }
  vals() {
    const S = this.state, brand = 'var(--brand)', L = Todo.rows(), cur = { ...(L.find(r => r.k === S.k) || {}) };
    /* 处理完换到排在它后面的那一笔。at 是处理前它排第几 */
    const next = (r, at) => { const l = Todo.rows(); this.setState({ k: (l[at] || l[l.length - 1] || {}).k, d: 0, msg: '已处理：' + r.n + '，' + r.a + ' 元', ...CLR }); }, place = r => Todo.rows().findIndex(x => x.k === r.k);
    const F = {}; ["no", "amt"].forEach(k => { F[k] = S[k] || ''; F['on_' + k] = e => this.setState({ [k]: e.target.value, e: '' }); });
    cur.tc = cur.risk ? 'var(--danger-strong)' : typeof cur.k === 'string' ? 'var(--ink)' : 'var(--success-tint-ink)';
    const real = K.fen(S.amt), gap = S.amt.trim() && !K.moneyErr(S.amt) && cur.id ? Todo.gap(cur, real) : '';
    const no = t => { this.setState({ d: 0 }); this.ask('no', this.no_(t)); };
    /* 驳回的是打开弹窗时那一笔，不是现在排在第一的那一笔 */
    const fin = () => {
      const r = S.d, memo = (S.memo || '').trim(); if (S.why === '其他' && !memo) return this.setState({ de: '请写给用户看的说明' });
      const at = place(r), x = { st: 'rej', why: S.why === '其他' ? memo : S.why + (memo ? '。' + memo : '') }; this.turn(() => Todo.end(r, x, S.dw), z => (z && z.no ? no(z.no) : next(r, at)));
    };
    const pass = () => {
      if (!Adm.can('topup')) return no(Adm.deny);
      const n = F.no.trim(), e = !n ? '请填写银行流水号' : Todo.used(n) ? '这个流水号已经用过了，请再核对' : !(real > 0) ? (S.amt.trim() ? K.moneyErr(S.amt) : '请填写银行实际到账金额') : gap ? '没有存入。实际到账和申请金额一致才能存入。' : !S.ck ? '请先确认已在银行流水里看到这笔钱' : '';
      if (e) return this.setState({ e });
      const x = { st: 'ok', real, no: n }, at = place(cur), who = this.seenBy || Adm.id(); // 点的时候画面上是谁，就记谁；轮到时不是同一个人就停下
      this.ask('ps', { power: 'topup', old: () => Todo.check(cur, x), title: '给' + cur.n + '存入 ' + K.yuan(real) + ' 元？', text: '单号 ' + cur.id + '，附言 ' + cur.code + '。' + '银行流水号 ' + n + '，实际到账和申请金额一致。', ok: '存入零钱', toast: '已存入，并通知用户', fn: () => Todo.end(cur, x, who), done: () => next(cur, at) });
    };
    const past = Todo.past();
    return { brand, x: () => {}, ...F, e: S.e, ck: S.ck, onCk: e => this.setState({ ck: e.target.checked, e: '' }), pass, fin, okT: '存入零钱', gap: gap && K.tip(gap, 'bad'), solo: Page.solo && K.tip('这个浏览器不能让几个窗口排队，请只在一个窗口里处理充值。', 'wait'), cnt: L.length, fz: cur.fen < 1e8 ? '38px' : '28px',
      q: L.map(r => ({ ...r, sel: r.k === cur.k ? 'var(--brand-tint)' : 'transparent', fc: r.risk ? 'var(--danger-strong)' : 'var(--ink-muted)', go: () => this.setState({ k: r.k, msg: '', ...CLR }) })), cur, empty: !L.length, has: L.length > 0, msg: S.msg,
      dlg: !!S.d && Adm.can('topup') && L.length > 0, dn: S.d || {}, whys: WHY, why: S.why || WHY[0], onWhy: e => this.setState({ why: e.target.value, de: '' }), memo: S.memo || '', onMemo: e => this.setState({ memo: e.target.value, de: '' }), de: S.de, open: () => Adm.can('topup') ? this.setState({ d: cur, dw: this.seenBy || Adm.id(), why: WHY[0], memo: '', de: '' }) : no(Adm.deny), shut: () => this.setState({ d: 0 }),
      past: past.length > 0 && h('section.k-card', {}, K.title('处理过的'), K.table([{ t: '单号', w: '24%' }, '用户', '附言', { t: '申请（元）', al: 'right' }, { t: '存入（元）', al: 'right' }, '结果', { t: '流水号或原因', w: '20%' }, '谁处理的'], past.map(r => [r.id, r.n, r.code, r.a, r.st === 'ok' && r.real ? K.yuan(r.real) : '—', r.st === 'ok' ? { t: '已存入', c: 'ok' } : { t: '已驳回', c: 'none' }, r.no || r.why, (r.by || '') + '　' + (r.done || '')]), { label: '处理过的充值', min: 980 })) };
  }
}

Page.mount(Component);
