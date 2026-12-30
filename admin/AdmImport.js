// 新增和批量导入用户。导入先校验，有一行不对，整批都不创建
const DUP = ['ningyuan_88', 'xiaoyu_lin'];
const FILES = {
  bad: [['wang.fang', '王芳', 'Abc12345', '销售部'], ['李雷', '李雷', 'Abc12345', '销售部'], ['xiaoyu_lin', '林小雨', 'Abc12345', '客服部'], ['zhao_min', '', 'Abc12345', '客服部'], ['wang.fang', '王方', 'Abc12345', '财务部'], ['chen-1988', '陈诚', '123', '财务部']],
  ok: [['wang.fang', '王芳', 'Abc12345', '销售部'], ['li.lei', '李雷', 'Abc12345', '销售部'], ['20260118', '周敏', 'Abc12345', '客服部']]
};
const check = (r, all, i) => K.badAccount(r[0]) || (DUP.includes(r[0]) ? '账号已经有人用了' : '') || (all.findIndex(x => x[0] === r[0]) < i ? '账号和第 ' + (all.findIndex(x => x[0] === r[0]) + 2) + ' 行重复' : '') || (!r[1] ? '没有填昵称' : '') || K.badPassword(r[2]);
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { t: 0, f: {}, e: {}, st: 'pick', L: [], log: [['12-26 14:20', '导入 42 人', '小何（客服）', '成功'], ['12-20 09:12', '导入 18 人', '小何（客服）', '整批没有创建']] }; }
  demo() { return [['提交结果', [['', '成功'], ['race', '提交时账号被占用'], ['net', '结果没回来']], this.state.out || '', out => this.setState({ out })]]; }
  one() {
    const f = this.state.f, e = { acc: K.badAccount((f.acc || '').trim()) || (DUP.includes((f.acc || '').trim()) ? '账号已经有人用了' : ''), nick: (f.nick || '').trim() ? '' : '请填写昵称', pw: K.badPassword(f.pw || '') };
    if (Object.values(e).some(Boolean)) return this.setState({ e });
    this.ask('one', { title: '新增「' + f.nick.trim() + '」？', text: '账号 ' + f.acc.trim() + (f.must !== false ? '。第一次登录要改密码。' : '。'), ok: '新增', toast: '已新增', fn: () => this.setState(s => ({ f: {}, e: {}, log: [['刚刚', '新增 ' + f.acc.trim(), '小何（客服）', '成功'], ...s.log] })) });
  }
  load(k) { this.setState({ st: 'busy' }); setTimeout(() => this.setState({ st: 'check', L: FILES[k], fn: k === 'ok' ? '新员工.xlsx' : '新员工（有错）.xlsx' }), 500); }
  submit() {
    const S = this.state, n = S.L.length, log = (t, r) => [['刚刚', t, '小何（客服）', r], ...S.log];
    this.setState({ st: 'busy' }); setTimeout(() => this.setState(S.out === 'race' ? { st: 'fail', why: '提交时，第 3 行的账号刚被别人注册。', log: log('导入 ' + n + ' 人', '整批没有创建') } : S.out === 'net' ? { st: 'wait' } : { st: 'done', log: log('导入 ' + n + ' 人', '成功') }), 600);
  }
  view() {
    const S = this.state, f = S.f, set = k => v => this.setState(s => ({ f: { ...s.f, [k]: v }, e: { ...s.e, [k]: '' } })), bad = S.L.map((r, i) => check(r, S.L, i)), nb = bad.filter(Boolean).length, again = () => this.setState({ st: 'pick', L: [] });
    const single = h('section.k-card.adm-set', { style: 'max-width:560px' }, K.field({ label: '账号', value: f.acc, on: set('acc'), ph: '4 到 40 位，可以只用数字', err: S.e.acc }), K.field({ label: '昵称', value: f.nick, on: set('nick'), ph: '朋友看到的名字', max: 20, err: S.e.nick }), K.field({ label: '初始密码', value: f.pw, on: set('pw'), ph: '8 到 64 个字符', err: S.e.pw }), K.field({ label: '手机号', value: f.tel, on: set('tel'), ph: '选填', type: 'tel' }), K.agree(f.must !== false, must => set('must')(must), '第一次登录必须改密码'), K.btns(K.btn('新增用户', () => this.one())));
    const batch = S.st === 'pick' ? h('section.k-card.adm-set', {}, K.steps([{ t: '下载模板，按列填写', s: '账号、昵称、初始密码、部门，一次最多 500 人', on: 1 }, { t: '上传文件', s: '支持 .xlsx 和 .csv', on: 1 }, { t: '系统先检查，全部没问题才创建', on: 1 }]), K.btns(K.btn('下载模板', () => this.say('正在下载 导入模板.xlsx'), 'plain'), K.btn('上传文件（示例：有错的）', () => this.load('bad')), K.btn('上传文件（示例：没问题的）', () => this.load('ok'), 'tint')))
      : S.st === 'busy' ? h('section.k-card', {}, K.busy('正在处理')) : S.st === 'done' ? h('section.k-card', {}, K.state({ kind: 'ok', icon: 'check', t: S.L.length + ' 人都创建好了', s: '第一次登录要改密码。', btns: [K.btn('看用户', 'AdmUsers.html'), K.btn('再导入一批', again, 'plain')] }))
      : S.st === 'fail' ? h('section.k-card', {}, K.state({ kind: 'bad', icon: 'close', t: '整批都没有创建', s: S.why + '改好后重新上传整个文件，不会重复创建。', btns: K.btn('重新上传', again) }))
      : S.st === 'wait' ? h('section.k-card', {}, K.state({ kind: 'wait', icon: 'clock', t: '还没收到结果', s: '先查这一批有没有创建，不要直接重新上传。', btns: K.btn('查询这一批', () => this.setState({ st: 'done' })) }))
      : [K.tip(nb ? '有 ' + nb + ' 行不对，整批都不会创建。改好文件后重新上传。' : S.L.length + ' 行都没问题，可以创建。', nb ? 'bad' : 'ok'), K.table([{ t: '行', w: '8%' }, '账号', '昵称', '部门', { t: '检查结果', w: '36%' }], S.L.map((r, i) => ({ bad: !!bad[i], c: [i + 2, r[0], r[1], r[3], bad[i] ? h('span', { style: 'color:var(--danger-text)' }, bad[i]) : { t: '没问题', c: 'ok' }] })), { label: S.fn }), h('div.k-btns.end', {}, K.btn('重新上传', again, 'plain'), nb > 0 && K.btn('下载错误说明', () => this.say('正在下载'), 'plain'), K.btn('创建 ' + S.L.length + ' 人', () => this.submit(), 'primary', { disabled: nb > 0 }))];
    return K.admin({ title: '新增和导入用户', role: '小何（客服）', img: 'dog', body: [K.toolbar(K.chips([[0, '新增一个'], [1, '批量导入']], S.t, t => this.setState({ t }))), S.t ? batch : single, h('section.k-card.adm-set', {}, h('h2', {}, '最近操作'), K.table([{ t: '时间', w: '16%' }, '操作', '谁做的', '结果'], S.log.map(l => [l[0], l[1], l[2], { t: l[3], c: l[3] === '成功' ? 'ok' : 'bad' }]), { label: '最近操作', min: 560 }))] });
  }
}
Page.mount(Component);
