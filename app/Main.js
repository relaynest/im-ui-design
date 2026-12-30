// 消息列表：每个聊天都能打开，示例数据在 ../shared/chats.js。点开并看到最新消息后，未读才消失
const GROUP = { family: ['mountain', 'lotus', 'dog', 'koi'], hike: ['sail', 'moon', 'bamboo', 'persimmon'] };
const F = { '全部': () => true, '未读': c => c.u || c.mark, '@我': c => c.at, '群聊': c => c.g };
class Component extends Page {
  constructor(p) { super(p); this.state = { f: '全部', menu: false }; }
  demo() { return [['连接', Chats.NET, Chats.net(), v => { Page.mem.set('net', v); this.forceUpdate(); }], ['未读演示', [['', '恢复初始数据']], null, () => { Page.mem.reset(); this.forceUpdate(); }]]; }
  hold(c) {
    return e => {
      e.preventDefault(); const set = o => { Chats.set(c.k, o); this.forceUpdate(); }, un = c.u || c.mark;
      this.ask('row', { title: c.n, opts: [un ? '标为已读' : '标为未读', c.top ? '取消置顶' : '置顶', c.mute ? '取消免打扰' : '免打扰', '删除聊天'], red: ['删除聊天'], fn: v => v.includes('读') ? (un ? (Chats.read(c.k), this.forceUpdate()) : set({ mark: 1 })) : v.includes('置顶') ? set({ top: c.top ? 0 : 1 }) : v.includes('免打扰') ? set({ mute: c.mute ? 0 : 1 })
        : this.ask('del', { title: '删除和「' + c.n + '」的聊天？', text: '聊天记录会一起删除，找不回来', ok: '删除', danger: true, toast: '已删除', fn: () => set({ hide: 1 }) }) }); // 只删聊天，不是退群
    };
  }
  row(c) {
    const pic = c.g ? h('span.c-pic.four', {}, (GROUP[c.k] ? GROUP[c.k].map(Chats.av) : Chats.members(c.k).slice(0, 4).map(m => m.i)).map(src => h('img', { alt: '', src }))) : c.self ? h('span.c-pic.file', {}, K.icon('file-transfer', 24)) : h('img.c-pic', { alt: '', src: c.i });
    return h('a.c-row', { key: c.k, 'data-c': c.k, href: Chats.url(c), class: c.top ? 'top' : null, oncontextmenu: this.hold(c) }, pic,
      h('span.c-main', {}, h('span', {}, h('b', {}, c.n), c.mute ? K.icon('mute-bell', 15) : null, h('small', {}, c.time)), h('span', {}, c.draft ? h('em', {}, '[草稿]') : c.at ? h('em', {}, '[有人@我]') : null, h('span', {}, c.draft || c.text), c.u ? K.badge(c.u > 99 ? '99+' : c.u, c.mute) : c.mark ? h('i', { role: 'img', 'aria-label': '标为未读' }) : null)));
  }
  view() {
    const S = this.state, net = Chats.net(), L = Chats.list().filter(F[S.f]), menu = () => this.setState({ menu: !S.menu }), ic = 'a.m-ic';
    return [h('div.c-head', {}, h('h1', {}, '消息', net === 'sync' || net === 're' ? h('small', {}, net === 're' ? '重连中…' : '同步中…') : null), h('div', {}, h(ic, { href: 'Scan.html', 'aria-label': '扫一扫' }, K.icon('scan', 24)), h('button.m-ic', { type: 'button', 'aria-label': '更多操作', 'aria-expanded': S.menu, onclick: menu }, K.icon('plus-circle', 24)))),
      h('a.c-search', { href: 'Search.html' }, K.icon('search', 17), '搜索联系人、群聊、聊天记录'), net === 'off' && h('a.m-net.off', { href: 'NetLines.html', style: 'text-decoration:none;margin-top:8px' }, K.icon('wifi-off', 18), h('span', {}, '网络断开了，点这里检查线路'), K.icon('chevron-right', 16)),
      h('div.c-tabs', { role: 'tablist' }, Object.keys(F).map(f => h('button', { type: 'button', role: 'tab', 'aria-selected': f === S.f, onclick: () => this.setState({ f }) }, f))),
      h('div.c-list', {}, L.map(c => this.row(c)), !L.length && h('p', {}, '这里没有消息')),
      h('nav.k-tabs', { 'aria-label': '主导航' }, K.nav(this)),
      S.menu && h('button.c-mask', { type: 'button', 'aria-label': '关闭菜单', onclick: menu }), S.menu && h('div.c-menu', {}, [['发起群聊', 'NewGroup.html', 'chat-bubble'], ['添加朋友', 'AddFriend.html', 'user-add'], ['扫一扫', 'Scan.html', 'scan'], ['收付款', 'ReceiveCode.html', 'coin-yuan', 'wallet']].map(([t, u, i, f]) => h('a', { href: u, 'data-f': f || null }, K.icon(i, 22), t)))];
  }
}
Page.mount(Component);
