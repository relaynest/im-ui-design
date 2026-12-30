// 参数设置：注册方式改完后，App 和网页版的注册页会跟着变（../shared/auth.js 的 Reg）
const MODE = [['closed', '关闭注册', '不能注册新账号，老用户照常登录'], ['invite', '邀请注册', '要有邀请码才能注册'], ['open', '开放注册', '谁都能注册，邀请码选填']];
const WAY = [['account', '账号注册', '账号和密码，不用短信'], ['sms', '短信注册', '手机号加短信验证码']];
const BASE = { wallet: '开启', topup: '50000', hours: '工作日 9:00 到 18:00', noKyc: '不能', idle: '30', invite: '20', area: '中国、马来西亚' };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.now_ = { ...BASE, ...Page.store.get('params', {}), ...Reg.get() }; this.state = { v: { ...this.now_ } }; }
  demo() { return [['保存结果', [['', '成功'], ['fail', '保存失败'], ['old', '别人刚改过']], this.state.out || '', out => this.setState({ out })], ['实名配置', [['live', '已生效'], ['none', '没有配置'], ['bad', '校验失败']], (this.state.k || {}).store || 'live', store => this.setState({ k: { key: store === 'none' ? 'none' : 'live', days: '180', who: '客服', store } })]]; }
  diff() {
    const N = { wallet: '零钱功能', topup: '单笔充值最多', hours: '财务工作时间', noKyc: '没实名能用零钱吗', idle: '自动退出后台', invite: '每人最多邀请', area: '可以注册的地区', mode: '注册开关', app: 'App 注册方式', web: '网页版注册方式', sms: '短信服务' };
    const show = (k, x) => ({ mode: MODE, app: WAY, web: WAY.concat([['follow', '跟随 App']]) }[k] || []).find(a => a[0] === x)?.[1] || (typeof x === 'boolean' ? (x ? '已开通' : '未开通') : x);
    return Object.keys(N).filter(k => this.state.v[k] !== this.now_[k]).map(k => [N[k], show(k, this.now_[k]) + ' → ' + show(k, this.state.v[k])]);
  }
  save() { const d = this.diff(), v = this.state.v; if (!d.length) return this.say('没有修改'); if ((v.app === 'sms' || v.web === 'sms') && !v.sms) return this.setState({ e: '短信服务没有开通，不能用短信注册' }); this.open('diff', { d }); }
  view() {
    const S = this.state, v = S.v, set = k => x => this.setState(s => ({ v: { ...s.v, [k]: x }, e: '' })), box = (t, ...c) => h('section.k-card.adm-set', {}, h('h2', {}, t), c), num = (k, t, s, u) => K.set(t, s, [K.input(t, v[k], set(k)), h('span', { style: 'min-width:30px' }, u)]);
    const pick = (list, k) => h('div.adm-pick', { role: 'radiogroup' }, list.map(([x, t, s]) => h('button', { type: 'button', role: 'radio', 'aria-checked': v[k] === x, onclick: () => set(k)(x) }, h('span', {}, h('b', {}, t), h('small', {}, s)), v[k] === x && h('em', {}, '已选'))));
    const web = v.web === 'follow' ? v.app : v.web, on = v.mode !== 'closed';
    return K.admin({ title: '参数设置', right: K.btn('保存修改', () => this.save()), body: [K.err(S.e), h('div.k-grid', {},
      h('div.adm-col', {}, box('注册开关', pick(MODE, 'mode')),
        box('注册方式', h('b', {}, 'App'), pick(WAY, 'app'), h('b', {}, '网页版'), pick([['follow', '跟随 App', '现在是' + WAY.find(w => w[0] === v.app)[1]]].concat(WAY), 'web'),
          K.tip([!on ? '已关闭注册，登录页不显示注册入口。' : ['用户看到的效果：App ' + WAY.find(w => w[0] === v.app)[1] + '，网页版 ' + WAY.find(w => w[0] === web)[1] + '，邀请码' + (v.mode === 'invite' ? '必填' : '选填') + '。']], 'info'),
          K.btns(K.btn('示例：App 短信、网页账号', () => this.setState(s => ({ v: { ...s.v, app: 'sms', web: 'account', sms: true }, e: '' })), 'plain'), K.btn('示例：都用账号', () => this.setState(s => ({ v: { ...s.v, app: 'account', web: 'follow' }, e: '' })), 'plain')),
          K.set('短信服务', '没开通时，登录和找回密码也只显示账号方式', K.switch(v.sms, () => set('sms')(!v.sms), '短信服务')),
          num('invite', '每人最多邀请', '', '人'), K.set('可以注册的地区', '', K.input('可以注册的地区', v.area, set('area'))))),
      h('div.adm-col', {}, box('零钱、充值和提现', K.set('零钱功能', '关闭后，App 和网页版都看不到零钱', K.select('零钱功能', v.wallet, ['开启', '关闭'], set('wallet'))), K.set('钱包币种', '所有零钱、红包、转账都用它', '人民币（¥）'), num('topup', '单笔充值最多', '', '元'), K.set('提现手续费', '', '不收'), K.set('财务工作时间', '用户在充值页能看到', K.input('财务工作时间', v.hours, set('hours'))), K.set('没实名能用零钱吗', '', K.select('没实名能用零钱吗', v.noKyc, ['不能', '只能收款'], set('noKyc')))),
        box('红包和转账', K.cells([{ t: '单笔、每天额度和笔数', go: 'AdmLimits.html' }, { t: '风控规则', go: 'AdmRisk.html', pro: 1 }])),
        box('后台安全', num('idle', '多久没操作自动退出后台', '', '分钟')),
        this.kyc(box)))] });
  }
  /* 实名配置：没配好之前，用户不能提交实名 */
  kyc(box) {
    const k = this.state.k || Page.store.get('kyc', { key: 'live', store: 'live', days: '180', who: '客服' }), T = { none: ['没有配置', 'none'], bad: ['校验失败', 'bad'], saved: ['已保存，没生效', 'wait'], live: ['已生效', 'ok'] }, put = o => { const n = { ...k, ...o }; this.setState({ k: n }); return n; }, st = [k.key, k.store].includes('none') ? 'none' : [k.key, k.store].includes('bad') ? 'bad' : k.dirty ? 'saved' : 'live';
    return box(['实名配置 ', K.tag(...T[st])], K.set('资料加密', '姓名和身份证号加密保存', K.tag(...T[k.key])), K.set('证件照片存放', '单独存放，只有审核员能看', K.tag(...T[k.store])), K.set('谁来审核', '', K.select('谁来审核', k.who, ['客服', '客服和财务', '系统管理员'], who => put({ who, dirty: 1 }))), K.set('照片保留多久', '审核结束后开始算', K.select('照片保留多久', k.days, [['30', '30 天'], ['180', '180 天'], ['365', '1 年']], days => put({ days, dirty: 1 }))),
      st === 'none' || st === 'bad' ? K.tip(st === 'none' ? '还没配置好，用户现在不能提交实名。' : '检查没有通过，用户现在不能提交实名。', st === 'bad' ? 'bad' : 'wait') : null,
      K.btns(K.btn('检查配置', () => this.say({ none: '还没有配置', bad: '证件存放位置连不上，请在「第三方服务」里检查', saved: '检查通过，点「让修改生效」', live: '检查通过' }[st]), 'plain'), K.btn('让修改生效', () => { Page.store.set('kyc', put({ dirty: 0 })); this.say('已生效'); }, 'tint', { disabled: st !== 'saved' })));
  }
  layers = {
    diff({ d }) {
      const S = this.state, done = () => { const v = S.v, { mode, app, web, sms, ...rest } = v; Reg.set({ mode, app, web, sms }); Page.store.set('params', rest); this.now_ = { ...v }; Adm.log('修改参数', '注册和安全', d.map(([k, x]) => k + '：' + x).join('；')); this.close(); this.say('已保存，注册页会跟着变'); };
      return K.sheet(this, { title: '保存这些修改？', w: 460, body: [K.kv(d), S.bad ? K.tip(S.bad, 'bad') : K.note('保存后马上生效，并记入操作日志。')], foot: [K.btn('再看看', () => { this.close(); this.setState({ bad: '' }); }, 'plain'), K.btn(S.bad ? '重试' : '保存', () => {
        if (S.out && !S.bad) return this.setState({ bad: S.out === 'fail' ? '没有保存成功，你的修改还在，可以重试。' : '刚刚有人改过这里。重试会用你的修改覆盖。' });
        this.setState({ bad: '' }); done(); })] });
    }
  };
}
Page.mount(Component);
