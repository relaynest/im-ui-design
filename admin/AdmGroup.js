// 群详情：按网址里的群号取，内容和「群聊」旁边展开的是同一份
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { mq: '' }; }
  layers = { own: o => UI.own(this, o) };
  view() {
    const id = this.props.id || '', no = Adm.wrong();
    return K.admin({ title: '群详情', body: !Adm.sees('AdmGroups') ? K.state({ icon: 'lock', t: '没有权限看群聊', s: '群聊由客服和系统管理员处理。', btns: K.btn('回到首页', 'AdmHome.html', 'plain') }) : no ? K.lost('不是这个品牌的群', no, 'AdmGroups.html', '回到群聊') : !id ? K.lost('没有指明是哪个群', '请从群聊列表点进来。', 'AdmGroups.html', '回到群聊') : UI.group(this, id, { full: 1, q: this.state.mq, setQ: mq => this.setState({ mq }), here: Adm.here() }) });
  }
}
Page.mount(Component);
