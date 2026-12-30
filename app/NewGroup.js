// 选人：发起群聊，或邀请进群（?to=family）。最近新增的好友排在前面，已在群里的不能选，刷新后勾选还在
const SEL = Page.sample.of(Page.mem); // 勾选的人按示例品牌分开
class Component extends Page {
  constructor(p) { super(p); this.key = 'pick' + (p.to || ''); this.state = { sel: SEL.get(this.key, p.with ? [p.with] : []).filter(Chats.who), q: '' }; }
  demo() { return [['好友列表', [['', '正常'], ['load', '加载中'], ['err', '加载失败']], this.state.st || '', st => this.setState({ st })]]; }
  put(sel) { SEL.set(this.key, sel); this.setState({ sel }); }
  view() {
    const S = this.state, to = this.props.to && Chats.get(this.props.to), inG = to ? Chats.visible(to.k).map(m => m.p) : [], q = S.q.trim(), L = Chats.recent().filter(p => (p.n + p.note + p.acc).includes(q)), n = S.sel.length;
    const done = () => { SEL.set(this.key, undefined); if (to) { this.setState({ sel: [] }); this.say('已发出邀请，等群主同意'); } else if (n === 1) location.href = Chats.url(Chats.get(S.sel[0])); else location.href = 'Group.html?c=' + Chats.create(S.sel); };
    return K.app({ title: to ? '邀请进群' : '选择联系人', back: to ? 'GroupInfo.html?c=' + to.k : 'Main.html', right: K.navLink('刷新', () => { this.setState({ st: 'load' }); setTimeout(() => { this.setState({ st: '' }); this.say('已刷新，勾选还在'); }, 700); }),
      head: h('div.ng-bar', {}, S.sel.slice(-5).map(k => { const p = Chats.who(k); return h('button', { type: 'button', key: k, 'aria-label': '去掉 ' + p.n, onclick: () => this.put(S.sel.filter(x => x !== k)) }, K.img(p.i, 40)); }), h('input', { 'aria-label': '搜索', placeholder: '搜索', value: S.q, oninput: e => this.setState({ q: e.target.value }) })),
      body: S.st === 'load' ? K.busy('正在刷新') : S.st === 'err' ? K.state({ icon: 'wifi-off', kind: 'bad', t: '没加载出来', s: '请检查网络后重试', btns: K.btn('重试', () => this.setState({ st: '' }), 'tint') }) : [K.pickList(this, L, S.sel, sel => this.put(sel), k => inG.includes(k) ? '已在群里' : ''), to && K.note(Chats.hidden(to.k) ? '这个群隐藏了成员，已经在群里的人不会重复邀请。' : '已在群里的好友不能重复邀请。')],
      foot: K.btn(!n ? '先选人' : to ? '邀请 ' + n + ' 人' : n === 1 ? '发消息' : '建群（' + n + ' 人）', done, 'primary', { disabled: !n }) });
  }
}
Page.mount(Component);
