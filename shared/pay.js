/*
 * 付款流程，电脑端弹窗用：填金额 → 核对收款对象 → 支付密码 → 提交中 → 结果。
 *
 * 只有收到明确的「没有付款」才能重新付。结果不明时先查原来那笔，查清之前不能再付第二笔。
 * 限额、剩余次数、锁定时间都取自 Page.store 的 pay（示例值），界面不写死。
 *
 * 用法：页面类里 layers 合并 Pay.layers，再调用 Pay.open(this, { k: 'mom', kind: 'tr' })
 *   kind：tr 转账 / rp 红包
 */
(function () {
  const CFG = { pin: 'ok', out: 'ok', left: 4, lockSec: 1800, balance: 128650, groupPacket: true, transfer: true, max: { rp: 20000, tr: 5000000 }, count: 100, hours: 24, day: 2000000, dayUsed: 1985000 };
  const Pay = {
    cfg: () => ({ ...CFG, ...Page.store.get('pay', {}) }),
    put: o => Page.store.set('pay', { ...Page.store.get('pay', {}), ...o }),
    pending: () => Page.store.get('pending', null),
    OUT: [['ok', '直接成功'], ['slowok', '超时，再查成功'], ['slowfail', '超时，再查没付'], ['fail', '明确失败'], ['off', '断网']],
    PIN: [['ok', '已设置'], ['none', '没设置'], ['locked', '已锁定']],
    demo: p => { const c = Pay.cfg(), put = o => { Pay.put(o); p.forceUpdate(); }; return [['支付密码', Pay.PIN, c.pin, pin => put({ pin, left: 4 })], ['付款结果', Pay.OUT, c.out, out => put({ out })]]; },
    /* 金额输入：最多两位小数，返回分；不合法返回 0 */
    fen: s => (/^\d{1,9}(\.\d{1,2})?$/.test(s || '') ? Math.round(+s * 100) : 0),
    no: () => 'SAMPLE' + String(Date.now()).slice(-8),
    open(page, o) {
      const pend = Pay.pending();
      page.setState({ pay: { step: pend ? 'check' : 'form', amt: o.kind === 'rp' ? '88' : '', count: '5', luck: 0, memo: o.kind === 'rp' ? '元旦快乐' : '', pin: '', err: {}, ...o, ...(pend || {}) } });
      page.closeAll(); page.open('pay');
    },
    submit(page) {
      const S = page.state.pay, c = Pay.cfg(), set = o => page.setState(s => ({ pay: { ...s.pay, ...o } }));
      if (S.pin.length < 6) return set({ err: { pin: '请输入 6 位支付密码' } });
      if (S.pin === '000000') { // 示例里 000000 当作输错
        const left = c.left - 1; Pay.put(left > 0 ? { left } : { left: 0, pin: 'locked' });
        return set({ pin: '', step: left > 0 ? 'pin' : 'locked', err: { pin: '支付密码不对，还能再试 ' + left + ' 次' } });
      }
      const tx = { id: Pay.no(), k: S.k, kind: S.kind, fen: S.fen, memo: S.memo, luck: S.luck, count: S.count, at: '今天 10:32', out: c.out };
      Pay.put({ left: 4 }); set({ step: 'busy', pin: '', id: tx.id });
      setTimeout(() => {
        if (c.out === 'ok') return Pay.done(page, tx);
        if (c.out === 'fail') return set({ step: 'fail', why: '零钱余额不足，这笔没有付款' });
        Page.store.set('pending', tx); set({ step: 'wait' });
      }, 700);
    },
    /* 查原来那笔 */
    check(page) {
      const tx = Pay.pending(), set = o => page.setState(s => ({ pay: { ...s.pay, ...o } }));
      if (!tx) return;
      set({ step: 'query' });
      setTimeout(() => {
        const out = Pay.cfg().out;
        if (out === 'off') return set({ step: 'wait', again: (page.state.pay.again || 0) + 1 });
        Page.store.set('pending', undefined);
        out === 'slowfail' || out === 'fail' ? set({ step: 'fail', why: '已查到：这笔没有付款', ...tx }) : Pay.done(page, tx);
      }, 700);
    },
    done(page, tx) {
      Page.store.set('pending', undefined);
      Chats.add(tx.k, tx.kind === 'rp' ? { packet: tx.memo || '恭喜发财', fen: tx.fen, mine: 1, luck: tx.luck, count: tx.count } : { card: { kind: 'tr', fen: tx.fen, s: '等对方收款', st: 'wait', memo: tx.memo } });
      page.setState(s => ({ pay: { ...s.pay, ...tx, step: 'ok' } }));
    },
    layers: {
      pay() {
        const S = this.state.pay, c = Pay.cfg(), chat = Chats.get(S.k), rp = S.kind === 'rp', grp = !!chat.g, name = rp ? '红包' : '转账';
        const set = o => this.setState(s => ({ pay: { ...s.pay, ...o } })), quit = () => this.close(), again = () => set({ step: 'form', err: {}, id: '' });
        const target = h('div.pay-to', {}, K.img(chat.i, 46), h('span', {}, h('strong', {}, chat.n), h('small', {}, grp ? '群聊，' + chat.g + ' 人' : chat.person ? '账号 ' + chat.person.acc : '')));
        const kv = [['收款对象', chat.n], ['金额', '¥ ' + K.yuan(S.fen || 0)], rp && grp ? ['红包', (S.luck ? '拼手气' : '普通') + '，' + S.count + ' 个'] : null, S.memo ? ['留言', S.memo] : null, ['付款方式', '零钱']];
        const sheet = (title, body, foot) => K.sheet(this, { title, body, foot, w: 400, lock: S.step === 'busy' || S.step === 'query' });
        if (S.step === 'form') {
          const go = () => {
            const fen = Pay.fen(S.amt), n = +S.count, total = rp && grp && !S.luck ? fen * n : fen, e = {};
            if (!fen) e.amt = '请输入正确的金额，最多两位小数';
            else if (total > c.max[S.kind]) e.amt = '超过单笔上限 ¥ ' + K.yuan(c.max[S.kind]);
            if (rp && grp && !(n >= 1 && n <= c.count && Number.isInteger(n))) e.count = '1 到 ' + c.count + ' 个';
            else if (rp && grp && S.luck && fen && fen < n) e.amt = '每个红包至少 0.01 元';
            set(e.amt || e.count ? { err: e } : { err: {}, fen: total, step: 'confirm' });
          };
          return sheet((rp ? '发红包给' : '转账给') + chat.n, [
            rp && grp && K.seg(['普通红包', '拼手气红包'], S.luck, luck => set({ luck })),
            rp && grp && K.field({ label: '红包个数', value: S.count, on: count => set({ count: count.replace(/\D/g, ''), err: {} }), mode: 'numeric', err: S.err.count, ph: '个数' }),
            K.field({ label: rp && grp ? (S.luck ? '总金额（元）' : '每个金额（元）') : '金额（元）', value: S.amt, on: amt => set({ amt: amt.replace(/[^\d.]/g, ''), err: {} }), mode: 'decimal', ph: '0.00', err: S.err.amt, enter: go }),
            K.field({ label: '留言', value: S.memo, on: memo => set({ memo }), max: 30, ph: '选填' })], K.btn('下一步', go));
        }
        if (S.step === 'confirm') return sheet('核对付款', [target, h('div.pay-amt', {}, '¥ ', K.yuan(S.fen)), K.kv(kv.slice(2)), c.pin === 'none' ? K.tip('还没设置支付密码，设好才能付款。', 'wait') : K.note('请确认是这个人、这个金额，再输入支付密码。')],
          [K.btn('返回修改', () => set({ step: 'form' }), 'plain'), K.btn(c.pin === 'none' ? '怎么设置' : '确认，去付款', () => set({ step: c.pin === 'none' ? 'none' : c.pin === 'locked' ? 'locked' : 'pin', pin: '', err: {} }))]);
        if (S.step === 'pin') return sheet('输入支付密码', [target, h('div.pay-amt', {}, '¥ ', K.yuan(S.fen)), K.pin(S.pin, pin => set({ pin, err: {} }), S.err.pin), h('button.k-link', { type: 'button', onclick: () => set({ step: 'forgot' }), style: 'align-self:flex-start' }, '忘记支付密码')],
          [K.btn('返回', () => set({ step: 'confirm', err: {} }), 'plain'), K.btn('付款', () => Pay.submit(this), 'primary', { disabled: S.pin.length < 6 })]);
        if (S.step === 'none' || S.step === 'forgot') return sheet(S.step === 'none' ? '设置支付密码' : '找回支付密码', [K.state({ kind: 'info', icon: 'phone-device', t: S.step === 'none' ? '请在手机 App 里设置' : '请在手机 App 里找回', s: S.step === 'none' ? '打开 App，进入「我 → 钱包 → 支付设置」，设好 6 位支付密码，再回到这里继续。' : '打开 App，进入「我 → 钱包 → 支付设置 → 忘记支付密码」。这笔还没有付款。' })],
          [K.btn('先不付', quit, 'plain'), K.btn('重新检查', () => { if (Pay.cfg().pin === 'none') return this.say('还没查到支付密码，设好后再试'); set({ step: 'confirm' }); })]);
        if (S.step === 'locked') return sheet('支付密码已锁定', [K.state({ kind: 'wait', icon: 'lock', t: '暂时不能付款', s: ['输错次数太多。大约 ', h('strong', { style: 'font-size:inherit' }, Math.ceil(c.lockSec / 60) + ' 分钟'), ' 后可以再试，也可以现在找回。这笔还没有付款。'] })],
          [K.btn('忘记密码', () => set({ step: 'forgot' }), 'plain'), K.btn('知道了', quit)]);
        if (S.step === 'busy' || S.step === 'query') return sheet(S.step === 'busy' ? '正在提交' : '正在查询', [K.state({ kind: 'gray', busy: true, t: S.step === 'busy' ? '正在提交付款' : '正在查询原来那笔', s: '请不要关闭页面' })]);
        if (S.step === 'wait' || S.step === 'check') return sheet('结果暂未确认', [K.state({ kind: 'wait', icon: 'clock', t: '结果暂未确认', s: S.step === 'check' ? '上一笔付款还没有查清。先查清楚，再付新的。' : S.again ? '还是没查到结果，请稍后再查。查清之前不能再付，避免付两次。' : '请求已经提交，但还没收到结果。不要重新付款，先查这一笔。' }), K.kv([...kv.slice(0, 2), ['单号', S.id]])],
          [K.btn('稍后再查', quit, 'plain'), K.btn('查询这笔', () => Pay.check(this))]);
        if (S.step === 'fail') return sheet('没有付款', [K.state({ kind: 'bad', icon: 'close', t: '没有付款', s: S.why }), K.kv([...kv.slice(0, 2), ['单号', S.id], ['状态', '未付款']])], [K.btn('关闭', quit, 'plain'), K.btn('重新付款', again)]);
        return sheet(name + '已发出', [K.state({ kind: 'ok', icon: 'check', t: name + '已发出', s: rp ? '等对方领取' : '等对方收款' }), K.kv([...kv, ['时间', S.at], ['单号', S.id]]), K.note('对方是否收款、有没有退回，以账单里的状态为准。')], [K.btn('看账单', 'WebBills.html', 'plain'), K.btn('完成', quit)]);
      }
    }
  };
  window.Pay = Pay;
})();
