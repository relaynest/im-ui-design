// 红包和转账额度：设置值和实际生效值分开看。保存前核对差异，失败时保留修改。改完后 App 和网页版的付款页会跟着变
const BASE = { rpMax: '200', rpCount: '100', rpDay: '20000', rpDayN: '50', trMax: '50000', trDay: '200000', trDayN: '50', winMin: '10', winN: '20', hours: '24' };
const F = { rpMax: ['单个红包最多', '元'], rpCount: ['一次最多发几个', '个'], rpDay: ['每人每天总额', '元'], rpDayN: ['每人每天笔数', '笔'], trMax: ['单笔转账最多', '元'], trDay: ['每人每天总额', '元'], trDayN: ['每人每天笔数', '笔'], winMin: ['时间窗口', '分钟'], winN: ['窗口内最多', '笔'], hours: ['没领取多久退回', '小时'] };
const G = k => (k.startsWith('rp') ? '红包' : k.startsWith('tr') ? '转账' : '共用');
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); const s = Page.store.get('limits', {}); this.state = { v: { ...BASE, ...s.v }, set: { ...BASE, ...s.v }, eff: { ...BASE, ...s.eff }, role: 'edit', log: s.log || [['12-20 15:12', '陈立（财务主管）', '转账 · 每人每天笔数：30 → 50 笔', '已生效']] }; }
  demo() { const S = this.state; return [['我的权限', [['edit', '可以修改'], ['view', '只能查看'], ['none', '无权查看']], S.role, role => this.setState({ role })], ['保存结果', [['', '成功'], ['slow', '保存了，还没生效'], ['fail', '保存失败'], ['old', '别人刚改过']], S.out || '', out => this.setState({ out, bad: '' })]]; }
  keep(o) { const S = { ...this.state, ...o }; Page.store.set('limits', { v: S.set, eff: S.eff, log: S.log }); const e = S.eff; Pay.put({ max: { rp: e.rpMax * 100, tr: e.trMax * 100 }, count: +e.rpCount, day: e.trDay * 100, hours: +e.hours }); this.setState(o); }
  view() {
    const S = this.state, ro = S.role === 'view', D = Object.keys(F).filter(k => S.v[k] !== S.set[k]);
    if (S.role === 'none') return K.admin({ title: '红包和转账额度', role: '小何（客服）', img: 'dog', body: K.state({ icon: 'lock', t: '没有权限查看', s: '需要「查看红包和转账额度」权限，请联系系统管理员。', btns: K.btn('回到数据概览', 'AdmHome.html', 'plain') }) });
    const row = k => { const lag = S.set[k] !== S.eff[k]; return K.set(F[k][0], lag ? '设置值 ' + S.set[k] + '，现在生效的还是 ' + S.eff[k] : '现在生效：' + (+S.eff[k]).toLocaleString('zh-CN') + ' ' + F[k][1], [lag && K.tag('等待生效', 'wait'), h('input.k-input', { 'aria-label': G(k) + ' ' + F[k][0], inputmode: 'numeric', disabled: ro, value: S.v[k], oninput: e => this.setState(s => ({ v: { ...s.v, [k]: K.whole(e.target.value) }, e: '' })) }), h('span', { style: 'min-width:30px' }, F[k][1])]); };
    const save = () => { const e = D.some(k => !(K.int(S.v[k]) > 0)) ? D.filter(k => !(K.int(S.v[k]) > 0)).map(k => G(k) + ' · ' + F[k][0]).join('、') + '：要填大于 0 的整数' : +S.v.rpMax > +S.v.rpDay || +S.v.trMax > +S.v.trDay ? '单笔上限不能超过每天总额' : ''; e ? this.setState({ e }) : !D.length ? this.say('没有修改') : this.open('diff', { D }); };
    const box = (t, s, ks) => h('section.k-card.adm-set', {}, h('h2', {}, t), s && K.note(s), ks.map(row));
    return K.admin({ title: '红包和转账额度', role: '陈立（财务主管）', img: 'moon', right: !ro && K.btn(D.length ? '保存 ' + D.length + ' 项修改' : '保存修改', save, 'primary', { 'aria-disabled': !D.length }), body: [ro && K.tip('你只有查看权限，不能修改。', 'info'), K.err(S.e), Object.keys(F).some(k => S.set[k] !== S.eff[k]) && K.tip('有设置还没生效，用户看到的仍是旧额度。', 'wait', h('button', { type: 'button', onclick: () => { this.keep({ eff: { ...S.set }, log: S.log.map((l, i) => (i ? l : [l[0], l[1], l[2], '已生效'])) }); this.say('已生效'); } }, '重新检查')),
      h('div.k-grid', {}, box('红包', '', ['rpMax', 'rpCount', 'rpDay', 'rpDayN']), box('转账', '', ['trMax', 'trDay', 'trDayN'])),
      h('div.k-grid', {}, box('红包和转账共用', '短时间窗口：红包和转账的笔数加在一起算，超过就要等窗口过去。', ['winMin', 'winN']), box('退回', '红包没领完、转账没收，都用这个时间。', ['hours'])),
      h('section.k-card.adm-set', {}, h('h2', {}, '修改记录'), K.table([{ t: '时间', w: '16%' }, '谁改的', '改了什么', { t: '状态', w: '14%' }], S.log.map(l => [l[0], l[1], l[2], { t: l[3], c: l[3] === '已生效' ? 'ok' : 'wait' }]), { label: '修改记录', min: 640 }))] });
  }
  layers = {
    diff({ D }) {
      const S = this.state, ok = () => { const slow = S.out === 'slow', set = { ...S.v }, log = [['今天 10:32', '陈立（财务主管）', D.map(k => G(k) + ' · ' + F[k][0] + '：' + S.set[k] + ' → ' + S.v[k] + ' ' + F[k][1]).join('；'), slow ? '等待生效' : '已生效']].concat(S.log); this.keep({ set, eff: slow ? S.eff : set, log, bad: '' }); this.close(); this.say(slow ? '已保存，还没生效' : '已保存，已生效'); };
      return K.sheet(this, { title: '保存这 ' + D.length + ' 项修改？', w: 480, body: [K.kv(D.map(k => [G(k) + ' · ' + F[k][0], S.set[k] + ' → ' + S.v[k] + ' ' + F[k][1]])), S.bad ? K.tip(S.bad, 'bad') : K.note('只影响之后的付款，已经付出的不变。')], foot: [K.btn('再看看', () => { this.setState({ bad: '' }); this.close(); }, 'plain'), S.bad && S.out === 'old' ? K.btn('看最新的', () => { this.setState({ v: { ...S.set }, bad: '' }); this.close(); }) : K.btn(S.bad ? '重试' : '保存', () => { if (S.out === 'old') return this.setState({ bad: '刚刚有人改过额度，请先看最新的数字，再决定要不要改。' }); if (S.out === 'fail' && !S.bad) return this.setState({ bad: '没有保存成功，现在生效的还是原来的额度。你的修改还在，可以重试。' }); ok(); })] });
    }
  };
}
Page.mount(Component);
