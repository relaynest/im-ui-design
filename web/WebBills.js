// 账单：数据来自 ../shared/acct.js，和 App 是同一份。?q= 直接按单号查
const ACTS = {"a0": {"title": "导出 2026年12月的账单？", "text": "会下载一个表格文件", "ok": "导出", "toast": "正在下载", "danger": false}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { mo: '12', ty: '', q: p.q || '' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const rows = Acct.bills().filter(r => r.at.slice(5, 7) === S.mo && (!S.ty || r.k === S.ty) && (r.n + r.id).includes(S.q.trim()));
    const s = k => e => this.setState({ [k]: e.target.value });
    return { brand, x: () => {}, mo: S.mo, ty: S.ty, q: S.q, onMo: s('mo'), onTy: s('ty'), onQ: s('q'), cnt: rows.length, none: !rows.length, inn: K.yuan(Acct.sum(rows)), out: K.yuan(Acct.sum(rows, 1)), rows: rows.map(r => ({ i: r.i || '../assets/avatars/moon.svg', n: r.n, k: r.k, t: r.at, a: Acct.sign(r.fen), s: r.st, bg: /驳回/.test(r.st) ? 'var(--danger-tint)' : /待|等/.test(r.st) ? 'var(--tag-ext-bg)' : 'var(--success-tint)', c: /驳回/.test(r.st) ? 'var(--danger-tint-ink)' : /待|等/.test(r.st) ? 'var(--tag-ext-ink)' : 'var(--success-tint-ink)', go: () => this.ask('b', { title: r.n + '　' + Acct.sign(r.fen) + ' 元', text: '类型：' + r.k + '。时间：' + r.at + '。单号：' + r.id + '。状态：' + r.st + (r.up ? '。' + r.memo : ''), ...(r.up ? { ok: '看充值进度', go: 'WebWallet.html?o=' + r.id } : { info: true }) }) })) };
  }
}

Page.mount(Component);
