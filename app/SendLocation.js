// 发送位置：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { i: 0 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, l: [['我的位置', '河滨路'], ['河滨公园南门', '约 120 米'], ['石桥', '约 260 米'], ['老地方饭馆', '约 400 米']].map(([t, s], i) => ({ t, s, on: S.i === i, m: S.i === i ? '✓' : '', go: () => this.setState({ i }) })) };
  }
}

Page.mount(Component);
