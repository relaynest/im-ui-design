// 用户：左边列表，点「查看」在旁边展开详情，条件和页码都留着。每个人按账号认，同名也不会混
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.ls = Adm.keep('users'); this.state = { q: '', a: '', y: '', s: '', pg: 1, id: '', ...this.ls.init, ...(p.q !== undefined ? { q: p.q } : {}), ...(p.id ? { id: p.id } : {}) }; this.bad = p.id && Adm.wrong(); if (this.bad) this.state.id = ''; else if (p.id && !this.ls.init.pg) this.state.pg = Math.floor(Math.max(0, Dir.users().filter(u => Dir.match(u, this.state.q)).findIndex(u => u.id === p.id)) / 8) + 1; }
  set(o) { this.setState(o, () => { const { q, a, y, s, pg, id } = this.state; this.ls.save({ q, a, y, s, pg, id }); }); }
  layers = { own: o => UI.own(this, o) };
  view() {
    const S = this.state, F = (k, l, opts) => K.select(l, S[k], [['', l]].concat(opts), v => this.set({ [k]: v, pg: 1 })), can = Adm.can('user');
    const hit = Dir.users().filter(u => Dir.match(u, S.q) && (!S.a || u.area === S.a) && (!S.y || u.kyc === S.y) && (!S.s || u.st === S.s)), pn = Math.max(1, Math.ceil(hit.length / 8)), pg = Math.min(S.pg, pn), on = S.id, here = () => Adm.here({ id: on });
    const op = u => { const ap = u.ban && Fb.appeal(u.id); return [{ t: '查看', go: () => this.set({ id: u.id }) }, can && !u.ban && !on && (u.mute ? { t: '恢复', go: () => UI.Do.unmute(this, u) } : { t: '禁言', go: () => UI.Do.mute(this, u) }), can && u.ban && !on && (ap ? { t: '看申诉', go: Adm.to('AdmFeedback', { k: ap.k }, here()) } : { t: '封禁记录', go: Adm.to('AdmBans', { id: u.id }, here()) }), Adm.can('adjust') && !u.ban && !on && { t: '人工充值', go: Adm.to('AdmRecharge', { u: u.id }, here()) }]; };
    const cols = on ? ['用户', '状态', { t: '操作', w: '80px' }] : [{ t: '用户', w: '22%' }, '手机号', '地区', '实名', '状态', '注册日期', '最近登录', '操作'], KC = { 已认证: 'ok', 待审核: 'wait', 未认证: 'none' };
    return K.admin({ title: '用户', right: Adm.sees('AdmImport') && K.btn('新增用户', 'AdmImport.html'), body: [this.bad && K.tip(this.bad, 'bad'),
      K.toolbar(K.search(S.q, q => this.set({ q, pg: 1 }), can ? '昵称、账号或手机号' : '昵称或账号'), F('a', '全部地区', ['中国', '马来西亚']), F('y', '实名不限', ['已认证', '待审核', '未认证']), F('s', '状态不限', ['正常', '禁言中', '零钱冻结', '已封号']), h('span.k-grow'), K.btn('导出', () => this.ask('ex', { title: '导出表格？', text: '最多导出 10,000 行，手机号只显示部分数字。导出会记入操作日志。', ok: '导出', toast: '正在导出，好了会在右上角提醒', log: ['导出表格', '用户列表'] }), 'plain')),
      h('div.adm-side', { class: on ? 'on' : null }, h('div', {}, K.table(cols, hit.slice((pg - 1) * 8, pg * 8).map(u => ({ key: u.id, on: u.id === on, c: on ? [UI.who(u.id), { t: u.st, c: u.stc }, K.ops(op(u))] : [UI.who(u.id), u.tel, u.area, { t: u.kyc, c: KC[u.kyc] }, { t: u.st, c: u.stc }, u.reg, u.last, K.ops(op(u))] })), { label: '用户列表', min: on ? 320 : 980 }), h('div.adm-foot', {}, h('span', {}, '共 ' + hit.length + ' 条示例。手机号只显示部分数字。'), K.pages(hit.length, pg, pg => this.set({ pg })))),
        on && h('div.adm-in', { key: on, role: 'region', 'aria-label': '用户详情' }, UI.user(this, on, { shut: () => this.set({ id: '' }), here: here() })))] });
  }
}
Page.mount(Component);
