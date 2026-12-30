// 群二维码：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "换一个二维码？", "text": "旧的二维码马上失效", "ok": "换", "toast": "已换新的二维码", "danger": false}, "a1": {"toast": "已保存到相册"}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {} };
  }
}

Page.mount(Component);
