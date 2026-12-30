// 设置：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {"a0": {"title": "让其他电脑都退出？", "text": "这台电脑不受影响", "ok": "退出", "toast": "其他电脑已退出", "danger": true}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { i: 0, a: true, b: true, d: true, e: true, f: true }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const sw = (k, label) => ({ on: !!S[k], off: !S[k], label, go: () => this.setState({ [k]: !S[k] }), bg: S[k] ? brand : 'var(--switch-off)', at: S[k] ? 'flex-end' : 'flex-start' });
const M = ['消息提醒', '我的账号', '安全与设备', '显示', '快捷键'];
    const TH = { 跟随系统: 'system', 浅色: 'light', 深色: 'dark' }, Z = { 标准: 1, 大: 1.15, 特大: 1.3 }, back = (o, v) => Object.keys(o).find(k => o[k] === v);
    return { brand, x: () => {}, theme: back(TH, Page.store.get('theme', 'light')), onTheme: e => { Page.store.set('theme', TH[e.target.value]); Page.look(); this.forceUpdate(); }, fs: back(Z, Page.store.get('zoom', 1)), onFs: e => { Page.store.set('zoom', Z[e.target.value]); Page.look(); this.forceUpdate(); }, cur: M[S.i], p0: S.i === 0, p1: S.i === 1, p2: S.i === 2, p3: S.i === 3, p4: S.i === 4, menu: M.map((t, i) => ({ t, w: i === S.i ? 600 : 400, bg: i === S.i ? 'var(--brand-tint)' : 'transparent', go: () => this.setState({ i }) })), a: sw('a', '桌面提醒'), b: sw('b', '提醒里显示消息内容'), c: sw('c', '提示音'), d: sw('d', '手机在线时不提醒'), e: sw('e', '自动锁定'), f: sw('f', '退出时清除记录') };
  }
}

Page.mount(Component);
