// 用户详情：按网址里的账号取，没有账号、账号不存在或示例品牌不对都会说清楚，不显示别人
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = {}; }
  view() {
    const id = this.props.id || '', no = Adm.wrong(), has = Adm.sup && Friend.granted(UI.fk[id]);
    const extra = Dir.user(id) && Friend.brand() && h('section.k-card', {}, K.title('直接加好友授权', Adm.sup && K.tag(has ? '已授权' : '没有授权', has ? 'ok' : 'none')),
      Adm.sup ? [K.note(has ? '在禁止互相加的群里也能发申请，还能批量添加。' : '授权后，在禁止互相加的群里也能发申请，还能批量添加。'), K.btn('去给授权', Adm.to('AdmFriend', {}, Adm.here()), 'plain')] : K.note('授权和收回由系统管理员处理。用户需要时，请把账号发给系统管理员。')); // 客服只看到引导，看不到授权状态
    return K.admin({ title: '用户详情', body: no ? K.lost('不是这个品牌的用户', no, 'AdmUsers.html', '回到用户') : !id ? K.lost('没有指明是哪个用户', '请从用户列表点进来。', 'AdmUsers.html', '回到用户') : UI.user(this, id, { full: 1, extra, here: Adm.here() }) });
  }
}
Page.mount(Component);
