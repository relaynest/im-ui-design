// 设置：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "深色模式", "val": "跟随系统", "opts": ["跟随系统", "打开", "关闭"], "toast": "已保存"}, "a1": {"title": "语言", "val": "简体中文", "opts": ["简体中文", "繁體中文", "English", "Bahasa Melayu"], "toast": "已保存"}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, x: () => {} };
  }
}

Page.mount(Component);
