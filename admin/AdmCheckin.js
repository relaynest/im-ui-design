// 签到规则和记录。规则改动只影响之后的签到，已经发的奖励不变；发错了走人工调账
const BASE = { on: true, base: 10, bonus: [[3, 20], [7, 88]] };
const LOG = [['高手张', 'bamboo', '12-28 08:02', 3, 20, '已到账'], ['林晓雨', 'cat', '12-28 07:55', 7, 88, '已到账'], ['妈妈', 'lotus', '12-28 07:31', 12, 10, '已到账'], ['苏念', 'orchid', '12-28 00:03', 1, 10, '发放失败'], ['周建', 'sail', '12-27 22:10', 2, 10, '已到账']];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.old = { ...BASE, ...Page.store.get('checkin', {}), on: Feat.get('checkin') }; this.state = { t: 0, v: this.old, q: '', L: LOG }; }
  view() {
    const S = this.state, v = S.v, set = o => this.setState(s => ({ v: { ...s.v, ...o }, e: '' })), yuan = x => (x / 100).toFixed(2), dirty = JSON.stringify(v) !== JSON.stringify(this.old), num = (val, on, l) => h('input.k-input', { 'aria-label': l, inputmode: 'decimal', value: val, oninput: e => on(e.target.value), style: 'width:110px' });
    const save = () => { const D = v.bonus.map(b => b[0]), e = v.bonus.some(b => !(b[0] > 1)) ? '连续天数要大于 1' : new Set(D).size < D.length ? '连续天数不能重复' : [v.base, ...v.bonus.map(b => b[1])].some(x => !(x > 0 && x <= 10000)) ? '奖励要在 0.01 到 100 元之间' : ''; e ? this.setState({ e }) : this.ask('sv', { title: '保存签到规则？', text: '只影响之后的签到，已经发的奖励不变。', ok: '保存', toast: '已保存，已生效', fn: () => { const { on, ...r } = v; Page.store.set('checkin', r); Feat.set('checkin', on); this.old = v; this.forceUpdate(); } }); };
    const fen = s => Math.round(parseFloat(s) * 100) || 0;
    return K.admin({ title: '签到', role: '阿明（运营）', img: 'tea', right: !S.t && K.btn('保存修改', save, 'primary', { 'aria-disabled': !dirty }), body: [K.toolbar(K.chips([[0, '规则'], [1, '记录']], S.t, t => this.setState({ t }))), K.err(S.e),
      S.t ? [K.toolbar(K.search(S.q, q => this.setState({ q }), '昵称')), K.table([{ t: '用户', w: '22%' }, '时间', { t: '连续天数', al: 'right' }, { t: '奖励（元）', al: 'right' }, '状态', { t: '操作', w: '14%' }], S.L.filter(l => l[0].includes(S.q.trim())).map(l => [{ t: l[0], i: '../assets/avatars/' + l[1] + '.svg' }, l[2], l[3], yuan(l[4]), { t: l[5], c: l[5] === '已到账' ? 'ok' : 'bad' }, l[5] === '已到账' ? '' : K.ops([{ t: '重新发放', go: () => this.ask('re', { title: '重新发放 ' + yuan(l[4]) + ' 元？', text: '同一天只会发一次，不会重复入账。', ok: '发放', toast: '已到账', fn: () => this.setState({ L: S.L.map(x => x === l ? [...l.slice(0, 5), '已到账'] : x) }) }) }])]), { label: '签到记录' }), K.note('奖励发错了，请用「人工调账」处理，不能直接改记录。')]
      : h('div.k-grid', {}, h('section.k-card.adm-set', {}, h('h2', {}, '规则'), K.set('签到功能', '关闭后，App「发现」里不显示签到', K.switch(v.on, () => set({ on: !v.on }), '签到功能')), K.set('每天奖励', '', [num(S.b ?? yuan(v.base), x => { this.setState({ b: x }); set({ base: fen(x) }); }, '每天奖励'), '元']),
          v.bonus.map(([d, m], i) => K.set(h('span', {}, '连续 ', num(d, x => set({ bonus: v.bonus.map((b, j) => j === i ? [+x || 0, b[1]] : b) }), '连续天数'), ' 天'), '', [num(S['m' + i] ?? yuan(m), x => { this.setState({ ['m' + i]: x }); set({ bonus: v.bonus.map((b, j) => j === i ? [b[0], fen(x)] : b) }); }, '连续奖励'), '元', K.ops([{ t: '去掉', red: 1, go: () => { set({ bonus: v.bonus.filter((_, j) => j !== i) }); this.setState({ ['m' + i]: undefined }); } }])])), K.btns(K.btn('加一档连续奖励', () => set({ bonus: v.bonus.concat([[(v.bonus[v.bonus.length - 1] || [1])[0] + 7, 100]]) }), 'plain'))),
        h('section.k-card.adm-set', {}, h('h2', {}, '最近 7 天'), K.kv([['签到人数', '12,408 人'], ['发出奖励', '1,962.40 元'], ['发放失败', '1 笔'], ['日期按', '北京时间 0 点']]), K.note('示例数字。')))] });
  }
}
Page.mount(Component);
