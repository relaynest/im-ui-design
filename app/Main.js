// 消息：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const B = '../assets/avatars/';
const A = {
  lotus: B + 'lotus.svg', mountain: B + 'mountain.svg',
  cat: B + 'cat.svg', persimmon: B + 'persimmon.svg',
  tea: B + 'tea.svg', moon: B + 'moon.svg',
  sail: B + 'sail.svg', dog: B + 'dog.svg',
  bamboo: B + 'bamboo.svg', koi: B + 'koi.svg',
  orchid: B + 'orchid.svg'
};
const ROWS = [
  { name: '妈妈', text: '[语音] 6″', time: '10:24', n: 2, img: A.lotus, pin: 1, href: 'Chat.html' },
  { name: '相亲相爱一家人', tag: '[有人@我]', text: '爸爸：元旦几点到家？', time: '10:12', n: 5, group: [A.mountain, A.lotus, A.dog, A.koi], pin: 1, at: 1, href: 'Group.html' },
  { name: '林晓雨', text: '好，那就南门见', time: '09:50', img: A.cat },
  { name: '周末徒步群', text: '老周：明早八点东门集合', time: '09:36', n: 28, muted: 1, group: [A.sail, A.moon, A.bamboo, A.persimmon] },
  { name: '苏念', tag: '[草稿]', text: '上次的照片我整理好了', time: '09:18', img: A.orchid },
  { name: '文件传输助手', text: '[文件] 元旦排班表.xlsx', time: '08:35', file: 1 },
  { name: '何师傅 空调维修', text: '[转账] 已收款', time: '昨天', n: 1, img: A.tea },
  { name: '陈立', text: '[图片]', time: '昨天', img: A.moon },
  { name: '老周', text: '装备清单发你了', time: '星期六', img: A.sail }
];
const ACTS = {};
class Component extends Page {
  constructor(p) { super(p); this.state = { f: '全部', menu: false, rows: ROWS }; }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S0 = this.state, up = (n, c) => this.setState(s => ({ rows: s.rows.map(r => r.name === n ? { ...r, ...c } : r) }));
    const f = this.state.f, brand = 'var(--brand)';
    const ok = { '全部': () => true, '未读': r => r.n, '@我': r => r.at, '群聊': r => r.group };
    return {
      brand, menu: this.state.menu,
      toggleMenu: () => this.setState({ menu: !this.state.menu }),
      filters: Object.keys(ok).map(label => ({ label, weight: label === f ? 600 : 400, color: label === f ? 'var(--brand-text)' : 'var(--ink-muted)', pick: () => this.setState({ f: label }) })),
      none: !S0.rows.some(ok[f]), total: String(S0.rows.reduce((a, r) => a + (r.muted ? 0 : r.n || 0), 0) || ''), rows: S0.rows.filter(ok[f]).map(r => ({ ...r, link: r.href || '', plain: !r.href,
        tap: () => { up(r.name, { n: 0 }); this.say('示例里只做了前两个聊天，其他聊天版式一样'); },
        hold: e => { if (e && e.preventDefault) e.preventDefault(); this.ask('row', { title: r.name, opts: [r.n ? '标为已读' : '标为未读', r.pin ? '取消置顶' : '置顶', r.muted ? '取消免打扰' : '免打扰', '删除聊天'], red: ['删除聊天'], fn: v => v.includes('读') ? up(r.name, { n: r.n ? 0 : 1 }) : v.includes('置顶') ? this.setState(s => { const x = { ...r, pin: r.pin ? 0 : 1 }, o = s.rows.filter(y => y.name !== r.name); return { rows: x.pin ? [x, ...o] : [...o.filter(y => y.pin), x, ...o.filter(y => !y.pin)] }; }) : v.includes('免打扰') ? up(r.name, { muted: r.muted ? 0 : 1 }) : this.ask('del', { title: '删除和「' + r.name + '」的聊天？', text: '聊天记录会一起删除，找不回来', ok: '删除', danger: true, toast: '已删除', fn: () => this.setState(s => ({ rows: s.rows.filter(y => y.name !== r.name) })) }) }); }, bg: r.pin ? 'var(--surface-page)' : 'var(--surface-bar)', badge: r.n ? String(r.n) : '', badgeBg: r.muted ? 'var(--divider)' : 'var(--danger)', badgeFg: r.muted ? 'var(--ink-label)' : 'var(--ink-on-brand)' })),
      actions: [
        { label: '发起群聊', h: 'NewGroup.html', d: 'M12 4c-5 0-8.500 3-8.500 7 0 2.200 1.100 4 3 5.300L6 20l3.700-1.700c.7.100 1.500.200 2.300.200 5 0 8.500-3.300 8.500-7.500S17 4 12 4z' },
        { label: '添加朋友', h: 'AddFriend.html', d: 'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 20c.6-3.700 3.200-5.500 7-5.500M17 13v7M13.500 16.500h7' },
        { label: '扫一扫', h: 'Scan.html', d: 'M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 12h10' },
        { label: '收付款', h: 'PayCode.html', d: 'M4 6h16v12H4zM9 9l3 3.500L15 9M12 12.500V16M9.500 13h5' }
      ]
    };
  }
}

Page.mount(Component);
