// 好友分组：新建、改名、删除、加减成员。一个好友可以在多个分组里，删掉分组不会删好友
class Component extends Page {
  constructor(p) { super(p); this.state = { cur: p.t || '' }; }
  name(t, val, fn) { this.ask('nm', { title: t, input: true, val, ph: '分组名称，最多 10 个字', ok: '保存', need: '请填写分组名称', toast: '已保存', bad: v => (v.slice(0, 10) !== val && Tags.all().includes(v.slice(0, 10)) ? '已经有这个分组了' : ''), fn: v => { fn(v.trim().slice(0, 10)); this.forceUpdate(); } }); }
  view() {
    const g = Tags.get(), t = this.state.cur;
    if (!t || !g[t]) return K.app({ title: '好友分组', back: 'Contacts.html', right: K.navLink('新建分组', () => this.name('新建分组', '', v => Tags.put({ ...g, [v]: [] }))), body: [Tags.all().length ? K.cells(Tags.all().map(k => ({ t: k, s: g[k].map(x => Chats.who(x).n).join('、') || '还没有人', v: g[k].length + ' 人', go: () => this.setState({ cur: k }) }))) : K.state({ icon: 'group', t: '还没有分组' }), K.note('分组只有你自己看得到。')] });
    return K.app({ title: t, back: () => this.setState({ cur: '' }), right: K.navLink('改名', () => this.name('改名', t, v => { Tags.rename(t, v); this.setState({ cur: v }); })), body: [K.btn('添加好友', () => { this.setState({ sel: g[t], q: '' }); this.open('pick'); }, 'tint'),
      g[t].length ? K.cells(g[t].map(k => { const p = Chats.who(k); return { t: p.n, s: p.note, img: p.i, go: 'FriendCard.html?c=' + k }; })) : K.state({ icon: 'group', t: '这个分组还没有人' }), K.btn('删除分组', () => this.ask('d', { title: '删除「' + t + '」分组？', text: '只删分组，好友还在', ok: '删除', danger: true, toast: '已删除', fn: () => { Tags.drop(t); this.setState({ cur: '' }); } }), 'white', { class: 'red' })] });
  }
  layers = { pick() { const S = this.state, L = Chats.recent().filter(p => (p.n + p.note).includes((S.q || '').trim())); return K.drawer(this, { title: '选择好友', body: [K.search(S.q || '', q => this.setState({ q }), '搜好友'), K.pickList(this, L, S.sel, sel => this.setState({ sel }))], foot: K.btn('保存（' + S.sel.length + ' 人）', () => { Tags.put({ ...Tags.get(), [S.cur]: S.sel }); this.close(); this.say('已保存'); }) }); } };
}
Page.mount(Component);
