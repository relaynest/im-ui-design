// 我：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { show: false, big: false }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    return { brand, money: S.show ? '¥ ' + K.yuan(Acct.bal()) : '¥ ＊＊＊＊', eyeText: S.show ? '隐藏' : '显示', eye: () => this.setState({ show: !S.show }),
      big: { on: S.big, off: !S.big, label: '大字版', go: () => this.setState({ big: !S.big }), bg: S.big ? brand : 'var(--switch-off)', at: S.big ? 'flex-end' : 'flex-start' } };
  }
}

Page.mount(Component);
