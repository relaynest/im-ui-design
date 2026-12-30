// 新的朋友：申请的规则在 ../shared/friend.js。通过群发来的申请，点同意时会再查一遍现在能不能加
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  demo() { return Friend.reqDemo(this); }
  view() {
    return K.app({ title: '新的朋友', back: 'Contacts.html', right: K.navLink('添加', 'AddFriend.html'), body: [Friend.reqList(this),
      K.cells(['zhang', 'he'].map(k => { const p = Chats.who(k); return { t: p.n, img: p.i, v: '已添加', go: 'FriendCard.html?c=' + k }; }), '以前的')] });
  }
}
Page.mount(Component);
