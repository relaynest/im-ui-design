// 好友资料：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "林晓雨", "val": "", "opts": ["推荐给朋友", "投诉", "删除好友"], "toast": "已处理", "red": ["删除好友"]}, "a1": {"title": "共同的群", "text": "周末徒步群、项目组", "info": true}, "a2": {"title": "怎么认识的", "text": "2026-04-21，从「周末徒步群」添加", "info": true}};
class Component extends Page {
  constructor(p) { super(p); this.state = { star: true }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const sw = (k, label) => ({ on: !!S[k], off: !S[k], label, go: () => this.setState({ [k]: !S[k] }), bg: S[k] ? brand : '#C9C5BA', at: S[k] ? 'flex-end' : 'flex-start' });
return { brand, star: sw('star', '星标朋友'), hide: sw('hide', '不让她看我的动态'), block: sw('block', '加入黑名单') };
  }
}

Page.mount(Component);
