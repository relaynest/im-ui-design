// 资金对账：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"power": "adjust", "title": "下载 2026-12-27 的对账单？", "text": "包含当天全部充值、提现明细", "ok": "下载", "toast": "正在生成，好了会自动下载", "danger": false}, "a1": {"power": "adjust", "title": "确认 2026-12-27 对账一致？", "text": "确认后不能修改，会记下你的名字和时间", "ok": "确认", "toast": "已确认，已记入操作日志", "danger": false}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = {}; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    return { brand, x: () => {} };
  }
}

Page.mount(Component);
