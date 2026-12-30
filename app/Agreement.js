// 协议：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { t: 0 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, seg: ["用户协议", "隐私政策", "零钱协议"].map((t, i) => ({ t, on: i === S.t, bg: i === S.t ? '#FFFFFF' : 'transparent', go: () => this.setState({ t: i, e: '' }) })) };
  }
}

Page.mount(Component);
