// 实名认证：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "有照片的一面", "val": "", "opts": ["拍照", "从相册选"], "toast": "已上传"}, "a1": {"title": "另一面", "val": "", "opts": ["拍照", "从相册选"], "toast": "已上传"}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand };
  }
}

Page.mount(Component);
