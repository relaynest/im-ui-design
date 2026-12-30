// 通讯录：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
// 总数和在线数只算好友，搜索时不变；对方或后台不允许看时隐藏
const G = [...new Set(Chats.P.map(p => p.letter))].map(k => ({ k, p: Chats.P.filter(p => p.letter === k).map(p => ({ name: p.n, img: p.i, note: p.note, href: 'FriendCard.html?c=' + p.k })) }));
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { k: 'A' }; }
  demo() { const see = Page.mem.get('seeOn', true); return [['好友在线状态', [[true, '可以看'], [false, '不可见']], see, v => { Page.mem.set('seeOn', v); this.forceUpdate(); }]]; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    return { brand, total: Chats.P.length + ' 位好友' + (Page.mem.get('seeOn', true) ? '，' + Chats.P.filter(p => p.on).length + ' 人在线' : ''), box: el => { this.el = el; }, q: S.q || '', onQ: e => this.setState({ q: e.target.value }), groups: G.filter(g => !S.q || g.k === S.q.toUpperCase() || g.p.some(p => p.name.includes(S.q))).map(g => ({ k: g.k, p: g.p.filter(p => !S.q || g.k === S.q.toUpperCase() || p.name.includes(S.q)).map(p => p) })),
      letters: [...'ABCDEFGHJKLMNOPQRSTWXYZ#'].map(k => ({ k, color: S.k === k ? 'var(--danger-text)' : G.some(g => g.k === k) ? 'var(--ink)' : 'var(--ink-muted)', w: S.k === k ? 600 : 400, go: () => { this.setState({ k }); const s = this.el && this.el.querySelector('[data-k="' + k + '"]'); if (s) this.el.scrollTop = s.offsetTop; } })),
      tops: [{ label: '新的朋友', n: Friend.left() || '', h: 'NewFriends.html', d: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 20c.6-3.700 3.200-5.500 7-5.500M17 13v7M13.500 16.500h7' }, { label: '群聊', h: 'Group.html', d: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 19.500c.5-3.500 2.800-5.300 6.500-5.300s6 1.800 6.500 5.300M16 4.500a3.300 3.300 0 0 1 0 6.200M18 14.500c2 .7 3.200 2.300 3.500 5' }, { label: '分组', h: 'Tags.html', d: 'M3.500 4h8l9 9-7.500 7.500-9.500-9.500zM8 8.500h.01' }, { p: '', label: '服务号', h: 'Services.html', d: 'M4 10v4h3l7 4V6L7 10zM17.500 9.500c1.200 1.500 1.200 3.500 0 5' }] };
  }
}

Page.mount(Component);
