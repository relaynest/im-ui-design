// 群管理：身份在演示面板切换。普通成员看不到这一页的内容；操作前会再确认一次权限
class Component extends ChatPage {
  constructor(p) { super(p); this.state.cur = p.c || 'family'; if (!p.c && Chats.role('family') === 'member') Chats.setRole('family', 'owner'); }
  arrive() {}
  view() {
    const c = this.c, k = c.k, role = Chats.role(k), sw = (x, t, d, s) => ({ t, s, sw: x in c ? !!c[x] : !!d, go: () => this.guard(k, () => Chats.set(k, { [x]: (x in c ? c[x] : d) ? 0 : 1 })) }), n = 3 - Chats.applied(k);
    return K.app({ title: '群管理', back: 'GroupInfo.html?c=' + k, body: role === 'member' ? K.state({ icon: 'lock', t: '没有权限', s: '只有群主和管理员能进入群管理。', btns: K.btn('回到群设置', 'GroupInfo.html?c=' + k, 'tint') }) : [
      K.cells([{ t: '全员禁言', s: '只有群主和管理员能说话', sw: c.quiet === 'all', go: () => this.guard(k, () => Chats.set(k, { quiet: c.quiet === 'all' ? '' : 'all' })) }, sw('join', '进群要群主同意', 1), sw('lockName', '只有管理员能改群名和公告', 1), { t: '群成员可以互相加好友', s: '关闭后，普通成员不能通过这个群加好友', sw: !Friend.ban(k), go: () => this.guard(k, () => Friend.setBan(k, !Friend.ban(k))) }]),
      K.cells([{ t: '群主', v: Chats.owner(k).n }, { t: '入群申请', v: n ? n + ' 人待处理' : '已处理完', go: () => this.open('apply', { k }) }, { t: '群成员', s: '禁言、移出', v: c.g + ' 人', go: 'Members.html?c=' + k }, role === 'owner' && { t: '管理员', v: Chats.admins(k) + ' 人', go: 'Members.html?c=' + k }, role === 'owner' && { t: '转让群主', go: 'Members.html?c=' + k }]),
      role === 'owner' && K.btn('解散群聊', () => this.ask('end', { title: '解散「' + c.n + '」？', text: '所有人都会退出，聊天记录还在各自手机上', ok: '解散', danger: true, fn: () => this.guard(k, () => { Chats.set(k, { gone: 1 }); location.href = 'Main.html'; }) }), 'white', { class: 'red' })] });
  }
}
Page.mount(Component);
