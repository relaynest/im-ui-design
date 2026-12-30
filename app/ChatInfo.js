// 聊天设置：?c= 指定跟谁的聊天。免打扰、置顶、背景都存在这个会话里（../shared/chats.js），不会影响别的聊天
class Component extends ChatPage {
  constructor(p) { super(p); this.state.cur = p.c || 'mom'; }
  demo() { return []; }
  arrive() {}
  view() {
    const c = this.c, sw = (k, t, d) => ({ t, sw: k in c ? !!c[k] : !!d, go: () => this.upd({ [k]: (k in c ? c[k] : d) ? 0 : 1 }) });
    return K.app({ title: '聊天设置', back: Chats.url(c), body: [h('section.ci-ppl', {}, h('a', { href: 'FriendCard.html?c=' + c.k }, K.img(c.i, 52), c.n.split(' ')[0]), !c.self && h('a', { href: 'NewGroup.html?with=' + c.k }, h('i', {}, K.icon('plus', 22)), '添加')),
      K.cells([{ t: '查找聊天记录', go: () => this.open('history') }, { t: '照片、视频和文件', go: 'Media.html?c=' + c.k }]), K.cells([sw('mute', '消息免打扰'), sw('top', '置顶聊天'), { ...sw('stt', '收到语音自动转文字', 1), pro: 1 }]),
      K.cells([{ t: '设置备注', v: c.n, go: 'Remark.html?c=' + c.k }, { t: '聊天背景', v: BG.find(b => b[0] === (c.bg || ''))[1], go: () => this.open('bg') }]),
      K.cells([{ t: '清空聊天记录', go: () => this.ask('clr', { title: '清空和' + c.n + '的聊天记录？', text: '清空后找不回来，对方的不受影响', ok: '清空', danger: true, toast: '已清空', fn: () => this.upd({ clear: Date.now() }) }) }, { t: '投诉', go: 'Report.html' }])] });
  }
  jump(id) { location.href = Chats.url(this.c) + '&m=' + id; }
  get more_() { return { ...super.more_, bg: () => BgPick(this) }; }
}
Page.mount(Component);
