// 通讯录：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const G = [
  { k: 'A', p: [{ name: '安然', img: '../assets/avatars/persimmon.svg', note: '大学同学' }] },
  { k: 'B', p: [{ name: '爸爸', img: '../assets/avatars/mountain.svg' }] },
  { k: 'C', p: [{ name: '陈立', img: '../assets/avatars/moon.svg', note: '同事' }] },
  { k: 'H', p: [{ name: '何师傅', img: '../assets/avatars/tea.svg', note: '空调维修' }] },
  { k: 'L', p: [{ name: '老周', img: '../assets/avatars/sail.svg', note: '徒步群' }, { name: '林晓雨', img: '../assets/avatars/cat.svg' }] },
  { k: 'M', p: [{ name: '妈妈', img: '../assets/avatars/lotus.svg' }] },
  { k: 'S', p: [{ name: '苏念', img: '../assets/avatars/orchid.svg' }] },
  { k: 'X', p: [{ name: '小杰', img: '../assets/avatars/dog.svg', note: '表弟' }] },
  { k: 'Z', p: [{ name: '张叔叔', img: '../assets/avatars/bamboo.svg', note: '三楼邻居' }] }
];
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { k: 'A' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = this.props.brand ?? '#27508C';
    return { brand, box: el => { this.el = el; }, q: S.q || '', onQ: e => this.setState({ q: e.target.value }), groups: G.filter(g => !S.q || g.k === S.q.toUpperCase() || g.p.some(p => p.name.includes(S.q))).map(g => ({ k: g.k, p: g.p.filter(p => !S.q || g.k === S.q.toUpperCase() || p.name.includes(S.q)).map(p => ({ note: '', ...p, href: p.name === '妈妈' ? 'Chat.html' : p.name === '林晓雨' ? 'FriendCard.html' : 'FriendCard.html' })) })),
      letters: [...'ABCDEFGHJKLMNOPQRSTWXYZ#'].map(k => ({ k, color: S.k === k ? '#C23B2A' : G.some(g => g.k === k) ? '#24231F' : '#767268', w: S.k === k ? 600 : 400, go: () => { this.setState({ k }); const s = this.el && this.el.querySelector('[data-k="' + k + '"]'); if (s) this.el.scrollTop = s.offsetTop; } })),
      tops: [{ label: '新的朋友', n: '2', h: 'NewFriends.html', d: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 20c.6-3.700 3.200-5.500 7-5.500M17 13v7M13.500 16.500h7' }, { label: '群聊', h: 'Group.html', d: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 19.500c.5-3.500 2.800-5.300 6.500-5.300s6 1.800 6.500 5.300M16 4.500a3.300 3.300 0 0 1 0 6.200M18 14.500c2 .7 3.200 2.300 3.500 5' }, { label: '标签', h: 'Tags.html', d: 'M3.500 4h8l9 9-7.500 7.500-9.500-9.500zM8 8.500h.01' }, { label: '服务号', h: 'Services.html', d: 'M4 10v4h3l7 4V6L7 10zM17.500 9.500c1.200 1.500 1.200 3.500 0 5' }] };
  }
}

Page.mount(Component);
