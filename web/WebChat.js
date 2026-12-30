// 聊天：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const A = { koi: '../assets/avatars/koi.svg', lotus: '../assets/avatars/lotus.svg', mountain: '../assets/avatars/mountain.svg', orchid: '../assets/avatars/orchid.svg', dog: '../assets/avatars/dog.svg', cat: '../assets/avatars/cat.svg', sail: '../assets/avatars/sail.svg', tea: '../assets/avatars/tea.svg', bamboo: '../assets/avatars/bamboo.svg', persimmon: '../assets/avatars/persimmon.svg', moon: '../assets/avatars/moon.svg' };
const PIC = '../assets/illustrations/bridge-willow.svg';
const MEM = [['爸爸', 'mountain'], ['妈妈', 'lotus'], ['姑姑', 'orchid'], ['小杰', 'dog'], ['大伯', 'bamboo'], ['姑父', 'tea'], ['堂姐', 'persimmon'], ['我', 'koi']].map(([n, i]) => ({ n, i: A[i] }));
const D = [
  { n: '妈妈', i: A.lotus, t: '10:24', s: '[语音] 6″', u: '2', l: [{ t: '09:40', x: '晚上回来吃饭吧？你爸买了条鲈鱼，清蒸还是红烧？' }, { me: 1, t: '09:41', x: '清蒸！我六点半到家' }, { t: '10:18', p: '../assets/illustrations/bridge-willow.svg' }, { t: '10:20', rp: '元旦快乐，平安喜乐' }] },
  { n: '相亲相爱一家人', g: 12, i: A.mountain, t: '10:12', s: '爸爸：元旦几点到家？', u: '5', l: [{ w: '姑姑', i: A.orchid, t: '10:05', x: '元旦聚餐接龙：\n1. 爸爸　2 人\n2. 姑姑　3 人\n3. 小杰　1 人' }, { me: 1, t: '10:08', x: '4. 小宁　1 人' }, { w: '爸爸', i: A.mountain, t: '10:10', rp: '人齐就是福' }, { w: '爸爸', i: A.mountain, t: '10:12', x: '@小宁 元旦几点到家？' }, { me: 1, t: '10:13', x: '五点前到，我带蛋糕' }] },
  { n: '林晓雨', i: A.cat, t: '09:50', s: '好，那就南门见', l: [{ t: '09:48', x: '周六一起去徒步吗？' }, { me: 1, t: '09:49', x: '去，几点？' }, { t: '09:50', x: '好，那就南门见' }] },
  { n: '周末徒步群', g: 36, i: A.sail, t: '09:36', s: '老周：明早八点东门集合', u: '28', m: 1, l: [{ w: '老周', i: A.sail, t: '09:36', x: '明早八点东门集合' }] },
  { n: '文件传输助手', i: A.moon, t: '08:35', s: '[文件] 元旦排班表.xlsx', l: [{ me: 1, t: '08:35', f: '元旦排班表.xlsx' }] },
  { n: '何师傅', i: A.tea, t: '昨天', s: '收到了，谢谢', u: '1', l: [{ t: '昨天 18:52', x: '收到了，谢谢' }] },
  { n: '苏念', i: A.orchid, t: '昨天', s: '兰花开了', l: [{ t: '昨天 08:30', x: '兰花开了' }] }
];
const ACTS = {"a0": {"toast": "正在下载 元旦排班表.xlsx"}, "a1": {"title": "图片和文件", "text": "图片 5 张，文件 2 个", "info": true}};
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { cur: 1, draft: '', info: true, top: true, pay: p.start === 'pay' ? 2 : 0, kind: 'rp', amt: '88', memo: '元旦快乐', data: D }; }
  componentDidMount() { this.down(); }
  componentDidUpdate(p, s) { if (s && (s.data !== this.state.data || s.cur !== this.state.cur)) this.down(); }
  down() { if (this.el) this.el.scrollTop = this.el.scrollHeight; }
  push(m) { this.setState(s => ({ data: s.data.map((d, i) => i === s.cur ? { ...d, t: '刚刚', s: m.x || (m.p ? '[图片]' : m.f ? '[文件] ' + m.f : '[红包] ' + m.rp), l: d.l.concat({ t: '刚刚', ...m }) } : d) })); }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const c = S.data[S.cur], send = () => { const x = S.draft.trim(); if (!x) return; this.push({ me: 1, x }); this.setState({ draft: '' }); };
    const q = (k, label) => ({ label, on: !!S[k], go: () => this.setState({ [k]: !S[k] }), bg: S[k] ? brand : 'var(--switch-off)', at: S[k] ? 'flex-end' : 'flex-start' });
    const v = parseFloat(S.amt) || 0;
    return { brand, box: el => { this.el = el; }, name: c.g ? c.n + '（' + c.g + '）' : c.n, grp: !!c.g,
      q: S.q || '', onQ: e => this.setState({ q: e.target.value }), noc: !S.data.some(d => (d.n + d.s).includes(S.q || '')), convos: S.data.map((d, i) => ({ ...d, k: i })).filter(d => (d.n + d.s).includes(S.q || '')).map(d => { const i = d.k; return { ...d, bg: i === S.cur ? 'var(--brand-tint)' : 'transparent', u: i === S.cur ? '' : d.u, ub: d.m ? 'var(--divider)' : 'var(--danger)', uc: d.m ? 'var(--ink-label)' : 'var(--ink-on-brand)', go: () => this.setState(s => ({ cur: i, draft: '', em: false, data: s.data.map((x, j) => j === i ? { ...x, u: '' } : x) })) }; }),
      em: !!S.em, face: () => this.setState({ em: !S.em }), faces: [...'😀😄😂😊😍😘🤔😴😭😅👍👏🙏💪🌹❤🎉🍺🍵🧧'].map(c => ({ c, go: () => this.setState({ draft: S.draft + c }) })), pic: () => this.push({ me: 1, p: PIC }), file: () => this.push({ me: 1, f: '元旦排班表.xlsx' }), hist: () => this.setState({ hq: S.hq == null ? '' : null }), hOpen: S.hq != null, hq: S.hq || '', onH: e => this.setState({ hq: e.target.value }), hits: S.hq ? c.l.filter(m => (m.x || '').includes(S.hq)).map(m => ({ x: m.x, w: m.me ? '我' : (m.w || c.n), t: m.t })) : [], hNone: !!S.hq && !c.l.some(m => (m.x || '').includes(S.hq)),
      msgs: c.l.map(m => ({ ...m, w: m.me ? '我' : (m.w || c.n), i: m.me ? A.koi : (m.i || c.i), dir: m.me ? 'row-reverse' : 'row', al: m.me ? 'flex-end' : 'flex-start', bg: m.me ? 'var(--bubble-self)' : 'var(--bubble-other)', r: m.me ? '15px 4px 15px 15px' : '4px 15px 15px 15px', rs: m.me ? '等对方领取' : '在手机上领取' })),
      draft: S.draft, onDraft: e => this.setState({ draft: e.target.value }), onKey: e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }, send,
      info: S.info, toggle: () => this.setState({ info: !S.info }), memT: c.g ? '群成员 ' + c.g + ' 人' : '聊天成员', mem: c.g ? MEM : [{ n: c.n.slice(0, 4), i: c.i }, { n: '我', i: A.koi }], sws: [q('mute', '消息免打扰'), q('top', '置顶聊天')],
      payOpen: S.pay > 0, step1: S.pay === 1, step2: S.pay === 2, payT: S.kind === 'rp' ? '发红包给' + c.n : '转账给' + c.n, amt: S.amt, amtF: v.toFixed(2), memo: S.memo, onAmt: e => this.setState({ amt: e.target.value.replace(/[^\d.]/g, '') }), onMemo: e => this.setState({ memo: e.target.value }),
      pay: () => this.setState({ pay: 1, kind: 'rp', memo: '元旦快乐' }), pay2: () => this.setState({ pay: 1, kind: 'tr', memo: '' }), closePay: () => this.setState({ pay: 0 }), next: () => v && this.setState({ pay: 2 }), back: () => this.setState({ pay: 1 }),
      paid: () => { this.push(S.kind === 'rp' ? { me: 1, rp: S.memo || '恭喜发财' } : { me: 1, x: '转账 ¥' + v.toFixed(2) + (S.memo ? '\n' + S.memo : '') }); this.setState({ pay: 0 }); } };
  }
}

Page.mount(Component);
