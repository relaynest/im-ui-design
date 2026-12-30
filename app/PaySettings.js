// 支付安全：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "每日付款上限", "val": "20,000 元", "opts": ["1,000 元", "5,000 元", "10,000 元", "20,000 元"], "toast": "已改为：%s"}};
class Component extends Page {
  constructor(p) { super(p); this.state = { face: true, late: true }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const sw = (k, label) => ({ on: !!S[k], off: !S[k], label, go: () => this.setState({ [k]: !S[k] }), bg: S[k] ? brand : '#C9C5BA', at: S[k] ? 'flex-end' : 'flex-start' });
return { brand, face: sw('face', '指纹、面容支付'), small: sw('small', '小额免密'), late: sw('late', '转账延迟到账') };
  }
}

Page.mount(Component);
