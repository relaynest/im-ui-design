// 大字版 · 通话：?kind=video 或 voice，?c= 指定跟谁通话
class Component extends Page {
  constructor(p) { super(p); this.state = { st: 'ring', spk: true }; }
  again_() { clearTimeout(this.t); this.componentDidMount(); }
  componentDidMount() { this.t = setTimeout(() => this.state.st === 'ring' && this.setState({ st: 'on' }), 2500); }
  componentWillUnmount() { clearTimeout(this.t); }
  demo() { return [['状态', [['ring', '呼叫中'], ['on', '通话中'], ['busy', '忙线'], ['miss', '没人接'], ['net', '网络断开'], ['deny', '没有权限'], ['end', '结束']], this.state.st, st => { clearTimeout(this.t); this.setState({ st }); }]]; }
  view() {
    const S = this.state, v = this.props.kind === 'video', c = Elder.get(this.props.c || 'son'), T = { ring: '正在呼叫…', on: '通话中', busy: '对方正忙，等会儿再打', miss: '没有人接', net: '网络断开了，正在重连…', deny: v ? '需要允许使用摄像头' : '需要允许使用麦克风', end: '通话结束' }[S.st], over = ['busy', 'miss', 'end', 'deny'].includes(S.st), back = 'ElderChat.html?c=' + c.k;
    return h('div.e-callp', {}, h('img', { src: c.i, alt: '' }), h('strong', {}, c.n), h('span', { role: 'status' }, T), S.st === 'deny' && h('small', {}, '点下面的按钮，在弹出的窗口里选「允许」'), h('span.k-grow'),
      over ? h('div.e-foot', { style: 'background:none;border:0;align-self:stretch' }, S.st === 'deny' ? Elder.btn('去允许', () => this.setState({ st: 'ring' })) : Elder.btn('再打一次', () => { this.setState({ st: 'ring' }); this.componentDidMount(); }), Elder.btn('回到聊天', back, 'plain')) : h('div.e-cb', {}, h('button', { type: 'button', 'aria-pressed': S.spk, onclick: () => this.setState({ spk: !S.spk }) }, h('i', { class: S.spk ? 'on' : null }, K.icon('speaker', 36)), S.spk ? '声音大' : '听筒'), h('button', { type: 'button', onclick: () => { clearTimeout(this.t); this.setState({ st: 'end' }); } }, h('i.red', {}, K.icon('hang-up-large', 40)), '挂断')));
  }
}
Page.mount(Component);
