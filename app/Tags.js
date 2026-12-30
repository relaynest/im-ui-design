// 标签：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "新建标签", "input": true, "val": "", "ph": "标签名称", "toast": "已新建", "ok": "保存", "need": "请填写标签名称"}, "a1": {"title": "家人", "text": "爸爸、妈妈、小杰", "info": true}, "a2": {"title": "同事", "text": "陈立、林晓雨", "info": true}, "a3": {"title": "徒步", "text": "老周、林晓雨、陈立、苏念", "info": true}, "a4": {"title": "邻居", "text": "张叔叔", "info": true}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand };
  }
}

Page.mount(Component);
