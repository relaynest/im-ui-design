// 系统通知：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"toast": "已发到你的手机"}, "a1": {"title": "提交这条通知？", "text": "审核通过后，会发给 48,216 人。发出后不能撤回。", "ok": "提交", "toast": "已提交，等另一位同事审核", "danger": false}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { t: '元旦期间提现说明', c: '1月1日至3日银行处理较慢，提现可能晚到，请提前安排。' }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {}, t: S.t, c: S.c, onT: e => this.setState({ t: e.target.value }), onC: e => this.setState({ c: e.target.value }) };
  }
}

Page.mount(Component);
