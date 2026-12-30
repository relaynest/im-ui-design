// 颜色与组件：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand };
  }
}

Page.mount(Component);
