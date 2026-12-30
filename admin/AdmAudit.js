// 查询审计：查聊天内容要先填原因，每次查询都会留下记录，记录不能删改
const MSG = [['12-26 20:14', '日结小助手', '在家就能赚，一天三百，加我了解'], ['12-26 20:15', '安然', '真的吗？'], ['12-26 20:16', '日结小助手', '先交 200 押金']];
const Q0 = [['12-28 09:20', '小何（客服）', '日结小助手', '处理举报 R1204', '3 条'], ['12-27 16:02', '小何（客服）', '高手张', '多人投诉', '12 条'], ['12-26 11:40', '许静（财务）', '李文博', '核对转账纠纷', '没有权限']];
const RP = [['12-28 08:40', '小何（客服）', '用户 老周', '本人忘记密码，已核对实名', '临时密码'], ['12-25 14:12', '系统管理员', '管理员 阿明', '手机丢失', '临时密码'], ['12-22 19:05', '用户自己', '用户 苏念', '短信找回', '自己设置']];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { t: +p.t || 0, f: { why: '', who: p.who || '' }, log: Page.mem.get('audit', Q0), role: 'yes', q: '' }; }
  demo() { return [['我的权限', [['yes', '可以查消息'], ['no', '没有权限']], this.state.role, role => this.setState({ role, res: null })]]; }
  find() {
    const f = this.state.f, e = !(f.who || '').trim() ? '请填写用户或群' : (f.why || '').trim().length < 4 ? '请写清楚查询原因，至少 4 个字' : ''; if (e) return this.setState({ e });
    this.setState({ busy: 1, e: '' }); setTimeout(() => this.setState(s => { const none = f.who.includes('没有'), L = none ? [] : MSG.filter(m => !f.kw || m[2].includes(f.kw)), log = [['刚刚', Adm.name, f.who.trim(), f.why.trim(), L.length + ' 条'], ...s.log]; Page.mem.set('audit', log); return { busy: 0, res: L, log }; }), 500);
  }
  view() {
    const S = this.state, f = S.f, set = k => v => this.setState(s => ({ f: { ...s.f, [k]: v }, e: '' })), q = S.q.trim();
    const search = S.role === 'no' ? h('section.k-card', {}, K.state({ icon: 'lock', t: '没有权限查聊天内容', s: '需要「查看聊天内容」权限，请联系系统管理员。' })) : [h('section.k-card.adm-set', {}, h('div.adm-4', {}, K.field({ label: '用户或群', value: f.who, on: set('who'), ph: '账号、昵称或群号' }), K.field({ label: '从哪天', type: 'date', value: f.a || '2026-12-22', on: set('a') }), K.field({ label: '到哪天', type: 'date', value: f.b || '2026-12-28', on: set('b') }), K.field({ label: '关键词', value: f.kw, on: set('kw'), ph: '选填' })), K.field({ label: '查询原因', value: f.why, on: set('why'), ph: '例如：处理举报 R1204' }), K.err(S.e), h('div.k-btns.end', {}, h('span', { style: 'flex:1;color:var(--ink-label);align-self:center' }, '每次查询都会记录：谁、什么时候、查了谁、为什么。'), K.btn('查询', () => this.find()))),
      S.busy ? K.busy('正在查询') : S.res && (S.res.length ? K.table([{ t: '时间', w: '16%' }, { t: '发送人', w: '18%' }, '内容'], S.res.map(m => [m[0], m[1], K.mark(m[2], f.kw)]), { label: '查询结果', min: 520 }) : h('section.k-card', {}, K.state({ icon: 'search', t: '没有找到', s: '换个时间范围或关键词试试' })))];
    const tab = (cols, rows, i) => [K.toolbar(K.search(S.q, q => this.setState({ q }), '搜索'), h('span.k-grow'), K.btn('导出', () => this.ask('ex', { title: '导出记录？', text: '导出也会记入操作日志。', ok: '导出', toast: '正在导出', log: ['导出表格', S.t === 2 ? '查询记录' : '密码重置记录'] }), 'plain')), K.table(cols, rows.filter(r => r.join('').includes(q)).map(r => r.map((c, j) => j === i ? { t: c, c: c === '没有权限' ? 'bad' : 'none' } : c)), { label: '记录' }), K.note('记录只能看，不能删改。')];
    return K.admin({ title: '查询审计', body: [K.toolbar(K.chips([[0, '查消息'], [2, '查询记录'], [1, '密码重置记录']], S.t, t => this.setState({ t, q: '' }))), S.t === 0 ? search : S.t === 2 ? tab([{ t: '时间', w: '14%' }, '谁查的', '查了谁', { t: '原因', w: '30%' }, '结果'], S.log, 4) : tab([{ t: '时间', w: '14%' }, '谁重置的', '重置了谁', { t: '原因', w: '30%' }, '方式'], RP, 4)] });
  }
}
Page.mount(Component);
