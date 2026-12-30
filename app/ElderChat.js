// 大字版 · 聊天：?c=gu 指定跟谁聊。读给我听、语音输入是演示，还没有接入真实能力
class Component extends Page {
  constructor(p) { super(p); this.state = { k: p.c || 'son', p: 0, ty: false }; }
  componentDidMount() { this.down(); if (Elder.get(this.state.k).u) { Elder.set(this.state.k, { u: 0 }); } }
  componentDidUpdate() { const n = Elder.get(this.state.k).l.length; if (n !== this.n) { this.n = n; this.down(); } }
  down() { if (this.el) this.el.scrollTop = this.el.scrollHeight; }
  view() {
    const S = this.state, c = Elder.get(S.k), v = c.draft || '', set = o => { Elder.set(c.k, o); this.forceUpdate(); }, add = m => { Elder.add(c.k, m); this.forceUpdate(); };
    const send = () => { if (v.trim()) { Elder.set(c.k, { draft: '' }); add({ x: v.trim() }); } }, demo = () => K.tag('演示', 'none');
    return [Elder.nav(c.n, 'Elder.html', c.org ? null : h('a.e-call', { href: 'ElderCall.html?kind=video&c=' + c.k }, K.icon('video', 24), '视频')),
      h('div.e-msgs', { ref: el => { this.el = el; } }, h('div.e-time', {}, c.t.includes(':') ? '今天上午' : c.t), c.l.map(m => h('div.e-m', { key: m.id, class: m.me ? 'me' : null }, m.p ? h('img', { src: m.p, alt: '河边的石桥' }) : m.tr ? h('a.e-tr', { href: m.me ? '#' : 'ElderTransfer.html?view=1&c=' + c.k }, K.icon('transfer', 30), h('span', {}, h('b', {}, K.yuan(m.tr) + ' 元'), h('small', {}, m.me ? '转给' + c.n : c.n + '转给你，已收款'))) : h('div', {}, m.x),
        !m.me && m.x && h('button.e-read', { type: 'button', onclick: () => this.setState({ p: S.p === m.id ? 0 : m.id }) }, K.icon('speaker', 24), S.p === m.id ? '停止朗读' : '读给我听', demo())))),
      h('footer.e-foot', {}, S.ty ? h('div.e-type', {}, h('input', { 'aria-label': '输入消息', value: v, placeholder: '输入消息', oninput: e => set({ draft: e.target.value }), onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) send(); } }), Elder.btn('发送', send))
        : h('button.e-hold', { type: 'button', class: S.rec ? 'on' : null, onpointerdown: () => this.setState({ rec: true }), onpointerup: () => { if (S.rec) { this.setState({ rec: false }); add({ x: '语音 3 秒' }); } } }, K.icon('mic', 32), S.rec ? '松开发送' : '按住 说话'),
        h('div.e-two', {}, Elder.btn(S.ty ? '说话' : '打字', () => this.setState({ ty: !S.ty }), 'plain'), Elder.btn('发照片', () => add({ p: '../assets/illustrations/bridge-willow.svg' }), 'plain')))];
  }
}
Page.mount(Component);
