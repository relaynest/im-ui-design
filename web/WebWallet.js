// 网页版钱包：充值、提现、转账都能在电脑上完成，付款要核对收款人和金额，再输支付密码
const P = Payout;
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { h: false }; const id = TopUp.here(); if (id) { this.state.up = { id }; this.stack = [{ name: 'up', data: {} }]; } else if (p.start === 'up') { this.state.up = { a: '500' }; this.stack = [{ name: 'up', data: {} }]; } }
  /* 网址里的单号只在充值窗口开着时留着，刷新后接着看这一笔；关掉窗口、换品牌就去掉 */
  close() { TopUp.at(''); super.close(); }
  moved() { TopUp.at(''); super.moved(); }
  demo() { return Pay.demo(this).concat([['提现单', Object.keys(P.WD).map(s => [s, P.WD[s][0]]), P.req().st, st => { P.set({ st, why: st === 'rej' ? P.WHY[0] : '' }); this.forceUpdate(); }]]); }
  view() {
    const S = this.state, r = P.req(), w = Pay.pending();
    return h('div.ww', {}, h('h1', {}, '钱包'), w && K.tip('有一笔付款还没查清，查清之前不能再付。', 'wait', h('button', { type: 'button', onclick: () => Pay.open(this, { k: w.k, kind: w.kind }) }, '去查询')),
      h('div.ww-top', {}, h('section.ww-bal', {}, h('div', {}, '零钱（元）', h('button', { type: 'button', onclick: () => this.setState({ h: !S.h }) }, S.h ? '显示' : '隐藏')), h('strong', {}, S.h ? '＊＊＊＊' : K.yuan(P.BAL)), h('span', {}, h('button.on', { type: 'button', onclick: () => { this.setState({ up: { a: '500' } }); this.open('up'); } }, '充值'), h('button', { type: 'button', onclick: () => { this.setState({ wd: { s: P.live() ? 3 : 0, a: '500', k: 'card', pin: '' } }); this.open('wd'); } }, '提现'), h('button', { type: 'button', 'data-f': 'transfer', onclick: () => this.open('who') }, '转账'))),
        h('section.k-card', {}, K.title('提现收款资料'), h('div.ww-cards', {}, h('div', { style: 'background:#8E2F26' }, h('b', {}, '工商银行'), '＊＊＊＊ 6021'), h('div', { style: 'background:#27508C' }, h('b', {}, '建设银行'), '＊＊＊＊ 3377')), K.note('收款码 ', P.acc('wx').st === 'ok' ? '微信可用' : '微信' + P.ST[P.acc('wx').st][0], '，', P.acc('ali').st === 'ok' ? '支付宝可用' : '支付宝' + P.ST[P.acc('ali').st][0], '。添加和更换请在手机 App 里操作。'))),
      (P.live() || r.st === 'rej' || r.st === 'back') && K.tip(['提现 ' + K.yuan(r.fen) + ' 元：' + P.WD[r.st][0], r.why ? '。原因：' + r.why : ''], r.st === 'rej' ? 'bad' : 'info', h('button', { type: 'button', onclick: () => { this.setState({ wd: { s: 3 } }); this.open('wd'); } }, '看进度')),
      h('section.k-card', {}, K.title('最近账单', h('a', { href: 'WebBills.html' }, '全部账单')), K.table([{ t: '名称', w: '34%' }, '类型', '时间', { t: '金额（元）', al: 'right' }, '状态'], Acct.bills().slice(0, 5).map(b => [{ t: b.n, i: b.i || 'koi' }, b.k, b.at, Acct.sign(b.fen), { t: b.st, c: /待|等/.test(b.st) ? 'wait' : b.st === '已领完' ? 'none' : /驳回/.test(b.st) ? 'bad' : 'ok' }]), { label: '最近账单' })));
  }
  layers = { ...Pay.layers,
    who() { return K.sheet(this, { title: '转账给谁', body: K.cells(Chats.P.map(p => ({ t: p.n, s: '账号 ' + p.acc, img: p.i, go: () => Pay.open(this, { k: p.k, kind: 'tr' }) }))) }); },
    up() {
      const S = this.state.up, set = o => this.setState(s => ({ up: { ...s.up, ...o } })), fen = Pay.fen(S.a), quit = () => this.close(), soon = TopUp.soon() && K.tip(TopUp.soon(), 'wait'), see = id => { TopUp.at(id); set({ id, a: '500', ed: 0, e: '' }); };
      const say = w => K.sheet(this, { title: '充值', body: K.state({ kind: 'wait', t: w.t, s: w.go === 'help' ? w.s + '客服在手机 App 的「帮助」里。' : w.s, more: w.o && h('div', { style: 'align-self:stretch;margin-top:6px;text-align:left' }, K.kv(TopUp.rows(w.o))) }), foot: [w.again && K.btn('另开一笔', () => see(''), 'plain'), w.go === 'help' ? K.btn('知道了', quit) : w.go === 'bills' ? K.btn(w.b, 'WebBills.html') : K.btn(w.b, () => see(w.id || ''))] });
      if (!S.id || S.ed) {
        const w = S.id ? TopUp.why(TopUp.get(S.id), 'edit') : TopUp.closed(); if (w) return say(w);
        const go = () => { if (!fen) return set({ e: K.moneyErr(S.a) }); this.turn(() => TopUp.make(fen, TopUp.here() || S.id), r => { if (r.stop) return set({ e: '' }); if (r.e || r.no) return set({ e: r.e || r.no }); TopUp.at(r.o.id); set({ id: r.o.id, ed: 0, e: '' }); }); };
        return K.sheet(this, { title: '充值到零钱', body: [soon, K.moneyField({ label: '充值金额（元）', value: S.a, on: a => set({ a, e: '' }), err: S.e, enter: go }), K.note('转到平台收款账户，财务核对后存入零钱。')], foot: K.btn('下一步', go) });
      }
      const o = TopUp.get(S.id), done = TopUp.sent(o), w = TopUp.why(o, done ? 'done' : 'pay'), E = o && TopUp.END[o.st]; if (w) return say(w);
      if (E) return K.sheet(this, { title: '充值结果', body: [K.state({ kind: o.st === 'ok' ? 'ok' : 'bad', icon: o.st === 'ok' ? 'check' : 'close', t: E[0], s: E[1] }), K.kv(TopUp.result(o))], foot: [o.st === 'rej' && K.btn('重新充值', () => see(''), 'plain'), K.btn('知道了', quit)] });
      const row = [['附言', h('b', {}, o.code)], ['单号', o.id]];
      if (done) return K.sheet(this, { title: '已提交', body: [K.state({ kind: 'wait', icon: 'clock', t: '等财务核对', s: '核对后存入零钱，会在「支付助手」通知你。' }), K.kv([['充值金额', K.yuan(o.fen) + ' 元'], ...row])], foot: K.btn('知道了', quit) });
      /* 每一步都先读最新状态：在别处改过金额、撤回或提交过，上面会换成说明，这里就不再往下走 */
      const send = () => { const x = TopUp.get(S.id); if (x && x.st === 'new' && !x.pic) return set({ e: '请先上传转账截图' }); this.turn(() => TopUp.submit(S.id), r => set({ e: (r && r.no) || '' })); };
      return K.sheet(this, { title: '转账并上传凭证', w: 460, body: [soon, h('div.pay-amt', {}, '¥ ', K.yuan(o.fen)), K.kv([['银行', '[后台填写收款银行]'], ['户名', '[后台填写公司户名]'], ['账号', '0000 0000 0000 0000'], ...row]), K.note('用你本人的银行卡转。附言一定要写，财务靠它找到你的钱。已经转了的，留好凭证，不要再转一次。'), K.btn(o.pic ? '转账截图已上传，点一下可换' : '上传转账截图', () => this.turn(() => TopUp.pic(S.id), r => set({ e: (r && r.no) || '' })), 'plain'), K.err(S.e)], foot: [K.btn('返回修改', () => set({ ed: 1, a: TopUp.text(o.fen), e: '' }), 'plain'), K.btn('我已转账，提交', send)] });
    },
    wd() {
      const S = this.state.wd, set = o => this.setState(s => ({ wd: { ...s.wd, ...o } })), quit = () => this.close(), fen = Pay.fen(S.a), a = P.acc(S.k || 'card'), r = P.req();
      if (S.s === 3) return K.sheet(this, { title: '提现进度', body: [h('div.pay-amt', {}, '¥ ', K.yuan(r.fen)), K.kv([['状态', K.tag(...P.WD[r.st])], ['转到', r.to], ['手续费', '不收'], r.why && ['原因', r.why, true], ['单号', r.id]])], foot: [['rej', 'back', 'done'].includes(r.st) && K.btn(r.st === 'done' ? '再提一笔' : '修改后重新提交', () => set({ s: 0, a: String(r.fen / 100), k: r.k, pin: '' }), 'plain'), K.btn('知道了', quit)] });
      if (S.s === 1) return K.sheet(this, { title: '核对提现', body: [h('div.pay-amt', {}, '¥ ', K.yuan(fen)), K.kv([['转到', P.label(S.k)], ['收款人', '宁*（本人）'], ['手续费', '不收'], ['提交后', '这笔钱会先冻结']])], foot: [K.btn('返回修改', () => set({ s: 0 }), 'plain'), K.btn('确认，输支付密码', () => set({ s: 2, pin: '', e: '' }))] });
      if (S.s === 2 && PayPin.now().pin === 'locked') return K.sheet(this, { title: '支付密码已锁定', body: [P.lockView(), S.find && K.note('打开 App，进入「我 → 钱包 → 支付设置 → 忘记支付密码」。')], foot: [K.btn('忘记密码', () => set({ find: 1 }), 'plain'), K.btn('知道了', quit)] });
      if (S.s === 2) return K.sheet(this, { title: '输入支付密码', body: [K.kv([['提现', K.yuan(fen) + ' 元'], ['转到', P.label(S.k)]]), K.pin(S.pin, pin => set({ pin, e: '' }), S.e), K.note('忘记支付密码，请在手机 App 的「支付安全」里找回。')], foot: [K.btn('返回', () => set({ s: 1 }), 'plain'), K.btn('提现', () => this.turn(() => P.submit(S.pin, fen, S.k), r => set(r.ok ? { s: 3 } : r.stop || r.no ? { s: 0, pin: '', e: r.stop || r.no } : { pin: '', e: r.e || '' })), 'primary', { disabled: S.pin.length < 6 })] });
      const bad = { none: '还没有添加，请在手机 App 里添加', wait: '新收款码在安全等待期，请稍后提现', stale: '实名资料变更过，请在手机 App 里重新绑定' }[a.st], go = () => bad ? 0 : !fen ? set({ e: K.moneyErr(S.a) }) : fen > P.BAL ? set({ e: '零钱不够，最多可提 ' + K.yuan(P.BAL) + ' 元' }) : set({ s: 1, e: '' });
      return K.sheet(this, { title: '提现', body: [K.field({ label: '转到', opts: ['card', 'wx', 'ali'].map(k => [k, P.label(k)]), value: S.k, on: k => set({ k }), err: bad }), K.moneyField({ label: '提现金额（元）', value: S.a, on: a => set({ a, e: '' }), err: S.e, hint: '零钱余额 ' + K.yuan(P.BAL) + ' 元，不收手续费', enter: go })], foot: K.btn('下一步', go, 'primary', { disabled: !!bad }) });
    }
  };
}
Page.mount(Component);
