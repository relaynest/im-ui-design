// 账单：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const R = [['12', '../assets/avatars/lotus.svg', '妈妈的红包', '红包', '2026-12-28 10:21', '+88.00', '已存入', 'HB20261228102104127'], ['12', '../assets/avatars/tea.svg', '转账给何师傅', '转账', '2026-12-27 18:40', '−260.00', '对方已收', 'TF20261227184012093'], ['12', '../assets/avatars/moon.svg', '充值到零钱', '充值', '2026-12-27 09:12', '+1,000.00', '成功', 'CZ20261227091207558'], ['12', '../assets/avatars/mountain.svg', '发到「相亲相爱一家人」', '红包', '2026-12-26 20:05', '−66.00', '已领完', 'HB20261226200511904'], ['12', '../assets/avatars/cat.svg', '林晓雨转来', '转账', '2026-12-25 13:22', '+132.00', '已存入', 'TF20261225132218637'], ['12', '../assets/avatars/moon.svg', '提现到工商银行', '提现', '2026-12-24 11:47', '−500.00', '已到账', 'TX20261224114752310'], ['11', '../assets/avatars/sail.svg', '转账给老周', '转账', '2026-11-22 19:30', '−58.00', '对方已收', 'TF20261122193044018'], ['11', '../assets/avatars/orchid.svg', '姑姑的红包', '红包', '2026-11-11 08:15', '+20.00', '已存入', 'HB20261111081520773']].map(([m, i, n, k, t, a, s, o]) => ({ m, i, n, k, t, a, s, o }));
const ACTS = {"a0": {"title": "导出 2026年12月的账单？", "text": "会下载一个表格文件", "ok": "导出", "toast": "正在下载", "danger": false}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { mo: '12', ty: '', q: '' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const rows = R.filter(r => r.m === S.mo && (!S.ty || r.k === S.ty) && (r.n + r.o).includes(S.q)), num = r => parseFloat(r.a.replace('−', '-').replace(/[+,]/g, '')), sum = f => rows.filter(r => r.k === '红包' || r.k === '转账').map(num).filter(f).reduce((a, b) => a + Math.abs(b), 0).toFixed(2);
    const s = k => e => this.setState({ [k]: e.target.value });
    return { brand, x: () => {}, mo: S.mo, ty: S.ty, q: S.q, onMo: s('mo'), onTy: s('ty'), onQ: s('q'), cnt: rows.length, none: !rows.length, inn: sum(v => v > 0), out: sum(v => v < 0), rows: rows.map(r => ({ ...r, go: () => this.ask('b', { title: r.n + '　' + r.a + ' 元', text: '类型：' + r.k + '。时间：' + r.t + '。单号：' + r.o + '。状态：' + r.s, info: true }) })) };
  }
}

Page.mount(Component);
