// 搜索：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const R = [[0, '../assets/avatars/sail.svg', '老周', '', '', 'FriendCard.html'], [0, '../assets/avatars/cat.svg', '林晓雨', '', '', 'FriendCard.html'], [0, '../assets/avatars/lotus.svg', '妈妈', '', '', 'FriendCard.html'], [0, '../assets/avatars/orchid.svg', '苏念', '', '', 'FriendCard.html'], [0, '../assets/avatars/tea.svg', '何师傅', '空调维修', '', 'FriendCard.html'], [1, '../assets/avatars/sail.svg', '周末徒步群', '包含：老周、陈立', '', 'Group.html'], [1, '../assets/avatars/mountain.svg', '相亲相爱一家人', '包含：爸爸、妈妈、姑姑', '', 'Group.html'], [2, '../assets/avatars/cat.svg', '林晓雨', '周六一起去徒步吗？', '09:48', 'Chat.html'], [2, '../assets/avatars/mountain.svg', '爸爸', '下周三去接你姑姑', '12月24日', 'Chat.html'], [2, '../assets/avatars/lotus.svg', '妈妈', '清蒸还是红烧？', '09:40', 'Chat.html'], [2, '../assets/avatars/tea.svg', '何师傅', '我周日上门，您在家吗', '12月20日', 'Chat.html'], [3, '../assets/avatars/moon.svg', '周报模板.docx', '', '12月20日', 'FileView.html'], [3, '../assets/avatars/moon.svg', '元旦排班表.xlsx', '', '08:35', 'FileView.html']];
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { t: 0, q: '周' }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const n = ['全部', '联系人', '群聊', '聊天记录', '文件'], q = S.q.trim();
    const cut = (s, p) => { const i = q ? s.indexOf(q) : -1; return { [p + 0]: i < 0 ? s : s.slice(0, i), [p + 1]: i < 0 ? '' : q, [p + 2]: i < 0 ? '' : s.slice(i + q.length) }; };
    const secs = n.slice(1).map((t, k) => ({ t, k, l: q ? R.filter(r => r[0] === k && (r[2] + (r[3] || '')).includes(q)).map(r => ({ i: r[1], ...cut(r[2], 'n'), ...cut(r[3] || '', 'x'), has: !!r[3], d: r[4] || '', h: r[5] })) : [] })).filter(s => s.l.length && (!S.t || S.t === s.k + 1));
    return { brand, q: S.q, onQ: e => this.setState({ q: e.target.value }), secs, none: !secs.length, tip: q ? '没有找到「' + q + '」' : '输入名字、群名或聊过的内容', tabs: n.map((t, i) => ({ t, c: S.t === i ? 'var(--brand-text)' : 'var(--ink-label)', b: S.t === i ? brand : 'transparent', go: () => this.setState({ t: i }) })) };
  }
}

Page.mount(Component);
