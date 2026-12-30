// 群成员：点成员打开菜单，按身份显示禁言时长、解除、移出。身份和「操作时权限变化」在演示面板切换
class Component extends ChatPage {
  constructor(p) { super(p); this.state.cur = p.c || 'family'; }
  arrive() {}
  view() { const c = this.c, k = c.k, q = (this.state.mq || '').trim(); return K.app({ title: '群成员（' + c.g + '）', back: 'GroupInfo.html?c=' + k, right: K.navLink('邀请', () => this.open('invite', { k })), body: this.memberList(k, Chats.members(k).filter(m => m.n.includes(q)), q) }); }
}
Page.mount(Component);
