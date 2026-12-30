// 注销账号：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "现在还不能注销", "text": "零钱里还有 1,286.50 元，要先提现", "ok": "我知道了", "toast": "请先提现", "danger": false}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {} };
  }
}

Page.mount(Component);
