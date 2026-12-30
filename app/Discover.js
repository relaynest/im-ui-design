// 发现：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"toast": "这项服务暂未开通"}, "a1": {"toast": "这项服务暂未开通"}, "a2": {"toast": "这项服务暂未开通"}, "a3": {"toast": "这项服务暂未开通"}, "a4": {"toast": "这项服务暂未开通"}, "a5": {"toast": "这项服务暂未开通"}, "a6": {"toast": "这项服务暂未开通"}, "a7": {"toast": "这项服务暂未开通"}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand };
  }
}

Page.mount(Component);
