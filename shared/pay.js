/*
 * 付款流程，电脑端弹窗用：填金额 → 核对收款对象 → 支付密码 → 提交中 → 结果。
 *
 * 只有收到明确的「没有付款」才能重新付。结果不明时先查原来那笔，查清之前不能再付第二笔。
 * 一按「付款」就先存下这笔单（Page.store 的 pending：单号、对象、类型、金额，不存密码），再去提交。
 * 单子按示例品牌分开；等结果时换了品牌，结果仍记到付款的那个（Page.sample.later）。
 * 刷新、换页面、换到 App 或网页版，看到的都是同一笔；结果按单号记在 orders，同一单号只记一次。
 * 余额、账单、额度，以及支付密码的剩余次数和锁定时间（PayPin）都在 acct.js，界面不写死。
 *
 * 用法：页面类里 layers 合并 Pay.layers，再调用 Pay.open(this, { k: 'mom', kind: 'tr' })
 *   kind：tr 转账 / rp 红包
 */
(function () {
  const CFG = { out: 'ok', balance: 128650, groupPacket: true };
  const Pay = {
    cfg: () => { const p = PayPin.now(); return { ...CFG, ...Acct.S.get('pay', {}), ...p, ...Acct.lim() }; },
    put: o => Acct.S.set('pay', { ...Acct.S.get('pay', {}), ...o }),
    pending: () => { Acct.S.load(); return Acct.S.get('pending', null); },
    /* 存单：只留这几项 */
    save(tx) { const c = Chats.get(tx.k), o = { n: c.n, i: c.i, grp: c.g ? 1 : 0, ts: Date.now(), sb: Page.sample.id() }; ['id', 'k', 'kind', 'fen', 'memo', 'luck', 'count', 'only', 'at'].forEach(k => { if (tx[k] != null && tx[k] !== '') o[k] = tx[k]; }); Acct.S.set('pending', o); return o; },
    orders: () => { Acct.S.load(); return Acct.S.get('orders', []); },
    order: id => Pay.orders().find(o => o.id === id),
    /* 查清了：按单号记一次，付成了就扣零钱、进账单，并在聊天里补上这条消息。单子上记着付款时的品牌（sb），都记到那一个里 */
    finish: (tx, st) => (tx.sb === undefined ? Pay.end_(tx, st) : Page.sample.run(tx.sb, () => Pay.end_(tx, st))),
    end_(tx, st) {
      const w = Pay.pending(); if (w && w.id === tx.id) Acct.S.set('pending', undefined);
      if (!Pay.order(tx.id)) { Acct.S.set('orders', Pay.orders().concat({ ...tx, st })); if (st === 'ok') Acct.move(-tx.fen); }
      if (st === 'ok' && !Chats.get(tx.k).l.some(m => m.tx === tx.id)) Chats.add(tx.k, tx.kind === 'rp' ? { tx: tx.id, packet: tx.memo || '恭喜发财', fen: tx.fen, mine: 1, luck: tx.luck, count: tx.count, only: tx.only } : { tx: tx.id, card: { kind: 'tr', fen: tx.fen, s: '等对方收款', st: 'wait', memo: tx.memo } });
    },
    /* 红包种类，核对、结果、聊天里都用这一句 */
    rpText: x => (x.only ? '专属，只有' + x.only + '能领' : (x.luck ? '拼手气' : '普通') + '，' + (x.count || 1) + ' 个'),
    each: x => (x.kind === 'rp' && x.count > 1 && !x.luck ? x.fen / x.count : x.fen) / 100,
    OUT: [['ok', '直接成功'], ['slowok', '超时，再查成功'], ['slowfail', '超时，再查没付'], ['fail', '明确失败'], ['off', '断网']],
    PIN: [['ok', '已设置'], ['none', '没设置'], ['locked', '已锁定']],
    demo: p => { const c = Pay.cfg(), put = o => { Pay.put(o); p.forceUpdate(); }; return [['支付密码', Pay.PIN, c.pin, pin => { PayPin.put(pin); p.forceUpdate(); }], ['付款结果', Pay.OUT, c.out, out => put({ out })]]; },
    fen: s => K.fen(s), // 金额规则在 kit.js，所有金额框共用
    no: () => 'SAMPLE' + String(Date.now()).slice(-8),
    open(page, o) {
      const pend = Pay.pending(), kind = o.kind === 'rp' ? 'packet' : 'transfer';
      if (!pend && !Feat.get(kind)) { const x = Acct.off(o.kind); return page.ask('off', { title: x.t, text: '平台现在没有开启这个功能。', info: true }); }
      page.setState({ pay: { step: pend ? 'check' : 'form', amt: o.kind === 'rp' ? '88' : '', count: '5', luck: 0, memo: o.kind === 'rp' ? '元旦快乐' : '', pin: '', err: {}, ...o, ...(pend || {}) } });
      page.closeAll(); page.open('pay');
    },
    submit(page) {
      const S = page.state.pay, c = Pay.cfg(), set = o => page.setState(s => ({ pay: { ...s.pay, ...o } })); // cfg 每次都重新读存储
      if (S.step !== 'pin') return; // 连点两下，只算一次
      const w = Pay.pending(); if (w) return set({ ...w, step: 'check', pin: '' }); // 别的页面刚付了一笔还没查清
      if (c.pin !== 'ok') return set({ pin: '', step: c.pin, err: {} }); // 别的页面刚锁定，这边停下，不生成单号
      if (S.pin.length < 6) return set({ err: { pin: '请输入 6 位支付密码' } });
      if (S.pin === '000000') { // 示例里 000000 当作输错
        const p = PayPin.wrong();
        return set({ pin: '', step: p.pin === 'locked' ? 'locked' : 'pin', err: { pin: '支付密码不对，还能再试 ' + p.left + ' 次' } });
      }
      const grp = S.kind === 'rp' && Chats.get(S.k).g, no = Acct.check(S.kind, S.fen, grp ? +S.count : 1); if (no) return set({ step: 'form', pin: '', amt: Pay.each(S).toFixed(2), err: { amt: no.s } }); // 填完以后额度、开关可能变了
      const tx = Pay.save({ id: Pay.no(), k: S.k, kind: S.kind, fen: S.fen, memo: S.memo, luck: grp ? S.luck : null, count: grp ? +S.count : null, at: '今天 10:32' });
      PayPin.good(); set({ step: 'busy', pin: '', id: tx.id });
      Page.sample.later(() => {
        if (c.out === 'ok') return Pay.done(page, tx);
        if (c.out === 'fail') { Pay.finish(tx, 'fail'); return set({ step: 'fail', why: '付款没有成功，零钱没有扣款' }); }
        set({ step: 'wait' });
      }, 700);
    },
    /* 查原来那笔 */
    check(page) {
      const S = page.state.pay, tx = Pay.pending(), set = o => page.setState(s => ({ pay: { ...s.pay, ...o } }));
      if (!tx) { const o = Pay.order(S.id); return set(o ? { ...o, step: o.st === 'ok' ? 'ok' : 'fail', why: '已查到：这笔没有付款' } : { step: 'fail', why: '已查到：这笔没有付款' }); } // 已经在别的页面查清了
      set({ step: 'query' });
      Page.sample.later(() => {
        const out = Pay.cfg().out;
        if (out === 'off') return set({ step: 'wait', again: (page.state.pay.again || 0) + 1 });
        if (out === 'slowfail' || out === 'fail') { Pay.finish(tx, 'fail'); set({ ...tx, step: 'fail', why: '已查到：这笔没有付款' }); } else Pay.done(page, tx);
      }, 700);
    },
    done(page, tx) {
      Pay.finish(tx, 'ok');
      page.setState(s => ({ pay: { ...s.pay, ...tx, step: 'ok' } }));
    },
    layers: {
      pay() {
        const c = Pay.cfg(), S = { ...this.state.pay }, chat = Chats.get(S.k), rp = S.kind === 'rp', grp = !!chat.g, name = rp ? '红包' : '转账';
        const set = o => this.setState(s => ({ pay: { ...s.pay, ...o } })), quit = () => this.close(), again = () => set({ step: 'form', err: {}, id: '', amt: Pay.each(S).toFixed(2), count: String(S.count || 5) }); // 重新付款沿用原来的人和金额
        if (S.step === 'pin' && c.pin === 'locked') S.step = 'locked'; else if (S.step === 'locked' && c.pin === 'ok') S.step = 'confirm'; // 别的页面锁定、或等到了时间，这边跟着变
        const target = h('div.pay-to', {}, K.img(chat.i, 46), h('span', {}, h('strong', {}, chat.n), h('small', {}, grp ? '群聊，' + chat.g + ' 人' : chat.person ? '账号 ' + chat.person.acc : '')));
        const kv = [['收款对象', chat.n], ['金额', '¥ ' + K.yuan(S.fen || 0)], rp && grp ? ['红包', Pay.rpText(S)] : null, S.memo ? ['留言', S.memo] : null, ['付款方式', '零钱']];
        const sheet = (title, body, foot) => K.sheet(this, { title, body, foot, w: 400, lock: S.step === 'busy' || S.step === 'query' });
        if (S.step === 'form') {
          const go = () => {
            const fen = Pay.fen(S.amt), n = rp && grp ? K.int(S.count) : 1, total = rp && grp && !S.luck ? fen * n : fen, e = {}, no = fen && n >= 1 && Acct.check(S.kind, total, n);
            if (!fen) e.amt = K.moneyErr(S.amt);
            if (!(n >= 1 && (!rp || n <= c.count))) e.count = '请填 1 到 ' + c.count + ' 的整数';
            else if (no) e.amt = no.why === 'bal' && Feat.get('wallet') ? [no.s + '　', h('a.k-link', { href: 'WebWallet.html?start=up' }, '去充值')] : no.s;
            set(e.amt || e.count ? { err: e } : { err: {}, fen: total, step: 'confirm' });
          };
          return sheet((rp ? '发红包给' : '转账给') + chat.n, [
            rp && grp && K.seg(['普通红包', '拼手气红包'], S.luck, luck => set({ luck })),
            rp && grp && K.field({ label: '红包个数', value: S.count, on: count => set({ count: K.whole(count), err: {} }), mode: 'numeric', err: S.err.count, ph: '个数' }),
            K.moneyField({ label: rp && grp ? (S.luck ? '总金额（元）' : '每个金额（元）') : '金额（元）', value: S.amt, on: amt => set({ amt, err: {} }), err: S.err.amt, hint: '零钱余额 ' + K.yuan(Acct.bal()) + ' 元', enter: go }),
            K.field({ label: '留言', value: S.memo, on: memo => set({ memo }), max: 30, ph: '选填' })], K.btn('下一步', go));
        }
        if (S.step === 'confirm') return sheet('核对付款', [target, h('div.pay-amt', {}, '¥ ', K.yuan(S.fen)), K.kv(kv.slice(2)), c.pin === 'none' ? K.tip('还没设置支付密码，设好才能付款。', 'wait') : K.note('请确认是这个人、这个金额，再输入支付密码。')],
          [K.btn('返回修改', () => set({ step: 'form' }), 'plain'), K.btn(c.pin === 'none' ? '怎么设置' : '确认，去付款', () => set({ step: c.pin === 'none' ? 'none' : c.pin === 'locked' ? 'locked' : 'pin', pin: '', err: {} }))]);
        if (S.step === 'pin') return sheet('输入支付密码', [target, h('div.pay-amt', {}, '¥ ', K.yuan(S.fen)), K.pin(S.pin, pin => set({ pin, err: {} }), S.err.pin), h('button.k-link', { type: 'button', onclick: () => set({ step: 'forgot' }), style: 'align-self:flex-start' }, '忘记支付密码')],
          [K.btn('返回', () => set({ step: 'confirm', err: {} }), 'plain'), K.btn('付款', () => Pay.submit(this), 'primary', { disabled: S.pin.length < 6 })]);
        if (S.step === 'none' || S.step === 'forgot') return sheet(S.step === 'none' ? '设置支付密码' : '找回支付密码', [K.state({ kind: 'info', icon: 'phone-device', t: S.step === 'none' ? '请在手机 App 里设置' : '请在手机 App 里找回', s: S.step === 'none' ? '打开 App，进入「我 → 钱包 → 支付设置」，设好 6 位支付密码，再回到这里继续。' : '打开 App，进入「我 → 钱包 → 支付设置 → 忘记支付密码」。这笔还没有付款。' })],
          [K.btn('先不付', quit, 'plain'), K.btn('重新检查', () => { if (Pay.cfg().pin === 'none') return this.say('还没查到支付密码，设好后再试'); set({ step: 'confirm' }); })]);
        if (S.step === 'locked') return sheet('支付密码已锁定', [K.state({ kind: 'wait', icon: 'lock', t: '暂时不能付款', s: PayPin.text('这笔还没有付款。') })],
          [K.btn('忘记密码', () => set({ step: 'forgot' }), 'plain'), K.btn('知道了', quit)]);
        if (S.step === 'busy' || S.step === 'query') return sheet(S.step === 'busy' ? '正在提交' : '正在查询', [K.state({ kind: 'gray', busy: true, t: S.step === 'busy' ? '正在提交付款' : '正在查询原来那笔', s: '请不要关闭页面' })]);
        if (S.step === 'wait' || S.step === 'check') return sheet('结果暂未确认', [K.state({ kind: 'wait', icon: 'clock', t: '结果暂未确认', s: S.step === 'check' ? '上一笔付款还没有查清。先查清楚，再付新的。' : S.again ? '还是没查到结果，请稍后再查。查清之前不能再付，避免付两次。' : '请求已经提交，但还没收到结果。不要重新付款，先查这一笔。' }), K.kv([['类型', name], ...kv.slice(0, 3), ['单号', S.id]])],
          [K.btn('稍后再查', quit, 'plain'), K.btn('查询这笔', () => Pay.check(this))]);
        if (S.step === 'fail') return sheet('没有付款', [K.state({ kind: 'bad', icon: 'close', t: '没有付款', s: S.why }), K.kv([['类型', name], ...kv.slice(0, 3), ['单号', S.id], ['状态', '未付款']])], [K.btn('关闭', quit, 'plain'), K.btn('重新付款', again)]);
        return sheet(name + '已发出', [K.state({ kind: 'ok', icon: 'check', t: name + '已发出', s: rp ? '等对方领取' : '等对方收款' }), K.kv([...kv, ['时间', S.at], ['单号', S.id]]), K.note('对方是否收款、有没有退回，以账单里的状态为准。')], [K.btn('看账单', 'WebBills.html?q=' + S.id, 'plain'), K.btn('完成', quit)]);
      }
    }
  };
  window.Pay = Pay;
})();
