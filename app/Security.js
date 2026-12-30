// 账号与安全：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "冻结账号？", "text": "所有设备马上退出，零钱也会冻结。解冻要刷脸。", "ok": "冻结", "go": "LoginPwd.html", "danger": true}};
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    return { tel: Page.store.get('tel', '138＊＊＊＊6021'), brand };
  }
}

Page.mount(Component);
