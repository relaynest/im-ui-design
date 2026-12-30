// 大字版 · 聊天：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { p: -1, v: '', l: [{ k: 0, me: 1, x: '晚上吃鱼，清蒸还是红烧？' }, { k: 1, x: '清蒸！我六点半到家' }, { k: 2, x: '路上给您买点水果，想吃橙子还是苹果？' }] }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const add = m => this.setState(s => ({ l: s.l.concat({ k: s.l.length, me: 1, ...m }) }));
    return { brand, box: el => { if (el && S.l.length > 3) el.scrollTop = el.scrollHeight; }, l: S.l.map(m => ({ ...m, al: m.me ? 'flex-end' : 'flex-start', bg: m.me ? 'var(--bubble-self)' : 'var(--bubble-other)', r: m.me ? '20px 6px 20px 20px' : '6px 20px 20px 20px', rd: !m.me, t: S.p === m.k ? '停止朗读' : '读给我听', go: () => this.setState({ p: S.p === m.k ? -1 : m.k }) })),
      ty: S.ty, vo: !S.ty, st: S.ty ? '说话' : '打字', sw: () => this.setState({ ty: !S.ty }), v: S.v, on: e => this.setState({ v: e.target.value }), send: () => { if (S.v.trim()) { add({ x: S.v.trim() }); this.setState({ v: '' }); } },
      vb: S.rec ? 'var(--danger)' : brand, vt: S.rec ? '松开发送' : '按住 说话', down: () => this.setState({ rec: true }), up: () => { if (S.rec) { this.setState({ rec: false }); add({ x: '语音 3 秒' }); } }, pic: () => add({ p: '../assets/illustrations/bridge-willow.svg' }) };
  }
}

Page.mount(Component);
