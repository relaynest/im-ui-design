// 交易详情：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
// 补入账和原路退回只能做一样，而且只做一次：结果存一份，各标签页一致，甲、乙分开。确认前再查权限和这笔有没有处理过
const ACTS = {}, T = Page.sample.of(Page.store), DONE = { in: ['已补入账', '补入账，已存入用户零钱'], back: ['已退回', '记录：已原路退回银行卡 2205'] };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = {}; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const now = () => T.get('adm-trade', null), d = now(), was = () => now() && '这笔已经处理过：' + DONE[now().k][0] + '。不能再做一次。', end = k => () => { T.set('adm-trade', { k, by: Adm.who }); this.forceUpdate(); };
    const run = (k, o) => () => was() ? this.say(was()) : this.ask(k, { ...o, power: 'topup', old: was, fn: end(k) });
    return { brand, x: () => {}, bad: !d, st: d ? DONE[d.k][0] : '异常',
      fix: run('in', { title: '给李文博补入账 2,000.00 元？', text: '先核对银行流水号 B771204418820。确认后马上存入用户零钱。', input: true, ph: '核对说明', need: '请写核对说明', ok: '补入账', toast: '已存入，并通知用户' }),
      a0: run('back', { title: '退回用户的银行卡？', text: '财务手动转回银行卡 2205，共 2,000.00 元。请先在网银里转好', ok: '已经转好', toast: '已记录，并通知用户' }),
      ev: [['14:15:03', '用户提交充值，上传了转账截图'], ['14:21:40', '财务找不到对应附言，标为待查'], ['次日 02:00', '对账时记为「还没查清的来款」']].concat(d ? [['刚刚', d.by + DONE[d.k][1]]] : []).map(([t, x]) => ({ t, x })) };
  }
}

Page.mount(Component);
