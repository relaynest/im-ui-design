// 群聊：左边列表，点「查看」在旁边展开，可以直接找成员。「禁言此人」只管一个人，「全群禁言」管所有人
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.ls = Adm.keep('groups'); this.state = { q: '', s: '', pg: 1, id: '', mq: '', ...this.ls.init, ...(p.q !== undefined ? { q: p.q } : {}), ...(p.id ? { id: p.id, mq: p.m ? (Dir.user(p.m) || {}).id || '' : p.keep ? this.ls.init.mq || '' : '' } : {}) }; this.bad = p.id && Adm.wrong(); if (this.bad) this.state.id = ''; else if (p.id && !this.ls.init.pg) this.state.pg = Math.floor(Math.max(0, Dir.groups().filter(g => Dir.matchG(g, this.state.q)).findIndex(g => g.id === p.id)) / 8) + 1; }
  set(o) { this.setState(o, () => { const { q, s, pg, id, mq } = this.state; this.ls.save({ q, s, pg, id, mq }); }); }
  layers = { own: o => UI.own(this, o) };
  view() {
    const S = this.state, on = S.id, can = Adm.can('user'), hit = Dir.groups().filter(g => Dir.matchG(g, S.q) && (!S.s || g.st === S.s)), pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg, pn), nm = g => h('span.k-tc', {}, K.img(g.i, 34), h('span.adm-n', {}, g.n, h('small', {}, g.id)));
    if (!Adm.sees('AdmGroups')) return K.admin({ title: '群聊', body: K.state({ icon: 'lock', t: '没有权限看群聊', s: '群聊由客服和系统管理员处理。', btns: K.btn('回到首页', 'AdmHome.html', 'plain') }) });
    const op = g => [{ t: '查看', go: () => this.set({ id: g.id, mq: '' }) }, can && !on && g.st !== '已封群' && { t: g.st === '全群禁言' ? '解除全群禁言' : '全群禁言', go: () => UI.Do.gmute(this, g) }, can && !on && { t: g.st === '已封群' ? '解封群' : '封群', red: g.st !== '已封群', go: () => UI.Do.gban(this, g) }];
    return K.admin({ title: '群聊', body: [this.bad && K.tip(this.bad, 'bad'), K.toolbar(K.search(S.q, q => this.set({ q, pg: 1 }), '群名、群号或群主'), K.select('状态', S.s, [['', '状态不限'], '正常', '全群禁言', '已封群'], s => this.set({ s, pg: 1 }))),
      h('div.adm-side', { class: on ? 'on' : null }, h('div', {}, K.table(on ? ['群聊', '状态', { t: '操作', w: '80px' }] : [{ t: '群聊', w: '22%' }, '群主', { t: '人数', al: 'right' }, { t: '昨日消息', al: 'right' }, '状态', '建群日期', '操作'], hit.slice((pg - 1) * 8, pg * 8).map(g => ({ key: g.id, on: g.id === on, c: on ? [nm(g), { t: g.st, c: g.stc }, K.ops(op(g))] : [nm(g), g.owner, String(g.cnt), g.msg.toLocaleString('en-US'), { t: g.st, c: g.stc }, g.reg, K.ops(op(g))] })), { label: '群聊列表', min: on ? 320 : 900 }), h('div.adm-foot', {}, h('span', {}, '共 ' + hit.length + ' 条示例。'), K.pages(hit.length, pg, pg => this.set({ pg })))),
        on && h('div.adm-in', { key: on, role: 'region', 'aria-label': '群详情' }, UI.group(this, on, { shut: () => this.set({ id: '', mq: '' }), q: S.mq, setQ: mq => this.set({ mq }), m: this.props.m, here: Adm.here({ id: on, m: '' }) })))] });
  }
}
Page.mount(Component);
