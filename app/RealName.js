// 实名认证：填资料、拍证件，提交后等后台审核。没通过会显示原因，可以改好再交。刷脸是提案，不在这个流程里
const DOC = [['id', '居民身份证'], ['my', '马来西亚身份证（MyKad）'], ['pp', '护照']];
class Component extends Page {
  constructor(p) { super(p); this.state = { f: { doc: 'id' }, e: {}, pic: {}, st: Page.store.get('real', { st: p.start || 'new' }).st }; }
  demo() { return [['审核状态', [['new', '没提交'], ['wait', '审核中'], ['no', '没通过'], ['ok', '已认证'], ['off', '后台没配置']], this.state.st, st => this.set(st)]]; }
  set(st, why) { Page.store.set('real', { st, why: why || '' }); this.setState({ st }); }
  go() {
    const S = this.state, f = S.f, no = (f.no || '').trim(), e = { name: (f.name || '').trim() ? '' : '请填写证件上的姓名', no: !no ? '请填写证件号码' : f.doc === 'id' && !/^\d{17}[\dXx]$/.test(no) ? '居民身份证是 18 位' : f.doc === 'my' && !/^\d{6}-?\d{2}-?\d{4}$/.test(no) ? 'MyKad 是 12 位数字' : '', pic: S.pic.a && (S.pic.b || f.doc === 'pp') ? '' : '请拍好证件照片' };
    if (Object.values(e).some(Boolean)) return this.setState({ e });
    this.ask('ok', { title: '提交审核？', text: '提交后不能修改，要等审核结果。', ok: '提交', fn: () => { this.setState({ busy: 1 }); setTimeout(() => { this.setState({ busy: 0 }); this.set('wait'); }, 600); } });
  }
  view() {
    const S = this.state, f = S.f, set = k => v => this.setState(s => ({ f: { ...s.f, [k]: v }, e: { ...s.e, [k]: '' } })), page = (body, foot) => K.app({ title: '实名认证', back: 'PaySettings.html', body, foot });
    if (S.st === 'off') return page(K.state({ kind: 'wait', icon: 'clock', t: '实名认证暂时不能用', s: '请稍后再来，已经提交的资料不受影响。' }));
    if (S.st === 'wait') return page([K.state({ kind: 'wait', icon: 'clock', t: '正在审核', s: '有结果会用系统通知告诉你。', btns: K.btn('回到钱包', 'Wallet.html', 'plain') }), K.card(K.steps([{ t: '已提交', on: 1 }, { t: '人工审核', on: 1 }, { t: '审核通过后可以用零钱' }]))]);
    if (S.st === 'ok') return page([K.state({ kind: 'ok', icon: 'shield-check', t: '已认证', s: '资料不能自己修改，要改请联系客服。' }), K.kv([['姓名', '宁*'], ['证件类型', '居民身份证'], ['证件号码', '3＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊＊5']])]);
    if (S.st === 'no') return page(K.state({ kind: 'bad', icon: 'close', t: '没有通过', s: '原因：' + (Page.store.get('real', {}).why || '照片看不清，请在亮的地方重新拍'), btns: [K.btn('修改后重新提交', () => { this.set('new'); this.setState({ pic: {} }); }), K.btn('联系客服', 'Help.html', 'plain')] }));
    const pic = (k, t, i) => h('button.rn-p', { type: 'button', class: S.pic[k] ? 'on' : null, 'aria-label': t + (S.pic[k] ? '，已选好' : ''), onclick: () => this.ask('p' + k, { title: t, opts: ['拍照', '从相册选'], fn: () => this.setState(s => ({ pic: { ...s.pic, [k]: 1 }, e: { ...s.e, pic: '' } })) }) }, K.icon(S.pic[k] ? 'check' : i, 30), S.pic[k] ? '已选好，点按更换' : t);
    return page([h('div.rn-t', {}, h('h2', {}, '认证后才能用零钱'), h('span', {}, '收红包、转账、提现都需要先确认是你本人。')), K.form(K.field({ label: '证件类型', opts: DOC, value: f.doc, on: set('doc') }), K.field({ label: '姓名', value: f.name, on: set('name'), ph: '证件上的姓名', err: S.e.name }), K.field({ label: '证件号码', value: f.no, on: set('no'), ph: '输入证件号码', err: S.e.no })),
      K.card(h('span', { style: 'font-weight:500' }, '拍证件照片'), h('div.rn', {}, pic('a', f.doc === 'pp' ? '有照片的一页' : '有照片的一面', 'id-card'), f.doc !== 'pp' && pic('b', '另一面', 'file')), K.err(S.e.pic)), S.busy ? K.busy('正在提交') : K.btn('提交审核', () => this.go()), K.note('资料只用于实名认证，加密保存，只有审核员能看。')]);
  }
}
Page.mount(Component);
