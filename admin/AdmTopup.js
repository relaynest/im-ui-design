// 充值确认。处理结果存一份（TP），各标签页一致，甲、乙分开：同一笔只能处理一次，同一个流水号只能用一次
// 只有财务能处理，打开和确认时都查。「宁远」就是 App 里的我，存入后零钱和账单跟着变
const D = [
  { k: 1, n: '宁远', i: '../assets/avatars/koi.svg', s: '12-28 10:35', a: '500.00', code: 'CZ4817', f: '附言对得上', name: '宁＊，和实名一致', card: '银行卡 6021', old: '6 笔，都正常', tip: '没有异常' },
  { k: 2, n: '李文博', i: '../assets/avatars/mountain.svg', s: '12-28 09:52', a: '2,000.00', code: '没有写', risk: 1, f: '没写附言', name: '李＊＊，和实名一致', card: '银行卡 2205', old: '1 笔异常', tip: '没写附言，请按户名和金额在银行流水里找' },
  { k: 3, n: '周建', i: '../assets/avatars/sail.svg', s: '12-28 09:30', a: '20,000.00', code: 'CZ4802', f: '附言对得上', name: '周＊，和实名一致', card: '银行卡 1175', old: '4 笔，都正常', tip: '没有异常' },
  { k: 4, n: 'Ahmad Faiz', i: '../assets/avatars/sail.svg', s: '12-28 09:18', a: '800.00', code: 'CZ4799', risk: 1, f: '付款人不同', name: '陈＊＊，和实名不一致', card: '银行卡 5580', old: '2 笔，都正常', tip: '付款人不是本人，应该退回' },
  { k: 5, n: '林晓雨', i: '../assets/avatars/cat.svg', s: '12-28 09:05', a: '300.00', code: 'CZ4791', f: '附言对得上', name: '林＊＊，和实名一致', card: '银行卡 5518', old: '9 笔，都正常', tip: '没有异常' }
];
const ACTS = {}, TP = Page.sample.of(Page.store), GOT = () => TP.get('adm-topup', { done: {}, used: ['B771204418820'] });
/* 记下处理结果。已经处理过就不记，返回 false */
const SAVE = (k, o, no) => { const g = GOT(); if (g.done[k]) return false; TP.set('adm-topup', { done: { ...g.done, [k]: { ...o, by: Adm.who } }, used: no ? g.used.concat(no) : g.used }); return true; };
const WAS = '这笔刚刚已经在别处处理过，这次没有改动。请重新核对。';
class Component extends Page {
  get centerDialog() { return true; }
  /* 正在看的这笔在别处处理掉了：换到下一笔，填了一半的流水号和金额一起清掉，不带给别人 */
  forceUpdate() { const k = this.state.k; if (!k || !GOT().done[k]) return super.forceUpdate(); this.setState({ k: (D.find(r => !GOT().done[r.k]) || {}).k, d: 0, no: '', amt: '', ck: false, e: '', msg: '刚才那笔已经在别处处理过，请重新核对' }); }
  constructor(p) { super(p); this.state = { k: (D.find(r => !GOT().done[r.k]) || {}).k, d: 0, msg: '', no: '', amt: '', ck: false, e: '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const G = GOT(), L = D.filter(r => !G.done[r.k]).map(r => ({ ...r })), cur = L.find(r => r.k === S.k) || L[0] || {};
    const next = r => { const i = D.findIndex(x => x.k === r.k), l = D.filter(x => !GOT().done[x.k]); this.setState({ k: (l.find(x => D.indexOf(x) > i) || l[l.length - 1] || {}).k, d: 0, msg: '已处理：' + r.n }); };
    const q = L.map(r => ({ ...r, sel: r.k === cur.k ? 'var(--brand-tint)' : 'transparent', fc: r.risk ? 'var(--danger-strong)' : 'var(--ink-muted)', go: () => this.setState({ k: r.k, msg: '' }) }));
    const F = {}; ["no", "amt"].forEach(k => { F[k] = S[k] || ''; F['on_' + k] = e => this.setState({ [k]: e.target.value, e: '' }); });
    const num = x => parseFloat(String(x).replace(/,/g, '')) || 0, fm = x => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    cur.tc = cur.risk ? 'var(--danger-strong)' : 'var(--success-tint-ink)';
    const clr = { no: '', amt: '', ck: false, e: '' }, real = K.fen(S.amt) / 100, want = num(cur.a), dif = real > 0 && real !== want;
    const no = t => { this.setState({ d: 0 }); this.ask('no', this.no_(t)); };
    /* 驳回的是打开弹窗时那一笔，不是现在排在第一的那一笔 */
    const fin = () => { const r = D.find(x => x.k === S.d); if (!Adm.can('topup')) return no(Adm.deny); if (!r || !SAVE(r.k, { st: 'rej' })) return no(WAS); next(r); this.setState(clr); };
    const pass = () => {
      if (!Adm.can('topup')) return no(Adm.deny);
      const e = !F.no.trim() ? '请填写银行流水号' : GOT().used.includes(F.no.trim()) ? '这个流水号已经用过了，请再核对' : !(real > 0) ? (S.amt.trim() ? K.moneyErr(S.amt) : '请填写银行实际到账金额') : !S.ck ? '请先确认已在银行流水里看到这笔钱' : '';
      if (e) return this.setState({ e });
      this.ask('ps', { power: 'topup', old: () => GOT().done[cur.k] ? WAS : GOT().used.includes(F.no.trim()) ? '这个流水号刚刚已经用过了，这次没有存入。请重新核对。' : '', title: '给' + cur.n + '存入 ' + fm(real) + ' 元？', text: dif ? '用户申请 ' + cur.a + ' 元，银行实际到账 ' + fm(real) + ' 元，按实际到账存入。' : '银行流水号 ' + F.no, ok: '存入零钱', toast: '已存入，并通知用户', fn: () => { if (!SAVE(cur.k, { st: 'ok' }, F.no.trim())) return; if (cur.k === 1) Acct.got({ id: 'CZ20261228103512044', k: '充值', n: '充值到零钱', i: '', fen: Math.round(real * 100), st: '成功', at: '12-28 10:35' }); next(cur); this.setState(clr); } });
    };
    return { brand, x: () => {}, ...F, e: S.e, ck: S.ck, onCk: e => this.setState({ ck: e.target.checked, e: '' }), pass, fin, okT: dif ? '按实际到账存入' : '存入零钱', q: q.map(r => ({ ...r, go: () => { r.go(); this.setState(clr); } })), cur, empty: !L.length, has: L.length > 0, more: S.more || 0, msg: S.msg, dlg: S.d && Adm.can('topup') && !!L.length, dn: (D.find(r => r.k === S.d) || {}), open: () => Adm.can('topup') ? this.setState({ d: cur.k }) : no(Adm.deny), shut: () => this.setState({ d: 0 }) };
  }
}

Page.mount(Component);
