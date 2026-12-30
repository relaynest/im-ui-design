// 动态：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const ACTS = {};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { v: '', cv: '', op: 0, l: [{ k: 1, n: '妈妈', i: '../assets/avatars/lotus.svg', t: '今天 10:18', x: '和老宁在河边走了一圈，天气真好。', p: '../assets/illustrations/bridge-willow.svg', z: 5, on: true, c: [{ n: '姑姑', x: '桥修好了？' }, { n: '妈妈', x: '回复姑姑：修好了，明天一起来' }] }, { k: 2, n: '老周', i: '../assets/avatars/sail.svg', t: '昨天 21:06', x: '周六徒步路线定了：东门进，石桥出，全程八公里。水和雨衣都带上。', z: 12, c: [] }] }; }
  
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const up = (k, c) => this.setState(s => ({ l: s.l.map(m => m.k === k ? { ...m, ...c(m) } : m) }));
    return { brand, v: S.v, on: e => this.setState({ v: e.target.value }), pic: S.pic, pt: S.pic ? '去掉照片' : '照片', addPic: () => this.setState({ pic: !S.pic }), post: () => !(S.v.trim() || S.pic) ? this.say('写点内容，或加张照片') : this.setState({ l: [{ k: S.l.length + 9, n: '宁远', i: '../assets/avatars/koi.svg', t: '刚刚', x: S.v.trim(), p: S.pic ? '../assets/illustrations/bridge-willow.svg' : '', z: 0, c: [] }, ...S.l], v: '', pic: false }), cv: S.cv, onC: e => this.setState({ cv: e.target.value }),
      l: S.l.map(m => ({ ...m, on: !!m.on, hc: m.c.length > 0, op: S.op === m.k, lt: (m.on ? '已赞 ' : '赞 ') + (m.z + (m.on ? 1 : 0)), lb: m.on ? 'var(--danger-tint)' : 'var(--surface-pressed)', lc: m.on ? 'var(--danger-tint-ink)' : 'var(--ink)', like: () => up(m.k, x => ({ on: !x.on })), talk: () => this.setState({ op: S.op === m.k ? 0 : m.k, cv: '' }), send: () => { if (S.cv.trim()) { up(m.k, x => ({ c: x.c.concat({ n: '我', x: S.cv.trim() }) })); this.setState({ cv: '', op: 0 }); } } })) };
  }
}

Page.mount(Component);
