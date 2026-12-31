// 注册和参数：分四组，各组自己保存，切换不丢没保存的；「全部」是四组放在一页。只记自己改过的项，保存时读最新的合并（K.draft、K.review）。注册方式改完后，App 和网页版的注册页会跟着变（../shared/auth.js 的 Reg）
const MODE = [['closed', '关闭注册', '不能注册新账号，老用户照常登录'], ['invite', '邀请注册', '要有邀请码才能注册'], ['open', '开放注册', '谁都能注册，邀请码选填']];
const WAY = [['account', '账号注册', '账号和密码，不用短信'], ['sms', '短信注册', '手机号加短信验证码']];
const BASE = { ...TopUp.BASE, noKyc: '不能', idle: '30', invite: '20', area: '中国、马来西亚' };
const N = { wallet: '零钱功能', recharge: '充值', stopAt: '几点停用充值', topup: '单笔充值最多', hours: '财务工作时间', noKyc: '没实名能用零钱吗', idle: '自动退出后台', invite: '每人最多邀请', area: '可以注册的地区', mode: '注册开关', app: 'App 注册方式', web: '网页版注册方式', sms: '短信服务' };
const word = (k, x) => ({ mode: MODE, app: WAY, web: WAY.concat([['follow', '跟随 App']]) }[k] || []).find(a => a[0] === x)?.[1] || (k === 'stopAt' ? TopUp.when(x) : '') || (typeof x === 'boolean' ? (x ? '已开通' : '未开通') : x || '（没填）');
/* 充值上限是金额，可以带角分，规则在 ../shared/topup.js；邀请人数、退出分钟数只填大于 0 的整数，最多 9 位。0 都不接受，不当成不限或停用 */
const NUM = ['topup', 'invite', 'idle'], badNum = (k, x) => (k === 'topup' ? TopUp.badCap(x) : !String(x).trim() ? '还没有填' : K.int(x) > 0 ? '' : /^\d{10,}$/.test(K.whole(x)) ? '太大了，最多 9 位数' : '要填大于 0 的整数');
/* 零钱、充值的开关和充值上限：只有系统管理员能改。打开时、点保存时、确认写入前都查一次，别人能看不能改 */
const GATE = ['wallet', 'recharge', 'stopAt', 'topup'], NOW = '2026-12-28T10:30', brandName = () => '示例品牌' + (Page.sample.id() ? '乙' : '甲'), guard = ch => (ch.some(k => GATE.includes(k)) && !Adm.can('entry') ? Adm.deny + '零钱和充值的开关、充值上限只有系统管理员能改，还是原来的设置。' : Adm.can('conf') ? '' : Adm.deny + '这些设置只有系统管理员能改，还是原来的设置。');
/* 四组：[编号, 名称, 这一组有哪几项] */
const GRP = [['reg', '注册与邀请', ['mode', 'app', 'web', 'sms', 'invite', 'area']], ['pay', '钱包', ['wallet', 'recharge', 'stopAt', 'topup', 'hours', 'noKyc']], ['safe', '登录安全', ['idle']], ['kyc', '实名', []]], ALL = GRP.flatMap(g => g[2]);
/* 已经到了停用时间时，「现在」就是那个时间，下一次要定得更晚。改了充值开关或停用时间，就重新算到没到时间 */
const now = L => (TopUp.halt({ ...L, wallet: '开启' }) === 'due' && L.stopAt > NOW ? L.stopAt : NOW), same = (V, L) => V.recharge === L.recharge && V.stopAt === L.stopAt, next = (V, L) => ({ ...V, due: same(V, L) ? L.due : '' });
/* 充值现在能不能用。V 是已经保存的设置，或者还没保存的预览；用户两端也按 TopUp.halt 判断 */
const stat = (V, saved) => {
  const s = TopUp.halt(V); if (s === 'wallet') return '零钱关着，充值、提现都不能用，「充值」选什么都一样。' + (Feat.all().wallet ? '' : '「功能开关和品牌」里的零钱也关着，要两处都打开。') + '已经提交的充值照常核对。';
  return (s ? (!saved ? '不能充值。' : s === 'due' ? '充值已停用（' + TopUp.when(V.stopAt) + ' 到了停用时间）。' : '充值已停用。') : V.recharge === '定时停用' ? '能充值，到 ' + TopUp.when(V.stopAt) + ' 停用（北京时间）。' : '能充值。') + '能提现，能看账单。已经提交的充值照常核对。';
};
/* 这次开关影响到的充值单：只数用户真的开出来的，不算固定示例 */
const hit = () => { const l = TopUp.all(), n = st => l.filter(o => o.st === st).length; return [['还没提交的', n('new')], ['等核对的', n('wait')]]; };
/* 改了会怎样，保存前说清楚。轮到保存时会再算一遍，和管理员看到的不一样就先不保存（K.review） */
const effect = V => {
  const L = live(), [[, n], [, m]] = hit(), rest = '还没提交的 ' + n + ' 笔停在原处，不作废；等核对的 ' + m + ' 笔照常核对。', was = TopUp.halt(L), to = TopUp.halt(next(V, L));
  if (was === 'wallet' && to === was && (V.wallet !== L.wallet || !same(V, L))) return '零钱现在就关着，保存后充值、提现还是不能用。' + rest;
  if (V.wallet !== L.wallet) return V.wallet === '关闭' ? '保存后马上生效：充值、提现都停，用户看到「零钱暂未开放」。' + rest : '保存后零钱恢复。' + (to ? '充值还是停用的。' + rest : '充值也恢复，还没提交的 ' + n + ' 笔可以接着提交。');
  if (V.recharge === '停用' && L.recharge !== '停用') return was ? '充值现在就停着，保存后一直停用，直到重新开启。' + rest : '保存后马上停用，用户的充值页立刻换成说明，不等他们办完。' + rest;
  if (V.recharge === '定时停用' && !same(V, L)) return (was ? '保存后马上恢复充值，到 ' + TopUp.when(V.stopAt) + ' 再停用。' : '到 ' + TopUp.when(V.stopAt) + ' 停用。') + '按北京时间。在这之前充值页会一直提示，可以照常转账和提交；到时' + rest + '只在充值页提示，不发推送。';
  if (V.recharge === '开启' && L.recharge !== '开启') return was ? '保存后马上恢复充值，还没提交的 ' + n + ' 笔可以接着提交。' : '保存后不再定时停用，充值照常。';
  return '保存后马上生效，并记入操作日志。';
};
/* 现在的设置，每次现读。注册几项存在 reg（App 和网页版也读），其余存在 params，甲、乙分开（充值上限和财务时间 App、网页版也读）；保存时各写各的，没改的不写 */
const REG = ['mode', 'app', 'web', 'sms'], live = () => { Page.store.load(); return { ...BASE, ...TopUp.S.get('params', {}), topup: TopUp.capText(), ...Reg.get() }; };
const write = o => { const reg = {}, rest = {}; Object.keys(o).forEach(k => { (REG.includes(k) ? reg : rest)[k] = o[k]; }); if (Object.keys(reg).length) Reg.set(reg); if (rest.recharge || rest.stopAt) rest.due = ''; if (Object.keys(rest).length) TopUp.S.set('params', { ...TopUp.S.get('params', {}), ...rest }); };
/* 实名配置单独生效：已生效的值存在 kyc，草稿和检查结果只在这一页 */
const KYC = { key: 'live', store: 'live', days: '180', who: '客服' }, DAYS = [['30', '30 天'], ['180', '180 天'], ['365', '1 年']], WHO = ['客服', '客服和财务', '系统管理员'], kycAll = () => { Page.store.load(); return { ...KYC, ...Page.store.get('kyc', {}) }; }, kycLive = () => { const k = kycAll(); return { who: k.who, days: k.days }; };
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) {
    super(p); this.state = { g: p.g === 'all' || GRP.some(g => g[0] === p.g) ? p.g : 'reg' };
    this.main = { d: K.draft(), live, name: k => N[k], word, no: guard, denied: ch => this.denied(ch), row: (k, a, b) => k === 'recharge' && b === '定时停用' && a + ' → 定时停用，' + TopUp.when(this.main.d.val('stopAt', live())), wrong: v => (v.recharge === '定时停用' && !same(v, live()) && !(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v.stopAt) && v.stopAt > now(live())) ? '停用时间要填完整，并且晚于现在（示例里现在是 ' + TopUp.when(now(live())) + '）' : NUM.some(k => badNum(k, v[k])) ? NUM.filter(k => badNum(k, v[k])).map(k => N[k] + badNum(k, v[k])).join('；') : (v.app === 'sms' || v.web === 'sms') && !v.sms ? '短信服务没有开通，不能用短信注册' : ''), set: write, log: (t, as, ch) => (ch.some(k => GATE.includes(k)) ? Adm.log('修改零钱和充值开关', brandName(), t + '。结果：成功', as) : Adm.log('修改参数', '注册和安全', t, as)),
      title: '保存这些修改？', ok: '保存', done: '已保存，已生效', note: effect, hit, sample: { mode: ['closed', 'invite', 'open'], web: ['account', 'follow'], hours: ['工作日 10:00 到 16:00', '每天 9:00 到 21:00', '工作日 9:00 到 17:00'], topup: ['20000', '30000', '10000'], idle: ['20', '40', '60'], invite: ['10', '15', '25'] } };
    this.kyc_ = { d: K.draft(), live: kycLive, name: k => ({ who: '谁来审核', days: '被驳回的资料保留多久' })[k], word: (k, x) => (k === 'days' ? DAYS.find(a => a[0] === x)[1] : x), wrong: (v, page) => ({ none: '还没有配置，不能生效', bad: '检查没有通过，不能生效' })[page.checked()] || '', no: () => (Adm.can('conf') ? '' : Adm.deny), set: o => Page.store.set('kyc', { ...kycAll(), ...o }),
      title: '让这些修改生效？', ok: '生效', done: '已生效', note: () => '只改实名配置，不影响其他参数。', sample: { days: ['365', '30', '180'], who: WHO } };
  }
  /* 没有权限：开关还是原来的值，丢掉这几项草稿，别的修改留着；谁想改、想改成什么也记一条 */
  denied(ch) {
    const L = live(), l = ch.filter(k => GATE.includes(k)), t = l.map(k => N[k] + '：' + word(k, L[k]) + ' → ' + word(k, this.main.d.val(k, L))).join('；'); l.forEach(k => this.main.d.drop(k)); this.forceUpdate();
    if (l.length && !Page.mem.get('gate', '')) this.turn(() => { Adm.log('修改零钱和充值开关', brandName(), t + '。结果：没有权限，没有改动'); });
  }
  demo() { return [['定时停用', [['', '还没到时间'], ['1', '到时间了']], TopUp.S.get('params', {}).due || '', due => { TopUp.S.set('params', { ...TopUp.S.get('params', {}), due }); this.forceUpdate(); }], ['保存结果', [['', '成功'], ['fail', '保存失败'], ['old', '别人刚改过']], this.state.out || '', out => this.setState({ out })], ['实名配置', [['live', '已生效'], ['none', '没有配置'], ['bad', '校验失败']], this.checked(), chk => { this.kyc_.d.clear(); this.setState({ chk }); }]]; }
  /* 检查结果：none 没有配置，bad 没通过，live 通过 */
  checked() { const k = kycAll(), c = this.state.chk; return c || ([k.key, k.store].includes('none') ? 'none' : [k.key, k.store].includes('bad') ? 'bad' : 'live'); }
  put(o, x) { Object.keys(x).forEach(k => o.d.put(k, x[k], x[k], o.seen)); this.setState({ e: '' }); }
  /* 现在这一组：草稿只看这几项，保存也只存这几项 */
  scope() { const g = GRP.find(g => g[0] === this.state.g); return { ...this.main, d: this.main.d.part(g ? g[2] : ALL) }; }
  save() { const o = this.scope(), L = o.d.settle(live()), mine = this.state.g === 'all' ? ALL : GRP.find(g => g[0] === this.state.g)[2], n = NUM.find(k => mine.includes(k) && badNum(k, o.d.val(k, L))), e = o.d.keys(L).length ? o.wrong(o.d.merge(L)) : ''; if (!o.d.keys(L).length) return this.say('没有修改'); const no = guard(o.d.keys(L)); if (no) { this.ask('no', this.no_(no)); return this.denied(o.d.keys(L)); } if (n) return this.setState({ ne: 1, e: '' }, () => { const i = document.querySelector('[data-k=' + n + ']'); if (i) i.focus(); }); if (e) return this.setState({ e }); this.setState({ rv: null }); this.open('sv'); }
  /* 画面上的就是最新的、没有冲突，直接生效；否则先列出来核对 */
  apply() {
    if (!Adm.can('conf')) return this.ask('no', this.no_(Adm.deny)); const o = this.kyc_, seen = o.seen, L = kycLive(), ch = o.d.keys(L), now = JSON.stringify(L), differ = now !== JSON.stringify(seen) || ch.some(k => o.d.clash(k, L));
    if (differ || this.state.out) { this.setState({ rv: differ ? { step: 1, ack: now } : null }); return this.open('kyc'); }
    if (o.wrong(0, this)) return this.forceUpdate(); o.set(Object.fromEntries(ch.map(k => [k, o.d.val(k, L)]))); o.d.clear(); this.forceUpdate(); this.say(o.done);
  }
  view() {
    const S = this.state, o = this.main, v = o.d.merge(o.seen = o.d.settle(live())), set = k => x => this.put(o, { [k]: x }), box = (t, ...c) => h('section.k-card.adm-set', {}, h('h2', {}, t), c), num = (k, t, s, u, tag) => { const e = S.ne && badNum(k, v[k]), money = k === 'topup', off = !can || money && !own; return K.set([t, tag && ' ', tag], s, h('div.adm-num', {}, [K.input(t, o.d.text(k, o.seen) ?? v[k], x => { x = money ? K.money(x) : K.whole(x); o.d.put(k, x, badNum(k, x) ? x : money ? TopUp.text(K.fen(x)) : String(K.int(x)), o.seen); this.setState({ e: '' }); }, { inputmode: money ? 'decimal' : 'numeric', 'data-k': k, disabled: off, 'aria-invalid': e ? 'true' : null, 'aria-describedby': e ? 'e-' + k : null }), h('span', { style: 'min-width:30px' }, u), e && h('span.k-err', { id: 'e-' + k, role: 'alert' }, N[k] + e)])); };
    const pick = (list, k) => h('div.adm-pick', { role: 'radiogroup' }, list.map(([x, t, s]) => h('button', { type: 'button', role: 'radio', disabled: !can, 'aria-checked': v[k] === x, onclick: () => set(k)(x) }, h('span', {}, h('b', {}, t), h('small', {}, s)), v[k] === x && h('em', {}, '已选'))));
    const web = v.web === 'follow' ? v.app : v.web, on = v.mode !== 'closed', own = Adm.can('entry'), can = Adm.can('conf'), L = o.seen, demo = K.tag('演示', 'info'), me = brandName(), cut = TopUp.halt(L), all = S.g === 'all', left = g => o.d.part(g[2]).keys(L).length;
    const part = { reg: () => [box('注册开关', pick(MODE, 'mode')),
        box('注册方式', h('b', {}, 'App'), pick(WAY, 'app'), h('b', {}, '网页版'), pick([['follow', '跟随 App', '现在是' + WAY.find(w => w[0] === v.app)[1]]].concat(WAY), 'web'),
          K.tip([!on ? '已关闭注册，登录页不显示注册入口。' : ['用户看到的效果：App ' + WAY.find(w => w[0] === v.app)[1] + '，网页版 ' + WAY.find(w => w[0] === web)[1] + '，邀请码' + (v.mode === 'invite' ? '必填' : '选填') + '。']], 'info'),
          can && K.btns(K.btn('示例：App 短信、网页账号', () => this.put(o, { app: 'sms', web: 'account', sms: true }), 'plain'), K.btn('示例：都用账号', () => this.put(o, { app: 'account', web: 'follow' }), 'plain')),
          K.set('短信服务', '没开通时，登录和找回密码也只显示账号方式', K.switch(v.sms, () => set('sms')(!v.sms), '短信服务', !can)),
          num('invite', '每人最多邀请', '按天算，只数注册成功的', '人', demo), K.set('可以注册的地区', '', K.input('可以注册的地区', v.area, set('area'), { disabled: !can })))],
      pay: () => [box('零钱、充值和提现', !own && K.tip('你现在是' + Adm.name + '，零钱和充值的开关、充值上限只能看。能改的是系统管理员。', 'info'),
          K.kv([['所有品牌的零钱', h('span', {}, Feat.all().wallet ? '开着　' : '关着，所有品牌都不能用　', h('a.k-link', { href: 'AdmFeatures.html' }, '去看'))], [me + '的零钱', L.wallet === '关闭' ? '关着，只影响' + me : '开着'], [me + '的充值', cut && cut !== 'wallet' ? '停着，只影响' + me + '。提现、已经提交的充值照常' : cut ? '零钱关着，不能充值' : '开着']]),
          K.set(me + '的零钱', '只管' + me + '。关闭后 App 和网页版都看不到零钱，充值、提现都停', K.select('零钱功能', v.wallet, ['开启', '关闭'], set('wallet'), !own)), K.set([me + '的充值 ', demo], '停用马上生效，能提前安排的选定时停用。停用后不能新开，也不能提交没送审的，已经送审的照常核对', K.select('充值', v.recharge, ['开启', '定时停用', '停用'], set('recharge'), !own)), v.recharge === '定时停用' && K.set('几点停用充值', '按北京时间，请至少提前 24 小时。到时间前，充值页会一直提示', K.input('几点停用充值', v.stopAt, set('stopAt'), { type: 'datetime-local', min: now(L), disabled: !own, style: 'width:236px' })), K.tip('现在：' + stat(L, 1), 'info'), (v.wallet !== L.wallet || !same(v, L)) && K.tip('保存以后：' + stat(next(v, L)), 'wait'), num('topup', '单笔充值最多', '只管' + me + '，可以带角分。调低后，已经开出来的不变', '元', demo), K.set('钱包币种', '', '人民币（¥）'), K.set('提现手续费', '', '不收'), K.set('财务工作时间', '用户在充值页能看到', K.input('财务工作时间', v.hours, set('hours'), { disabled: !can })), K.set('没实名能用零钱吗', '', K.select('没实名能用零钱吗', v.noKyc, ['不能', '只能收款'], set('noKyc'), !can))),
        box('红包和转账', K.cells([{ t: '单笔、每天额度和笔数', go: 'AdmLimits.html' }, { t: '风控规则', go: 'AdmRisk.html', pro: 1 }]))],
      safe: () => [box('后台安全', num('idle', '多久没操作自动退出后台', '只算人的操作，自动刷新、收消息不算', '分钟', demo)), box('登录保护', K.cells([{ t: '输错次数、锁定时间、IP 名单', go: 'AdmAdmins.html' }]))],
      kyc: () => [this.kyc(box)] };
    return K.admin({ title: '注册和参数', right: S.g !== 'kyc' && can && K.btn('保存修改', () => this.save()), body: [Adm.conf(), K.toolbar(K.chips(GRP.map(g => [g[0], g[1] + (left(g) ? '（改了 ' + left(g) + ' 项）' : '')]).concat([['all', '全部']]), S.g, g => this.setState({ g, e: '', ne: 0 }))), K.err(S.e), S.g !== 'kyc' && K.moved(this, { ...o, d: this.scope().d }),
      all ? h('div.k-grid', {}, h('div.adm-col', {}, part.reg()), h('div.adm-col', {}, part.pay(), part.safe(), part.kyc())) : h('div.adm-col.adm-one', {}, part[S.g]())] });
  }
  /* 实名配置：没配好之前，用户不能提交实名 */
  kyc(box) {
    const o = this.kyc_, L = o.seen = o.d.settle(kycLive()), k = o.d.merge(L), c = this.checked(), T = { none: ['没有配置', 'none'], bad: ['校验失败', 'bad'], saved: ['已保存，没生效', 'wait'], live: ['已生效', 'ok'] }, st = c !== 'live' ? c : o.d.keys(L).length ? 'saved' : 'live';
    return box(['实名配置 ', K.tag(...T[st]), ' ', K.tag('演示', 'info')], K.moved(this, o), K.set('资料加密', '姓名和身份证号加密保存', K.tag(...T[c === 'none' ? 'none' : 'live'])), K.set('证件照片存放', '单独存放，只有审核员能看', K.tag(...T[c])), K.set('谁来审核', '审核权限要另外授权，不跟着改配置的权限走', K.select('谁来审核', k.who, WHO, who => this.put(o, { who }), !Adm.can('conf'))), K.set('被驳回的资料保留多久', '驳回后开始算，没被驳回的不按这个删', K.select('被驳回的资料保留多久', k.days, DAYS, days => this.put(o, { days }), !Adm.can('conf'))),
      st === 'none' || st === 'bad' ? K.tip(st === 'none' ? '还没配置好，用户现在不能提交实名。' : '检查没有通过，用户现在不能提交实名。', st === 'bad' ? 'bad' : 'wait') : null,
      Adm.can('conf') && K.btns(K.btn('检查配置', () => this.say({ none: '还没有配置', bad: '证件存放位置连不上，请在「第三方服务」里检查', saved: '检查通过，点「让修改生效」', live: '检查通过' }[st]), 'plain'), K.btn('让修改生效', () => this.apply(), 'tint', { disabled: st !== 'saved' })));
  }
  layers = { sv: () => K.review(this, this.scope()), kyc: () => K.review(this, this.kyc_) };
}
Page.mount(Component);
