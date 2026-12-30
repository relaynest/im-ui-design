// 全局搜索：找所有聊天、联系人、群和文件。只找一个聊天里的内容，用聊天设置里的「查找聊天记录」。点结果会定位到原文
class Component extends Page {
  constructor(p) { super(p); this.state = { t: Page.mem.get('st', '全部'), q: p.q || Page.mem.get('sq', '周'), st: '' }; }
  demo() { return [['搜索结果', [['', '正常'], ['load', '加载中'], ['err', '加载失败']], this.state.st, st => this.setState({ st })]]; }
  /* 从结果点进去再返回：关键词、分类、滚动位置都还在 */
  componentDidMount() { const nav = (performance.getEntriesByType('navigation')[0] || {}).type; if ((this.props.back || nav === 'back_forward') && this.el) this.el.scrollTop = Page.mem.get('stop', 0); addEventListener('pagehide', () => Page.mem.set('stop', this.el ? this.el.scrollTop : 0)); }
  set(o) { this.setState(o); if ('q' in o) Page.mem.set('sq', o.q); if (o.t) Page.mem.set('st', o.t); }
  view() {
    const S = this.state, q = S.q.trim(), all = S.t === '全部', C = Chats.list(), hot = s => K.mark(s, q), sec = (t, l) => (all || S.t === t) && l.length ? K.cells(all && l.length > 4 ? l.slice(0, 4).concat({ t: h('span', { style: 'color:var(--brand-text)' }, '看全部 ' + l.length + ' 条'), go: () => this.set({ t }) }) : l, t) : null;
    const hit = f => C.flatMap(c => c.l.filter(m => f(m) && Chats.hits(m, q)).map(m => ({ t: c.n, s: hot(Chats.snip(m, q)), v: m.t, img: c.i, noArrow: 1, go: Chats.url(c) + '&from=s&m=' + m.id })));
    const L = q ? [sec('联系人', Chats.P.filter(p => (p.n + p.note + p.acc).includes(q)).map(p => ({ t: hot(p.n), s: p.note, img: p.i, noArrow: 1, go: 'FriendCard.html?from=s&c=' + p.k }))), sec('群聊', C.filter(c => c.g && (c.n + Chats.members(c.k).map(m => m.n)).includes(q)).map(c => { const w = Chats.members(c.k).filter(m => m.n.includes(q)).map(m => m.n); return { t: hot(c.n), s: w.length ? ['包含：', hot(w.join('、'))] : c.g + ' 人', img: c.i, noArrow: 1, go: Chats.url(c) + '&from=s' }; })), sec('聊天记录', hit(m => !m.file)), sec('文件', hit(m => m.file))].filter(Boolean) : [];
    return [h('header.sr-top', {}, K.search(S.q, q => this.set({ q }), '搜索'), h('a.k-link', { href: 'Main.html' }, '取消')), h('div.sr-tabs', {}, K.chips(['全部', '联系人', '群聊', '聊天记录', '文件'], S.t, t => this.set({ t }))),
      h('div.k-body.sr', { ref: el => { this.el = el; } }, S.st === 'load' ? K.busy('正在搜索') : S.st === 'err' ? K.state({ kind: 'bad', icon: 'wifi-off', t: '没加载出来', s: '请检查网络后重试', btns: K.btn('重试', () => { this.setState({ st: 'load' }); setTimeout(() => this.setState({ st: '' }), 600); }, 'tint') }) : !q ? K.state({ icon: 'search', t: '搜索', s: '输入名字、群名或聊过的内容' }) : L.length ? L : K.state({ icon: 'search', t: '没有找到「' + q + '」', s: '换个词试试' }))];
  }
}
Page.mount(Component);
