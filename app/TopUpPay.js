// 充值 · 转账和上传凭证：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { h: false }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const c = () => this.say('已复制');
    return { brand, c1: c, c2: c, c3: c, c4: c, has: S.h, nh: !S.h, bad: () => this.say('请先上传转账截图'), ib: S.h ? 'var(--success-tint)' : 'var(--surface-pressed)', it: S.h ? '转账截图已上传' : '上传转账截图', is: S.h ? '点一下可以换一张' : '要能看清金额、时间和收款账号', up: () => this.ask('up', { title: '上传转账截图', opts: ['拍一张', '从相册选'], toast: '已上传', fn: () => this.setState({ h: true }) }) };
  }
}

Page.mount(Component);
