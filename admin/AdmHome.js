// 数据概览：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { i: 13 }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const V = [8120, 8240, 8190, 8410, 8630, 9120, 9340, 8720, 8660, 8810, 9050, 9480, 9760, 9620], L = ["12/14", "12/15", "12/16", "12/17", "12/18", "12/19", "12/20", "12/21", "12/22", "12/23", "12/24", "12/25", "12/26", "12/27"], i = S.i; const tip = { x: ((i + .5) / V.length * 100) + '%', y: (210 - (V[i] - 0) / 10000 * 210) + 'px', l: L[i], v: V[i].toLocaleString('en-US'), s: i > V.length - 3 ? '-100%' : i < 2 ? '0' : '-50%' };
    const bands = V.map((_, k) => ({ go: () => this.setState({ i: k }) }));
    const r = Recon.rec(Recon.last), x = Recon.day(Recon.last);
    const T = Todo.rows(), nc = T.filter(x => x.code === '没有写').length, W = Adm.payouts();
    return { brand, tn: T.length, ts: T.length ? '合计 ' + K.yuan(T.reduce((a, x) => a + x.fen, 0)) + ' 元' + (nc ? '，' + nc + ' 笔没写附言' : '') : '都处理完了', wn: W.n, ws: W.n ? W.a + ' 笔待审核，' + W.p + ' 笔待打款' : '都处理完了', tip, bands, rec: x.gap ? '有差异' : '一致', recs: r ? '已确认' : '待确认' };
  }
}

Page.mount(Component);
