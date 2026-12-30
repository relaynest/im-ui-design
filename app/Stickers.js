// 表情：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"toast": "请选一张照片来做表情"}, "a1": {"toast": "按住表情包可以拖动排序"}, "a2": {"title": "系统表情", "text": "自带的表情不能删除", "info": true}, "a3": {"title": "删除「猫咪日常」？", "text": "", "ok": "删除", "toast": "已删除", "danger": true}, "a4": {"title": "删除「花开四季」？", "text": "", "ok": "删除", "toast": "已删除", "danger": true}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand };
  }
}

Page.mount(Component);
