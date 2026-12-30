// 群公告：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "提醒 4 位没看的人？", "text": "每条公告只能提醒一次", "ok": "提醒", "toast": "已提醒", "danger": false}, "a1": {"title": "修改公告", "input": true, "val": "元旦晚上六点，老地方吃团圆饭", "ph": "公告内容", "toast": "已修改，会通知所有人", "ok": "保存", "need": "请写公告内容"}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {} };
  }
}

Page.mount(Component);
