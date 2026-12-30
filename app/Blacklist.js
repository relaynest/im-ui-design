// 黑名单：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, has: !S.x, none: S.x, a: { t: '移出', bg: '#EFEDE6', fg: '#24231F', go: () => this.setState({ x: true }) } };
  }
}

Page.mount(Component);
