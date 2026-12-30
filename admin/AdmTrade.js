// 交易详情：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "退回用户的银行卡？", "text": "财务手动转回银行卡 2205，共 2,000.00 元，要另一位财务复核", "ok": "提交复核", "toast": "已提交复核", "danger": false}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { d: false }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {}, bad: !S.d, st: S.d ? '已补入账' : '异常', fix: () => S.d ? this.say('已经补过了，不能重复') : this.ask('fix', { title: '给李文博补入账 2,000.00 元？', text: '先核对银行流水号 B771204418820。补入账要另一位财务复核后才生效。', input: true, ph: '核对说明', need: '请写核对说明', ok: '提交复核', toast: '已提交复核', fn: () => this.setState({ d: true }) }), ev: [['14:15:03', '用户提交充值，上传了转账截图'], ['14:21:40', '财务找不到对应附言，标为待查'], ['次日 02:00', '对账时记为「还没查清的来款」']].concat(S.d ? [['刚刚', '陈立提交补入账，等复核']] : []).map(([t, x]) => ({ t, x })) };
  }
}

Page.mount(Component);
