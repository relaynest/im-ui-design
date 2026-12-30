// 联系人资料：?c= 指定是谁。发消息、通话、备注都是同一个人
class Component extends Page {
  constructor(p) { super(p); this.k = p.c || 'lin'; this.state = {}; }
  view() {
    const k = this.k, p = Chats.who(k) || Chats.who('lin'), c = Chats.get(k), nick = { lin: '晓雨不下雨', mom: '荷塘月色' }[k], g = Object.keys(Chats.M).filter(x => Chats.M[x].some(m => m.p === k)).map(x => Chats.get(x).n), f = Page.mem.get('fr', {})[k] || {}, tags = Tags.of(k), sw = (x, t, d) => ({ t, sw: x in f ? !!f[x] : !!d, go: () => { Page.mem.set('fr', { ...Page.mem.get('fr', {}), [k]: { ...f, [x]: (x in f ? f[x] : d) ? 0 : 1 } }); this.forceUpdate(); } });
    const act = (t, i, href, on) => h('a', { href, class: on ? 'on' : null }, K.icon(i, 24), t);
    return [K.navbar('', this.props.from === 'chat' ? Chats.url(c) : 'Contacts.html', K.navLink('更多', () => this.ask('m', { title: p.n, opts: ['推荐给朋友', '投诉', '删除好友'], red: ['删除好友'], fn: v => v === '推荐给朋友' ? (location.href = 'Forward.html?who=' + k) : v === '投诉' ? (location.href = 'Report.html') : this.ask('d', { title: '删除 ' + p.n + '？', text: '聊天记录会一起删除，对方不会收到通知', ok: '删除', danger: true, toast: '已删除', fn: () => Chats.set(k, { gone: 1 }) }) }))),
      h('div.k-body', {}, h('div.fc-top', {}, K.img(p.i, 76), h('div', {}, h('h2', {}, p.n), nick && h('span', {}, '昵称：' + nick), h('span', {}, '账号：' + p.acc))),
        h('div.fc-act', {}, act('发消息', 'chat-bubble', Chats.url(c), 1), act('语音通话', 'phone-call', 'VoiceCall.html?c=' + k), act('视频通话', 'video', 'Call.html?c=' + k)),
        K.cells([{ t: '备注和分组', v: tags.join('、') || p.note || '未设置', go: () => this.open('tag') }, { t: '共同的群', v: g.length + ' 个', go: () => this.ask('g', { title: '共同的群', text: g.join('、') || '没有共同的群', info: true }) }, { t: '来自', v: '群聊添加', go: () => this.ask('s', { title: '怎么认识的', text: p.added + ' 天前添加', info: true }) }]),
        K.cells([{ t: 'TA 的动态', right: h('img', { src: '../assets/illustrations/bridge-willow.svg', alt: '', style: 'width:82px;height:56px;border-radius:8px;object-fit:cover' }), go: 'Moments.html' }]), K.cells([sw('star', '星标朋友', k === 'lin'), sw('hide', '不让 TA 看我的动态'), sw('block', '加入黑名单')]))];
  }
  layers = { tag() { const on = Tags.of(this.k); return K.sheet(this, { title: '分组', body: [K.cells(Tags.all().map(t => ({ t, sel: on.includes(t), go: () => { Tags.toggle(this.k, t); this.forceUpdate(); } }))), K.btn('管理分组', 'Tags.html', 'text')], foot: K.btn('完成', () => this.close()) }); } };
}
Page.mount(Component);
