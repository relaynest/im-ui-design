// 签到：日期和奖励由服务端算，客户端只显示结果。记录、余额、账单是同一笔，见 ../shared/checkin.js。后台「签到」里关掉后，「发现」不再显示入口
const ST = { ok: '已到账', wait: '到账中', fail: '发放失败' };
class Component extends Page {
  constructor(p) { super(p); this.state = { t: p.t === 'log' ? 1 : 0, st: 'ok' }; }
  demo() { return [['今天', [[false, '没签'], [true, '已签']], !!Sign.today(), v => { v ? Sign.go() : Sign.undo(); this.forceUpdate(); }], ['签到结果', [['ok', '成功'], ['wait', '奖励还没到账'], ['fail', '签上了，奖励没发出'], ['err', '没签上'], ['kyc', '要先实名']], this.state.st, st => this.setState({ st })], ['功能', [[true, '开启'], [false, '关闭']], Feat.get('checkin'), v => { Feat.set('checkin', v); this.forceUpdate(); }]]; }
  sign() {
    const S = this.state; if (!Feat.get('checkin')) return this.forceUpdate();
    if (!Sign.today() && S.st === 'err') return this.say('没有签上，请重试');
    if (!Sign.today() && S.st === 'kyc') return this.ask('k', { title: '先完成实名认证', text: '奖励会存入零钱，要先确认是你本人。', ok: '去认证', go: 'RealName.html' });
    const { r, dup } = Sign.go(ST[S.st] ? S.st : 'ok'); this.forceUpdate();
    this.say(dup ? '今天已经签过了' : { ok: '已签到，' + K.yuan(r.fen) + ' 元存入零钱', wait: '已签到，奖励稍后到账', fail: '已签到，奖励没有发出，会补发给你' }[r.st]);
  }
  view() {
    if (!Feat.get('checkin')) return K.app({ title: '签到', back: 'Discover.html', body: K.state({ icon: 'clock', t: '签到暂未开放' }) });
    const S = this.state, T = Sign.today(), L = Sign.mine(), n = Sign.streak(), at = L[0], got = d => { const r = d <= n && at && L.slice(0, n).find(r => r.run === d); return r ? r.fen : Sign.amt(d); }, bill = r => Acct.bill(r.id);
    return K.app({ title: '签到', back: 'Discover.html', body: [K.seg(['签到', '记录'], S.t, t => this.setState({ t })), S.t ? K.cells(L.map(r => ({ t: '连续第 ' + r.run + ' 天', s: r.day, v: '+' + K.yuan(r.fen) + '　' + ST[r.st], ...(r.st === 'ok' && bill(r) ? { go: 'BillDetail.html?id=' + r.id } : { noArrow: 1 }) }))) : [
      T && T.st === 'wait' && K.tip('签到成功。奖励 ' + K.yuan(T.fen) + ' 元还在处理，结果出来前零钱不会变，不用重复签到。', 'wait'), T && T.st === 'fail' && K.tip('签到成功，但奖励 ' + K.yuan(T.fen) + ' 元没有发出。核对后会补发到零钱，不用重复签到。', 'bad'),
      K.card(h('div.ck-top', {}, h('span', {}, '已连续签到'), h('strong', {}, n + ' 天'), h('small', {}, T ? '明天签到可得 ' + K.yuan(Sign.amt(n + 1)) + ' 元' : '今天签到可得 ' + K.yuan(Sign.amt(n + 1)) + ' 元')), h('div.ck-days', {}, [1, 2, 3, 4, 5, 6, 7].map(d => h('div', { class: d <= n ? 'on' : null }, h('i', {}, d <= n ? K.icon('check-small', 18) : '¥'), h('b', {}, K.yuan(got(d))), h('span', {}, '第 ' + d + ' 天')))), K.btn(T ? '今天已签到' : '签到', () => this.sign(), 'primary', { disabled: !!T }), T && T.st === 'ok' && K.btns(K.btn('看这笔账单', 'BillDetail.html?id=' + T.id, 'plain'))),
      K.card(K.title('规则'), h('p', { style: 'margin:0;font-size:var(--txt-15);line-height:1.7;color:var(--ink-label);white-space:pre-line' }, '每天 0 点更新，每天签一次。\n断签后从第 1 天重新算。\n奖励存入零钱。金额按后台设置，这里是示例。'))]] });
  }
}
Page.mount(Component);
