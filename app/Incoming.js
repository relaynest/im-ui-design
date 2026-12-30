// 来电：?c= 指定谁打来，?kind=voice 是语音。接听后进同一个人的通话页
class Component extends Page {
  constructor(p) { super(p); this.state = { st: 'in' }; }
  demo() { return [['状态', [['in', '来电'], ['miss', '对方已取消'], ['deny', '没有权限']], this.state.st, st => this.setState({ st })]]; }
  view() {
    const c = Chats.get(this.props.c || 'mom'), v = this.props.kind !== 'voice', S = this.state, chat = Chats.url(c), on = (t, ic, go, cls) => h(typeof go === 'string' ? 'a' : 'button', { ...(typeof go === 'string' ? { href: go } : { type: 'button', onclick: go }), class: cls }, h('i', {}, K.icon(ic, 32)), t);
    const T = { in: '邀请你' + (v ? '视频' : '语音') + '通话', miss: '对方已取消', deny: '需要允许使用' + (v ? '摄像头和麦克风' : '麦克风') }[S.st];
    return h('div.cl.in', {}, h('div.cl-who', {}, K.img(c.i, 132), h('h1', {}, c.n), h('span', { role: 'status' }, T), S.st === 'deny' && h('small', {}, '在系统设置里打开权限，对方可能还在等你')),
      S.st === 'in' ? [h('div.cl-quick', {}, h('button', { type: 'button', onclick: () => this.open('quick') }, '不方便接，回条消息')), h('div.cl-ctl', {}, on('挂断', 'hang-up', chat, 'red'), v && on('语音接听', 'phone-call', 'VoiceCall.html?st=on&c=' + c.k, 'dim'), on(v ? '视频接听' : '接听', v ? 'video' : 'phone-call', (v ? 'Call' : 'VoiceCall') + '.html?st=on&c=' + c.k, 'green'))]
        : h('div.cl-after', {}, S.st === 'deny' ? K.btn('去打开权限', () => this.setState({ st: 'in' })) : K.btn('打回去', (v ? 'Call' : 'VoiceCall') + '.html?c=' + c.k), K.btn('回到聊天', chat, 'white')));
  }
  layers = { quick() { const k = this.props.c || 'mom'; return K.menu(this, '回条消息', ['现在不方便，稍后打给你', '在开会，有事请留言', '马上到家了'].map(t => ({ t, go: () => { Chats.add(k, { text: t }); location.href = Chats.url(Chats.get(k)); } }))); } };
}
Page.mount(Component);
