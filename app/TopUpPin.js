// 充值 · 进度：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, cancel: () => this.ask('c', { title: '撤回这次充值？', text: '已经转了钱就不要撤回，否则财务找不到这笔钱。', ok: '撤回', danger: true, go: 'Wallet.html' }) };
  }
}

Page.mount(Component);
