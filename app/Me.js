// 我：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { show: false, big: false }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, money: S.show ? '¥ 1,286.50' : '¥ ＊＊＊＊', eyeText: S.show ? '隐藏' : '显示', eye: () => this.setState({ show: !S.show }),
      big: { on: S.big, off: !S.big, label: '大字版', go: () => this.setState({ big: !S.big }), bg: S.big ? brand : '#C9C5BA', at: S.big ? 'flex-end' : 'flex-start' } };
  }
}

Page.mount(Component);
