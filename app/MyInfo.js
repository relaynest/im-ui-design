// 个人信息：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "昵称", "input": true, "val": "宁远", "ph": "1 到 16 个字", "toast": "已保存", "ok": "保存", "need": "请填写昵称"}, "a1": {"title": "改账号", "input": true, "val": "ningyuan_88", "ph": "一年只能改一次", "toast": "已保存", "ok": "保存", "need": "请填写账号"}, "a2": {"title": "性别", "val": "男", "opts": ["男", "女", "不显示"], "toast": "已保存"}, "a3": {"title": "地区", "val": "未填写", "opts": ["中国", "马来西亚", "新加坡", "不显示"], "toast": "已保存"}, "a4": {"title": "个性签名", "input": true, "val": "慢慢来，比较快", "ph": "最多 30 个字", "toast": "已保存", "ok": "保存"}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand };
  }
}

Page.mount(Component);
