// 网页版聊天：外框在这里，消息在 ../shared/chat.js，付款在 ../shared/pay.js，示例数据在 ../shared/chats.js
const icb = (n, t, go, x = {}) => h(typeof go === 'string' ? 'a.w-ic' : 'button.w-ic', { ...(typeof go === 'string' ? { href: go } : { type: 'button', onclick: go }), 'aria-label': t, title: t, ...x }, K.icon(n, 22));
class Component extends ChatPage {
  constructor(p) {
    super(p);
    Object.assign(this.state, { cur: Chats.has(p.c) ? p.c : 'family', info: Page.size().w >= 1180, view: p.c || p.start ? 'chat' : 'list', q: '', st: '全部', wide: Page.size().w });
    addEventListener('resize', () => { const w = Page.size().w; if ((w >= 1180) !== (this.state.wide >= 1180)) this.setState({ info: w >= 1180 }); if (w !== this.state.wide) this.setState({ wide: w }); });
  }
  moved() { const k = this.key; super.moved(); this.setState({ cur: Chats.has(k) ? k : 'family' }); }
  get narrow() { return this.state.wide < 900; }
  componentDidMount() { super.componentDidMount(); if (this.props.start === 'pay') { Pay.open(this, { k: this.key, kind: 'rp' }); this.setState(s => (s.pay && s.pay.step === 'form' && !Acct.check('rp', 8800, 5) ? { pay: { ...s.pay, fen: 8800, luck: 1, step: 'confirm' } } : {})); } }
  seen() { if (!this.narrow || this.state.view === 'chat') super.seen(); }
  demo() { return super.demo().concat(Pay.demo(this)); }
  /* 打开一个聊天。从搜索结果点进来的（find）保留关键词和分类，返回时回到原来的位置；id 是要定位的那条消息 */
  go(k, find, id) { this.keepTop(); this.to = id || 0; this.setState(s => ({ cur: k, view: 'chat', em: false, multi: null, open: 0, q: find ? s.q : '' })); this.closeAll(); if (id) setTimeout(() => this.jump(id), 60); }
  keepTop() { if (this.ls && this.ls.isConnected) this.top = { q: this.state.q.trim(), t: this.state.st, y: this.ls.scrollTop }; }
  componentDidUpdate(p, s) {
    super.componentDidUpdate(p, s);
    if (this.ls !== this.lsWas) { this.lsWas = this.ls; const t = this.top; if (t && this.ls && t.q === this.state.q.trim() && t.t === this.state.st) this.ls.scrollTop = t.y; }
  }
  openPacket(m) { m.mine ? this.open('rp', { m }) : this.say('请在手机 App 里领取'); }
  pay(kind) { Pay.open(this, { k: this.key, kind }); }

  /* ----- 左侧会话列表和全局搜索 ----- */
  convo(c) {
    const on = c.k === this.key && !(this.narrow && this.state.view === 'list'), d = c.draft && !on, menu = e => {
      e.preventDefault(); const set = o => { Chats.set(c.k, o); this.forceUpdate(); };
      this.open('ctx', { x: e.clientX, y: e.clientY, l: [{ t: c.u || c.mark ? '标为已读' : '标为未读', go: () => c.u || c.mark ? (Chats.read(c.k), this.forceUpdate()) : set({ mark: 1 }) }, { t: c.top ? '取消置顶' : '置顶', go: () => set({ top: c.top ? 0 : 1 }) }, { t: c.mute ? '取消免打扰' : '消息免打扰', go: () => set({ mute: c.mute ? 0 : 1 }) },
        { t: '删除聊天', red: 1, go: () => this.ask('dc', { title: '删除和「' + c.n + '」的聊天？', text: '聊天记录会一起删除，找不回来', ok: '删除', danger: true, fn: () => { set({ hide: 1 }); if (c.k === this.key) this.go(Chats.list()[0].k); } }) }] });
    };
    return h('button.w-cv', { type: 'button', key: c.k, 'data-c': c.k, class: on ? 'on' : null, 'aria-current': on ? 'true' : null, onclick: () => this.go(c.k), oncontextmenu: menu }, h('img', { alt: '', src: c.i }),
      h('span', {}, h('span', {}, h('b', {}, c.n.split(' ')[0]), c.mute ? h('i', { title: '消息免打扰' }, K.icon('mute-bell', 15)) : null, h('small', {}, c.time)),
        h('span', {}, d ? h('em', {}, '[草稿]') : c.at ? h('em', {}, '[有人@我]') : null, h('span', {}, d ? c.draft : c.text), c.u ? K.badge(c.u > 99 ? '99+' : c.u, c.mute) : c.mark ? h('span.w-dot', { 'aria-label': '标为未读' }) : null)));
  }
  search() {
    const S = this.state, q = S.q.trim(), t = S.st, all = t === '全部', bad = Page.mem.get('hs', '') === 'err', sec = (n, l) => (all || t === n) && l.length ? K.cells(all ? l.slice(0, 4) : l, n) : null;
    if (bad) return K.state({ kind: 'bad', icon: 'wifi-off', t: '没加载出来', s: '请检查网络后重试', btns: K.btn('重试', () => { Page.mem.set('hs', ''); this.forceUpdate(); }, 'tint') });
    const chats = Chats.list(), sm = s => K.mark(s, q);
    const people = Chats.P.filter(p => (p.n + p.note + p.acc).includes(q)).map(p => ({ t: sm(p.n), s: p.note, img: p.i, size: 36, noArrow: 1, go: () => this.go(p.k, 1) }));
    const groups = chats.filter(c => c.g && c.n.includes(q)).map(c => ({ t: sm(c.n), s: c.g + ' 人', img: c.i, size: 36, noArrow: 1, go: () => this.go(c.k, 1) }));
    const hit = f => chats.flatMap(c => c.l.filter(m => f(m) && Chats.hits(m, q)).map(m => ({ t: c.n, s: sm(Chats.snip(m, q)), img: c.i, size: 36, noArrow: 1, go: () => this.go(c.k, 1, m.id) })));
    const L = [sec('联系人', people), sec('群聊', groups), sec('聊天记录', hit(m => !m.file)), sec('文件', hit(m => m.file))].filter(Boolean);
    return [K.chips(['全部', '联系人', '群聊', '聊天记录', '文件'], t, st => this.setState({ st })), L.length ? L : K.state({ icon: 'search', t: '没有找到「' + q + '」', s: '换个词试试' })];
  }
  left() {
    const S = this.state;
    return h('aside.w-side', { 'aria-label': '会话' }, h('div.w-top', {}, h('label.k-search', {}, K.icon('search', 18), h('input', { 'aria-label': '搜索联系人、群聊和聊天记录', value: S.q, placeholder: '搜索', oninput: e => this.setState({ q: e.target.value }) }), S.q && h('button', { type: 'button', 'aria-label': '清空', onclick: () => this.setState({ q: '' }) }, K.icon('close-small', 16))), icb('plus', '发起群聊', 'WebContacts.html?make=1')),
      h('div.w-list', { ref: el => { this.ls = el; }, class: S.q.trim() ? 'find' : null }, S.q.trim() ? this.search() : Chats.list().map(c => this.convo(c))));
  }
  /* ----- 右侧资料 ----- */
  info() {
    const c = this.c, L = c.g ? Chats.visible(c.k).slice(0, 8) : [{ n: c.n.split(' ')[0].slice(0, 4), i: c.i }, !c.self && { n: '我', i: Chats.av('koi') }].filter(Boolean);
    const sw = (k, t) => h('div.w-row', {}, h('span', {}, t), K.switch(c[k], () => this.upd({ [k]: c[k] ? 0 : 1 }), t)), row = (t, go) => h('button.w-row', { type: 'button', onclick: go }, h('span', {}, t), K.icon('chevron-right', 18));
    return [c.g && h('div', {}, h('h2', {}, '群公告'), h('button.w-notice', { type: 'button', onclick: () => this.open('notice', { k: c.k }) }, c.notice || '还没有群公告')),
      h('div', {}, h('h2', {}, c.g ? '群成员 ' + c.g + ' 人' : '聊天成员'), h('div.w-mem', {}, L.map(m => h(c.g ? 'button' : 'span', c.g ? { type: 'button', oncontextmenu: e => { e.preventDefault(); this.open('member', { k: c.k, m }); }, onclick: () => this.open('member', { k: c.k, m }) } : {}, h('img', { alt: '', src: m.i }), m.n)))),
      h('div.w-rows', {}, c.g && row('查看和管理成员', () => this.open('members', { k: c.k })), c.g && row('邀请好友', () => this.open('invite', { k: c.k })), c.g && Friend.granted('me') && row('批量添加群成员为好友', Friend.entry(this, c.k).go), sw('mute', '消息免打扰'), sw('top', '置顶聊天'), row('查找聊天记录', () => this.open('history')), row('图片和文件', () => { Chats.set(c.k, { hs: { ...(c.hs || { q: '' }), cat: '图片' } }); this.open('history'); }))];
  }
  get layers() { return { ...super.layers, ...Pay.layers, info: () => K.drawer(this, { title: '聊天资料', body: h('div.w-info', {}, this.info()) }) }; }

  /* ----- 中间聊天 ----- */
  input() {
    const S = this.state, c = this.c, no = this.blocked(), draft = c.draft || '', cfg = Pay.cfg();
    if (S.multi) return h('div.w-foot', {}, this.multiBar());
    if (no) return h('div.w-foot', {}, h('div.m-no', {}, K.icon('lock', 18), no));
    return h('div.w-foot', {}, h('div.w-tools', {}, icb('emoji', '表情', () => this.setState({ em: !S.em })), icb('image', '图片', () => this.media('photo')), icb('file', '文件', e => this.open('ctx', { x: e.clientX, y: e.clientY - 90, l: [{ t: '发送文件', go: () => this.media('file') }, { t: '发送大视频', go: () => this.media('video') }] })),
      !c.self && Feat.get('packet') && (!c.g || cfg.groupPacket) && icb('red-packet', '发红包', () => this.pay('rp'), { style: 'color:var(--danger-text)' }), !c.self && !c.g && Feat.get('transfer') && icb('transfer', '转账', () => this.pay('tr'))),
      S.em && h('div.w-faces', {}, ChatPage.FACES.map(f => h('button', { type: 'button', 'aria-label': f, onclick: () => this.upd({ draft: draft + f }) }, f))),
      c.quote && h('div.m-quoting', {}, h('span', {}, '引用 ' + c.quote), icb('close-small', '取消引用', () => this.upd({ quote: '' }))),
      h('textarea', { 'aria-label': '输入消息', value: draft, placeholder: '输入消息，也可以把文件拖到这里', oninput: e => this.upd({ draft: e.target.value }), onkeydown: e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); this.send(); } } }),
      h('div.w-send', {}, h('span', {}, '回车发送，Shift 加回车换行'), K.btn('发送', () => this.send())));
  }
  view() {
    const S = this.state, c = this.c, one = this.narrow, drop = e => { e.preventDefault(); this.setState({ drag: 0 }); if (!this.blocked()) this.media('file'); };
    const head = h('header.w-head', {}, one && icb('back', '返回会话列表', () => this.setState({ view: 'list' })), h('h1', {}, c.g ? c.n + '（' + c.g + '）' : c.n.split(' ')[0], c.g && Page.mem.get('seeOn', true) && h('small', {}, c.on + ' 人在线')), !c.self && icb('phone-call', '语音通话', () => this.call(false)), !c.self && icb('video', '视频通话', () => this.call(true)), icb('more-dots', '聊天资料', () => S.wide >= 1180 ? this.setState({ info: !S.info }) : this.open('info')));
    return [(!one || S.view === 'list') && this.left(),
      (!one || S.view === 'chat') && h('main.w-main', { key: 'main', class: S.drag ? 'drag' : null, ondragover: e => { e.preventDefault(); if (!S.drag) this.setState({ drag: 1 }); }, ondragleave: () => this.setState({ drag: 0 }), ondrop: drop }, head, this.heads(), h('div.m-list', { ref: el => { this.el = el; }, onscroll: () => this.seen() }, c.l.map(m => this.row(m)), !c.l.length && h('div.m-note', {}, '还没有聊过，打个招呼吧')), this.input()),
      !one && S.wide >= 1180 && S.info && h('aside.w-info', { 'aria-label': '聊天资料' }, this.info())];
  }
}
Page.mount(Component);
