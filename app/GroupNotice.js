// 群公告：?c= 指定哪个群。群主和管理员能改，也能提醒没看的人
class Component extends ChatPage {
  constructor(p) { super(p); this.state.cur = p.c || 'family'; }
  arrive() {}
  view() {
    const c = this.c, k = c.k, S = this.state, adm = Chats.role(k) !== 'member', bad = S.ned != null && S.ned.length > 500;
    return K.app({ title: '群公告', back: Chats.url(c), body: S.ned != null ? [K.form(K.field({ label: '公告', area: 7, value: S.ned, on: ned => this.setState({ ned }), ph: '最多 500 字', err: bad && '已超出 ' + (S.ned.length - 500) + ' 字' })), K.btn('发布', () => this.guard(k, () => { Chats.set(k, { notice: S.ned.trim() }); this.setState({ ned: null }); this.say('已发布，会提醒所有人'); }), 'primary', { disabled: !S.ned.trim() || bad }), K.btn('取消', () => this.setState({ ned: null }), 'white')]
      : [K.card(h('div.m-by', {}, K.img(Chats.members(k)[0].i, 42), h('span', {}, h('strong', {}, Chats.members(k)[0].n), h('small', {}, '12月27日 20:15'))), h('p', { style: 'margin:0;font-size:var(--txt-17);line-height:1.65;white-space:pre-wrap' }, c.notice || '还没有群公告')), adm && K.cells([{ t: '提醒没看的人', v: S.rm ? '已提醒' : '4 人没看', go: () => S.rm ? this.say('每条公告只能提醒一次') : this.ask('rm', { title: '提醒 4 位没看的人？', text: '每条公告只能提醒一次', ok: '提醒', toast: '已提醒', fn: () => this.setState({ rm: 1 }) }) }]), adm ? K.btn('修改公告', () => this.setState({ ned: c.notice || '' }), 'tint') : K.note('只有群主和管理员能修改公告。')] });
  }
}
Page.mount(Component);
