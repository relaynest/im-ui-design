// 公共组件预览：上面几组按钮改每块预览的属性；data-kit 的内容由 shared/kit.js 生成
const S = { sw: true, sel: 1, seg: 0, chip: '全部', q: '', name: '宁远', pin: '123' };
const again = o => { Object.assign(S, o); draw(); }, no = () => {};
const KIT = {
  cells: () => [
    K.cells([{ t: '消息免打扰', sw: S.sw, go: () => again({ sw: !S.sw }) }, { t: '林晓雨', s: '同学', img: 'cat', go: no }, { t: '聊天背景', v: '默认', go: no }, { t: '支付安全', icon: 'lock', tag: K.tag('已保护', 'ok'), go: no }, { t: '退出登录', red: 1, go: no }], '设置行', '说明写在卡片下面，不写进行里。'),
    K.cells(['家人', '同事', '朋友'].map((t, i) => ({ t, sel: S.sel === i, go: () => again({ sel: i }) })), '勾选')],
  form: () => [
    K.form(K.field({ label: '姓名', value: S.name, on: name => again({ name }) }), K.field({ label: '账号', value: '宁', err: '账号 4 到 40 位' }), K.field({ label: '银行', value: '工商银行', opts: ['工商银行', '建设银行'] }), K.field({ label: '说明', ph: '选填', area: 2, hint: '最多 100 个字' })),
    K.pin(S.pin, pin => again({ pin }))],
  state: () => [
    K.state({ icon: 'search', t: '没有找到', s: '换个词再试' }), K.state({ kind: 'bad', icon: 'close', t: '没有发出去', s: '网络断开了，内容还在', btns: K.btn('重试', no, 'tint') }), K.state({ kind: 'ok', icon: 'check', t: '已提交', s: '审核结果会在「系统通知」告诉你' })],
  tip: () => [
    K.tip('这是说明'), K.tip('正在审核，请等一等', 'wait'), K.tip('网络断开了，正在重连', 'bad'), K.tip('已经保存', 'ok'),
    h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, K.tag('正常', 'ok'), K.tag('待审核', 'wait'), K.tag('已封号', 'bad'), K.tag('群主', 'info'), K.tag('未认证')), K.bar(62),
    K.steps([{ t: '已提交', s: '12-28 10:20', on: 1 }, { t: '审核中', s: '财务正在核对', on: 1 }, { t: '打款' }])],
  btn: () => [
    K.search(S.q, q => again({ q }), '搜索联系人'), K.chips(['全部', '红包', '转账'], S.chip, chip => again({ chip })), K.seg(['我收到的', '我发出的'], S.seg, seg => again({ seg })),
    K.btn('主按钮', no), K.btns(K.btn('次按钮', no, 'tint'), K.btn('灰色按钮', no, 'plain')), K.btns(K.btn('删除', no, 'danger'), K.btn('不能点', null, 'primary', { disabled: true })), K.btn('文字按钮', no, 'text')],
  table: () => K.table(['用户', '账号', '状态', { t: '零钱', al: 'right' }, '操作'], [
    { key: 1, c: [{ t: '宁远', i: 'koi' }, 'ningyuan_88', { t: '正常', c: 'ok' }, '386.52', K.ops([{ t: '查看', go: no }, { t: '封禁', red: 1, go: no }])] },
    { key: 2, c: [{ t: '周建', i: 'sail' }, '13900000018', { t: '待审核', c: 'wait' }, '20,000.00', K.ops([{ t: '查看', go: no }])] }], { min: 700 })
};
const draw = () => document.querySelectorAll('[data-kit]').forEach(e => Page.render(e, KIT[e.dataset.kit]()));
draw();
// 这一页按自己的按钮切换，不跟随其他页面保存的外观
['data-theme', 'data-brand', 'style'].forEach(a => document.documentElement.removeAttribute(a));
document.querySelectorAll('.modes button').forEach(b => b.addEventListener('click', () => {
  const { k, v } = b.dataset; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('.board').forEach(x => { if (v) x.setAttribute('data-' + k, v); else x.removeAttribute('data-' + k); });
}));
document.querySelectorAll('.switch').forEach(s => s.addEventListener('click', () => s.setAttribute('aria-checked', s.getAttribute('aria-checked') !== 'true')));
