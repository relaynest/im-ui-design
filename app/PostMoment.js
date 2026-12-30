// 发动态：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "添加照片", "val": "", "opts": ["拍一张", "从相册选"], "toast": "已添加"}, "a1": {"title": "所在位置", "val": "不显示", "opts": ["不显示", "河滨公园", "石桥"]}, "a2": {"title": "谁可以看", "val": "所有朋友", "opts": ["所有朋友", "只给家人看", "不给谁看", "只有自己看"]}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand };
  }
}

Page.mount(Component);
