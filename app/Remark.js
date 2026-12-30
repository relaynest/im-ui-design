// 备注和分组：?c= 指定好友。分组和「好友分组」、网页版共用一份
class Component extends Page {
  constructor(p) { super(p); this.k = Chats.who(p.c) ? p.c : 'lin'; const c = Chats.get(this.k); this.state = { n: c.n, tel: c.tel || '', d: c.desc || '', tags: Tags.of(this.k), e: '' }; }
  back() { return this.props.from === 'card' ? 'FriendCard.html?c=' + this.k : 'ChatInfo.html?c=' + this.k; }
  save() {
    const S = this.state, n = S.n.trim(), has = Tags.of(this.k);
    if (n.length > 20) return this.setState({ e: '备注名最多 20 个字' });
    Chats.set(this.k, { n: n || Chats.who(this.k).n, tel: S.tel.trim(), desc: S.d.trim() });
    Tags.all().forEach(t => has.includes(t) !== S.tags.includes(t) && Tags.toggle(this.k, t)); location.href = this.back();
  }
  view() {
    const S = this.state;
    return K.app({ title: '备注和分组', back: this.back(), right: K.navLink('保存', () => this.save()), body: [
      K.form(K.field({ label: '备注名', value: S.n, ph: '不填就显示对方的昵称', err: S.e, on: n => this.setState({ n, e: '' }) }), K.field({ label: '电话', value: S.tel, ph: '选填', type: 'tel', on: tel => this.setState({ tel }) }), K.field({ label: '描述', value: S.d, ph: '比如怎么认识的', on: d => this.setState({ d }) })),
      K.cells(Tags.all().map(t => ({ t, sel: S.tags.includes(t), go: () => this.setState({ tags: S.tags.includes(t) ? S.tags.filter(x => x !== t) : S.tags.concat(t) }) })), '分组', '备注和分组只有你自己能看到。'), K.btn('管理分组', 'Tags.html', 'text')] });
  }
}
Page.mount(Component);
