// 文件：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { s: 0 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, ing: S.s === 1, b: ['下载', '正在下载，点按取消', '用其他应用打开'][S.s], go: () => this.setState({ s: [1, 0, 2][S.s] === 0 ? 2 : [1, 2, 2][S.s] }) };
  }
}

Page.mount(Component);
