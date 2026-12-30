// 邀请朋友：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"toast": "已复制：HQ8M26"}, "a1": {"toast": "已保存到相册"}, "a2": {"title": "已邀请 3 人", "text": "安然、小杰、李文博", "info": true}, "a3": {"title": "有效期", "text": "长期有效。发广告或批量注册会被停用。", "info": true}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {} };
  }
}

Page.mount(Component);
