// 大字版 · 联系人和选人：?do=video 打视频选人、voice 打电话选人、pay 转账选人；不带参数是联系人列表
const DO = { video: ['打视频给谁？', '打视频', 'video'], voice: ['打电话给谁？', '打电话', 'phone-call'], pay: ['转账给谁？', '转账', 'transfer'] };
class Component extends Page {
  constructor(p) { super(p); this.state = { do: p.do || '', who: '', q: '' }; }
  view() {
    if (this.state.do === 'pay' && !Feat.get('transfer')) return K.closedView('转账');
    const S = this.state, d = DO[S.do], c = S.who && Elder.get(S.who), to = k => (S.do === 'pay' ? 'ElderTransfer.html?c=' : 'ElderCall.html?kind=' + (S.do || 'voice') + '&c=') + k;
    if (c) return [Elder.nav(d ? d[1] : c.n, () => this.setState({ who: '' })), h('div.e-ask', {}, h('img', { src: c.i, alt: '' }), h('strong', {}, c.n), h('span', {}, d ? '确定' + (S.do === 'pay' ? '转账给' : '打给') + '这个人吗？' : '账号 ' + (c.acc || '服务号'))),
      h('div.e-foot', {}, d ? [Elder.btn('是，' + d[1], to(c.k), 'primary', d[2]), Elder.btn('不是，重新选', () => this.setState({ who: '' }), 'plain')] : [Elder.btn('发消息', 'ElderChat.html?c=' + c.k, 'primary', 'chat-bubble'), !c.org && h('div.e-two', {}, Elder.btn('打视频', 'ElderCall.html?kind=video&c=' + c.k, 'tint', 'video'), Elder.btn('打电话', 'ElderCall.html?kind=voice&c=' + c.k, 'tint', 'phone-call')), !c.org && Feat.get('transfer') && Elder.btn('转账', 'ElderTransfer.html?c=' + c.k, 'plain')])];
    const L = Elder.list().filter(x => !(d && x.org) && x.n.includes(S.q.trim()));
    return [d ? Elder.nav(d[0], 'Elder.html') : h('h1.e-title', {}, '联系人'), h('label.e-search', {}, K.icon('search', 26), h('input', { 'aria-label': '找人', placeholder: '找人', value: S.q, oninput: e => this.setState({ q: e.target.value }) })),
      h('div.e-list', {}, L.map(x => h('button.e-row', { type: 'button', key: x.k, 'data-c': x.k, onclick: () => this.setState({ who: x.k }) }, h('img', { alt: '', src: x.i }), h('b', {}, x.n))), !L.length && h('p.e-none', {}, '没有找到这个人')), !d && Elder.tabs('ElderContacts')];
  }
}
Page.mount(Component);
