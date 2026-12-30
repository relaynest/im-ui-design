// 签到：日期和奖励由服务端算，客户端只显示结果。后台「签到」里关掉后，「发现」不再显示入口
const R = { on: true, base: 10, bonus: [[3, 20], [7, 88]], ...Page.store.get('checkin', {}) };
const SG = Page.sample.of(Page.mem); // 奖励进零钱，签没签也按示例品牌分开
class Component extends Page {
  constructor(p) { super(p); this.state = { t: p.t === 'log' ? 1 : 0, done: SG.get('signed', false), run: 4, st: '' }; }
  demo() { return [['今天', [[false, '没签'], [true, '已签']], this.state.done, done => { SG.set('signed', done); this.setState({ done }); }], ['签到结果', [['', '成功'], ['wait', '奖励还没到账'], ['err', '失败'], ['kyc', '要先实名']], this.state.st, st => this.setState({ st })], ['功能', [[true, '开启'], [false, '关闭']], Feat.get('checkin'), v => { Feat.set('checkin', v); this.forceUpdate(); }]]; }
  amt(n) { const b = R.bonus.find(x => x[0] === n); return b ? b[1] : R.base; }
  sign() {
    const S = this.state; if (S.st === 'err') return this.say('没有签上，请重试');
    if (S.st === 'kyc') return this.ask('k', { title: '先完成实名认证', text: '奖励会存入零钱，要先确认是你本人。', ok: '去认证', go: 'RealName.html' });
    SG.set('signed', true); this.setState({ done: true }); this.say(S.st === 'wait' ? '已签到，奖励稍后到账' : '已签到，' + K.yuan(this.amt(S.run + 1)) + ' 元存入零钱');
  }
  view() {
    const S = this.state, n = S.run + (S.done ? 1 : 0);
    if (!Feat.get('checkin')) return K.app({ title: '签到', back: 'Discover.html', body: K.state({ icon: 'clock', t: '签到暂未开放' }) });
    const log = [...(S.done ? [['12-28', n, S.st === 'wait' ? '到账中' : '已到账']] : []), ['12-27', 4, '已到账'], ['12-26', 3, '已到账'], ['12-25', 2, '已到账'], ['12-24', 1, '已到账'], ['12-22', 1, '已到账']];
    return K.app({ title: '签到', back: 'Discover.html', body: [K.seg(['签到', '记录'], S.t, t => this.setState({ t })), S.t ? K.cells(log.map(([d, k, s]) => ({ t: '连续第 ' + k + ' 天', s: '2026-' + d, v: '+' + K.yuan(this.amt(k)) + '　' + s, noArrow: 1 }))) : [
      K.card(h('div.ck-top', {}, h('span', {}, '已连续签到'), h('strong', {}, n + ' 天'), h('small', {}, S.done ? '明天签到可得 ' + K.yuan(this.amt(n + 1)) + ' 元' : '今天签到可得 ' + K.yuan(this.amt(n + 1)) + ' 元')), h('div.ck-days', {}, [1, 2, 3, 4, 5, 6, 7].map(d => h('div', { class: d <= n ? 'on' : null }, h('i', {}, d <= n ? K.icon('check-small', 18) : '¥'), h('b', {}, K.yuan(this.amt(d))), h('span', {}, '第 ' + d + ' 天')))), K.btn(S.done ? '今天已签到' : '签到', () => this.sign(), 'primary', { disabled: S.done })),
      K.card(K.title('规则'), h('p', { style: 'margin:0;font-size:var(--txt-15);line-height:1.7;color:var(--ink-label);white-space:pre-line' }, '每天 0 点更新，每天签一次。\n断签后从第 1 天重新算。\n奖励存入零钱。金额按后台设置，这里是示例。'))]] });
  }
}
Page.mount(Component);
