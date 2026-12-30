// 登录过的设备：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "这台手机", "text": "正在使用。登录时间：2026-12-20 08:11", "info": true}};
class Component extends Page {
  constructor(p) { super(p); this.state = { l: [{ n: '电脑网页版', s: '今天 09:02，河滨区' }, { n: '平板', s: '12月20日，河滨区' }] }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, l: S.l.map(d => ({ ...d, go: () => this.ask('d', { title: '让「' + d.n + '」退出登录？', ok: '退出', danger: true, toast: '已退出', fn: () => this.setState(s => ({ l: s.l.filter(x => x.n !== d.n) })) }) })) };
  }
}

Page.mount(Component);
