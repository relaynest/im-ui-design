/*
 * 通话页：App 和网页版共用。?c= 指定跟谁通话（单聊或群），通话对象和聊天对象一定是同一个。
 * 状态：ring 呼叫中 / on 通话中 / net 断线重连 / busy 忙线 / miss 没人接 / deny 没有麦克风、摄像头权限 / end 已结束
 */
(function () {
  const APP = Page.inApp, FULL = ['busy', 'miss', 'deny', 'end'];
  class CallPage extends Page {
    get centerDialog() { return !APP; }
    constructor(p, video, def) {
      super(p); const c = Chats.get(p.c || def);
      this.video = video; this.c = c;
      this.state = { st: p.st || (p.c ? 'ring' : 'on'), mic: true, spk: true, cam: true, scr: false, sec: p.c ? 0 : video ? 206 : 102, who: c.g ? Page.mem.get('callWith', null) : null };
    }
    componentDidMount() { this.tick = setInterval(() => { if (this.state.st === 'on') this.setState(s => ({ sec: s.sec + 1 })); }, 1000); this.ring(); }
    componentWillUnmount() { super.componentWillUnmount(); clearInterval(this.tick); clearTimeout(this.wait); }
    again_() { this.ring(); }
    ring() { clearTimeout(this.wait); if (this.state.st === 'ring') this.wait = setTimeout(() => this.state.st === 'ring' && this.setState({ st: 'on', sec: 0 }), 2500); }
    demo() { return [['通话状态', [['ring', '呼叫中'], ['on', '通话中'], ['net', '网络中断'], ['busy', '忙线'], ['miss', '没人接'], ['deny', '没有权限'], ['end', '已结束']], this.state.st, st => { clearTimeout(this.wait); this.setState({ st }); }]]; }
    get back() { return APP ? Chats.url(this.c) : 'WebChat.html?c=' + this.c.k; }
    get time() { const s = this.state.sec, z = n => String(n).padStart(2, '0'); return z(Math.floor(s / 60)) + ':' + z(s % 60); }
    get text() { const dev = this.video ? '摄像头和麦克风' : '麦克风'; return { ring: '正在呼叫…', on: this.time, net: '网络中断，正在重新连接…', busy: '对方正在通话中', miss: '对方没有接听', deny: '需要允许使用' + dev, end: '通话结束，时长 ' + this.time }[this.state.st]; }
    get tip() { return { busy: '可以等会儿再打，或者留言', miss: '已经给对方留下未接来电', deny: APP ? '在系统设置里打开权限后，再回来重试' : '点浏览器地址栏左边的图标，选择「允许」，再重试' }[this.state.st]; }
    end() { clearTimeout(this.wait); const s = this.state.st; if (s === 'ring') location.href = this.back; else this.setState({ st: 'end' }); }
    people() { const M = Chats.visible(this.c.k), w = this.state.who; return M.filter(m => m.p !== 'me' && (w ? w.includes(m.n) : M.indexOf(m) < 6)).concat({ n: '我', i: '../assets/avatars/koi.svg', me: 1 }); }
    ctl(k, a, b, icon, off) { const on = this.state[k]; return h('button', { type: 'button', 'aria-pressed': !on, class: on ? null : 'off', onclick: () => this.setState({ [k]: !on }) }, h('i', {}, K.icon(on ? icon : off || icon, APP ? 28 : 25)), on ? a : b); }
    after() { const s = this.state.st, L = [s === 'deny' ? ['重试', () => { this.setState({ st: 'ring' }); setTimeout(() => this.ring()); }] : ['再打一次', () => { this.setState({ st: 'ring' }); setTimeout(() => this.ring()); }]]; return h('div.cl-after', {}, L.map(([t, f]) => K.btn(t, f)), K.btn('回到聊天', this.back, 'white')); }
    tiles() { const s = this.state; return h('div.cl-grid', {}, this.people().map((m, i) => h('div', { key: m.n, class: s.st === 'on' && i === 0 ? 'talk' : null }, K.img(m.i, APP ? 72 : 116), h('span', {}, K.icon(m.me ? (s.mic ? 'mic' : 'mic-off') : i % 3 === 2 ? 'mic-off' : 'mic', 16), m.n, s.st === 'ring' && !m.me ? '（呼叫中）' : m.me && this.video && !s.cam ? '（摄像头已关）' : '')))); }
    inviteLayer() { const S = this.state, now = this.people().map(m => m.n), sel = S.sel || [], L = Chats.visible(this.c.k).filter(m => !now.includes(m.n) && m.p !== 'me'); return K.drawer(this, { title: '邀请加入通话', body: L.length ? K.cells(L.map(m => ({ t: m.n, img: m.i, sel: sel.includes(m.n), go: () => this.setState({ sel: sel.includes(m.n) ? sel.filter(x => x !== m.n) : sel.concat(m.n) }) }))) : K.state({ icon: 'group', t: Chats.hidden(this.c.k) ? '没有可以邀请的人' : '群成员都在通话里', s: Chats.hidden(this.c.k) ? '这个群隐藏了成员，只能邀请群主和管理员。' : '' }), foot: K.btn(sel.length ? '邀请 ' + sel.length + ' 人' : '先选人', () => { this.setState({ who: now.filter(n => n !== '我').concat(sel), sel: [] }); this.close(); }, 'primary', { disabled: !sel.length }) }); }
    layers = { invite() { return this.inviteLayer(); } };
    view() {
      const S = this.state, c = this.c, V = this.video, over = FULL.includes(S.st), mom = V && c.k === 'mom' && S.st === 'on', g = !!c.g;
      const head = h('div.cl-who', {}, K.img(c.i, APP ? 132 : 140), h('h1', {}, c.n), h('span', { role: 'status' }, this.text), this.tip && h('small', {}, this.tip));
      if (APP) return h('div.cl', { class: mom ? 'scene' : null }, mom && h('img.cl-bg', { src: '../assets/illustrations/call-scene.svg', alt: '妈妈的画面' }),
        h('div.cl-top', {}, h('a', { href: this.back, 'aria-label': '缩小窗口，返回聊天' }, K.icon('minimize', 22)), mom && S.cam && h('img', { src: '../assets/illustrations/call-self-portrait.svg', alt: '我的画面' }), g && !over && h('button', { type: 'button', 'aria-label': '邀请', onclick: () => this.open('invite') }, K.icon('user-add', 22))),
        g && !over ? [h('div.cl-line', { role: 'status' }, h('strong', {}, c.n), this.text), this.tiles()] : mom ? h('span.k-grow') : head,
        over ? this.after() : h('div.cl-pad', {}, mom && h('div.cl-line', {}, h('strong', {}, c.n), this.text), h('div.cl-ctl', {}, this.ctl('mic', '麦克风', '已静音', 'mic', 'mic-off'), !V && h('button.red', { type: 'button', onclick: () => this.end() }, h('i', {}, K.icon('hang-up', 32)), '挂断'), this.ctl('spk', '扬声器', '听筒', 'speaker'), V && this.ctl('cam', '摄像头', '已关闭', 'video'), V && h('button', { type: 'button', onclick: () => this.say('已切换摄像头') }, h('i', {}, K.icon('camera-switch', 28)), '翻转')), V && h('button.cl-end', { type: 'button', onclick: () => this.end() }, K.icon('hang-up', 24), '挂断')));
      return h('div.cl', {}, h('header.cl-top', {}, h('a', { href: this.back }, '返回聊天'), g && h('strong', {}, c.n), g && !over && h('span', { role: 'status' }, this.text)), g && !over ? this.tiles() : head,
        over ? this.after() : h('div.cl-ctl', {}, this.ctl('mic', '麦克风', '已静音', 'mic', 'mic-off'), V ? this.ctl('cam', '摄像头', '已关闭', 'video') : this.ctl('spk', '扬声器', '听筒', 'speaker'), V && h('button', { type: 'button', onclick: () => { this.setState({ scr: !S.scr }); this.say(S.scr ? '已停止共享' : '正在共享屏幕'); }, class: S.scr ? 'off' : null }, h('i', {}, K.icon('screen-share', 25)), S.scr ? '停止共享' : '共享屏幕'), !V && !g && h('a', { href: 'WebCall.html?c=' + c.k }, h('i', {}, K.icon('video', 25)), '转视频'), g && h('button', { type: 'button', onclick: () => this.open('invite') }, h('i', {}, K.icon('user-add', 25)), '邀请'), h('button.red', { type: 'button', onclick: () => this.end() }, h('i', {}, K.icon('hang-up', 28)), g ? '离开' : '挂断')));
    }
  }
  window.CallPage = CallPage;
})();
