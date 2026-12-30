// 群设置：?c= 指定哪个群。免打扰、置顶、公告、成员都跟着这个群走
class Component extends ChatPage {
  constructor(p) { super(p); this.state.cur = p.c || 'family'; }
  arrive() {}
  view() {
    const c = this.c, k = c.k, M = Chats.members(k), role = Chats.role(k), url = f => f + '.html?c=' + k, sw = (x, t) => ({ t, sw: !!c[x], go: () => this.upd({ [x]: c[x] ? 0 : 1 }) }), adm = role !== 'member';
    return K.app({ title: '群设置（' + c.g + '）', back: Chats.url(c), body: [h('section.ci-ppl', {}, M.slice(0, 8).map(m => h('button', { type: 'button', onclick: () => this.open('member', { k, m }) }, K.img(m.i, 52), m.n)), h('button', { type: 'button', onclick: () => this.open('invite', { k }) }, h('i', {}, K.icon('plus', 22)), '添加'), adm && h('a', { href: url('Members') }, h('i', {}, K.icon('minus', 22)), '移出'), h('a.all', { href: url('Members') }, '查看全部 ' + c.g + ' 人')),
      K.cells([{ t: '查找聊天记录', go: () => this.open('history') }, { t: '照片、视频和文件', go: url('Media') }]),
      K.cells([{ t: '群名称', v: c.n, go: () => adm ? this.ask('nm', { title: '群名称', input: true, val: c.n, ph: '1 到 20 个字', ok: '保存', need: '请填写群名称', toast: '群名已改', fn: n => this.guard(k, () => this.upd({ n: n.trim().slice(0, 20) })) }) : this.say('只有群主和管理员能改') }, { t: '群公告', v: c.notice ? c.notice.slice(0, 9) + (c.notice.length > 9 ? '…' : '') : '没有', go: () => this.open('notice', { k }) }, { t: '群二维码', go: 'GroupQR.html' }, Friend.entry(this, k), { t: '群管理', v: '群主：' + Chats.owner(k).n, go: () => adm ? (location.href = url('GroupAdmin')) : this.say('只有群主和管理员能进入') }]),
      K.cells([sw('mute', '消息免打扰'), sw('top', '置顶聊天'), { t: '聊天背景', v: BG.find(b => b[0] === (c.bg || ''))[1], go: () => this.open('bg') }, { t: '我在本群的昵称', v: c.nick || '小宁', go: () => this.ask('nk', { title: '我在本群的昵称', input: true, val: c.nick || '小宁', ph: '只在这个群显示', ok: '保存', toast: '已保存', fn: nick => this.upd({ nick }) }) }]),
      K.btn('退出群聊', () => this.ask('out', { title: '退出「' + c.n + '」？', text: '只会通知群主，聊天记录会删除', ok: '退出', danger: true, fn: () => { this.upd({ gone: 1 }); location.href = 'Main.html'; } }), 'white', { class: 'red' })] });
  }
  jump(id) { location.href = Chats.url(this.c) + '&m=' + id; }
  get more_() { return { ...super.more_, bg: () => BgPick(this) }; }
}
Page.mount(Component);
