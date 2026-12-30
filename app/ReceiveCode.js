// 收款码：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "设置收款金额", "input": true, "num": true, "ph": "金额（元）", "ok": "确定", "toast": "收款码金额：%s 元"}, "a1": {"toast": "已保存到相册"}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand };
  }
}

Page.mount(Component);
