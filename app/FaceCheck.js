// 刷脸确认：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { i: 0 }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    const i = S.i; return { brand, t: ['把脸放进圆框里', '请眨眨眼', '没认出来', '确认成功'][i], s: ['光线亮一点，不要戴口罩', '保持不动', '换个亮一点的地方再试，还能试 2 次', '是你本人'][i], ring: ['#C9C5BA', brand, '#C23B2A', '#2F7A55'][i], b: ['开始', '正在识别', '再试一次', ''][i], go: i < 3, ok: i === 3, next: () => this.setState({ i: i === 0 ? 1 : i === 1 ? (S.f ? 3 : 2) : 1, f: S.f || i === 2 }) };
  }
}

Page.mount(Component);
