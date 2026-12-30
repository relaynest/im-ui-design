/*
 * App 付款流程：转账、发红包共用。填写页各写各的，确认之后都走这里。
 * 核对 → 支付密码 → 提交中 → 成功 / 没有付款 / 结果暂未确认（先查原来那笔，查清前不能付第二笔）
 * 存单、按单号查询和记账和网页版共用 pay.js 的 Pay.save、Pay.finish
 */
(function () {
  class AppPay extends Page {
    constructor(p, kind, def) {
      super(p); const s = p.start || '', out = p.out;
      if (out) Pay.put({ out });
      this.kind = kind; this.key = p.c || def;
      this.state = { step: 'form', pin: '', fen: 20000, a: K.fen(p.a) ? p.a : s && s !== 'none' ? '200' : '' };
      if (s === 'done') Object.assign(this.state, { step: 'ok', id: 'SAMPLE10281032' });
      if (s === 'wait') Object.assign(this.state, { step: 'wait', id: 'SAMPLE10281032' });
      const w = Pay.pending();
      if (w) Object.assign(this.state, { step: 'wait', old: 1, id: w.id, fen: w.fen, tx: w });
      else if (s === 'pin') this.stack = [{ name: 'pin', data: {} }];
    }
    keep() { return this.state.step !== 'form'; } // 功能关掉以后，没查清的那笔仍然能查
    get c() { return Chats.get((this.state.tx || {}).k || this.key); }
    demo() { return Pay.demo(this).concat([['零钱', [[128650, '够用'], [5000, '只有 50 元']], Acct.bal(), balance => { Pay.put({ balance }); this.forceUpdate(); }]]); }
    /* 提交前检查：上限、余额、支付密码 */
    ready(fen, x = {}) {
      const c = Pay.cfg();
      if (!fen) return this.say(K.moneyErr(this.state.a));
      const no = Acct.check(this.kind, fen, x.count || 1);
      if (no) return this.ask('p', no.why === 'bal' && Feat.get('wallet') ? { title: no.t, text: no.s + '。充值到账后，请重新付款。', ok: '去充值', go: 'TopUp.html' } : { title: no.t, text: no.s, info: true });
      if (c.pin === 'none') return this.ask('p', { title: '先设置支付密码', text: '设好后，要重新确认这笔付款。', ok: '去设置', go: 'SetPin.html?start=new' });
      this.setState({ fen, x, pin: '', e: '' }); this.open(c.pin === 'locked' ? 'locked' : 'check');
    }
    submit(pin) {
      const c = Pay.cfg(), w = Pay.pending();
      if (w) { this.closeAll(); return this.setState({ step: 'wait', old: 1, id: w.id, fen: w.fen, tx: w, pin: '' }); }
      const lock = () => { this.setState({ pin: '', e: '' }); this.close(); this.open('locked'); };
      if (c.pin === 'locked') return lock(); // 别的页面刚锁定，这边停下，不生成单号
      if (pin === '000000') { const p = PayPin.wrong(); return p.pin === 'locked' ? lock() : this.setState({ pin: '', e: '支付密码不对，还能再试 ' + p.left + ' 次' }); }
      const S = this.state, no = Acct.check(this.kind, S.fen, (S.x || {}).count || 1); if (no) { this.closeAll(); return this.ask('p', { title: no.t, text: no.s, info: true }); } // 填完以后额度、开关可能变了
      const tx = Pay.save({ id: Pay.no(), k: this.key, kind: this.kind, fen: S.fen, at: '今天 10:32', ...S.x });
      PayPin.good(); this.closeAll(); this.setState({ step: 'busy', tx, id: tx.id, old: 0, pin: '' });
      Page.sample.later(() => {
        if (c.out === 'ok') return this.done(tx);
        if (c.out === 'fail') { Pay.finish(tx, 'fail'); return this.setState({ step: 'fail', why: '付款没有成功，零钱没有扣款' }); }
        this.setState({ step: 'wait' });
      }, 800);
    }
    query() {
      const was = Pay.order(this.state.id); if (was) return this.setState({ step: was.st === 'ok' ? 'ok' : 'fail', why: '已查到：这笔没有付款，零钱没有扣款', tx: was, fen: was.fen }); // 已经在别的页面查清了
      const tx = Pay.pending() || this.state.tx || { id: this.state.id, k: this.key, kind: this.kind, fen: this.state.fen };
      this.setState({ step: 'query' });
      Page.sample.later(() => {
        const out = Pay.cfg().out;
        if (out === 'off') return this.setState({ step: 'wait', again: 1 });
        if (out === 'slowfail' || out === 'fail') { Pay.finish(tx, 'fail'); this.setState({ step: 'fail', tx, why: '已查到：这笔没有付款，零钱没有扣款' }); } else this.done(tx);
      }, 800);
    }
    done(tx) {
      Pay.finish(tx, 'ok');
      this.setState({ step: 'ok', tx, id: tx.id, fen: tx.fen });
    }
    /* 明确没付成才能重来：还是原来的人、原来的金额 */
    again() {
      const S = this.state, tx = S.tx || { k: this.key, kind: this.kind, fen: S.fen };
      if (tx.kind !== this.kind) return location.href = (tx.kind === 'rp' ? 'SendPacket' : 'Transfer') + '.html?c=' + tx.k + '&a=' + Pay.each(tx);
      this.key = tx.k; this.setState({ step: 'form', tx: null, id: '', again: 0, a: Pay.each(tx).toFixed(2), ...this.refill(tx) });
    }
    refill() { return {}; }
    result() {
      const S = this.state, c = this.c, rp = ((S.tx || {}).kind || this.kind) === 'rp', back = Chats.url(c), hrs = Pay.cfg().hours;
      const box = (o, btns) => h('div.pa-res', {}, h('span.k-grow'), K.state(o), h('div.pa-kv', {}, K.kv([[rp ? '发给' : '收款人', c.n], ['金额', '¥ ' + K.yuan(S.fen)], rp && c.g && S.tx && ['红包', Pay.rpText(S.tx)], ['单号', S.id], S.step === 'fail' && ['状态', '未付款']])), h('span.k-grow', { style: 'flex:2' }), h('div.pa-btns', {}, btns));
      if (S.step === 'busy' || S.step === 'query') return box({ kind: 'gray', busy: true, t: S.step === 'busy' ? '正在提交付款' : '正在查询原来那笔', s: '请不要关闭页面' });
      if (S.step === 'wait') return box({ kind: 'wait', icon: 'clock', t: '结果暂未确认', s: S.old ? '上一笔付款还没有查清。先查清楚，再付新的。' : S.again ? '还是没查到结果。查清之前不能再付，避免付两次。' : '请求已经提交，但还没收到结果。不要重新付款，先查这一笔。' }, [K.btn('查询这笔', () => this.query()), K.btn('稍后再查', back, 'plain')]);
      if (S.step === 'fail') return box({ kind: 'bad', icon: 'close', t: '没有付款', s: S.why }, [K.btn('重新付款', () => this.again()), K.btn('回到聊天', back, 'plain')]);
      return h('div.pa-res', {}, h('div.pa-ok', {}, h('i', {}, K.icon('check', 40)), h('span', {}, rp ? '红包已发出' : '等' + c.n + '收款'), h('strong', {}, '¥ ' + K.yuan(S.fen)), h('small', {}, rp ? '发到「' + c.n + '」，' + (S.tx && S.tx.only ? '只有' + S.tx.only + '能领，' + hrs + ' 小时没领，按规则退回' : hrs + ' 小时没领完，剩下的按规则退回') : hrs + ' 小时没收，按规则退回你的零钱')), h('span.k-grow'), h('div.pa-btns', {}, K.btn(c.g ? '回到群聊' : '完成', back)));
    }
    view() { return this.state.step === 'form' ? this.form() : this.result(); }
    who() { const c = Chats.get(this.key); return h('div.pay-to', {}, K.img(c.i, 46), h('span', {}, h('strong', {}, c.n), h('small', {}, c.g ? '群聊，' + c.g + ' 人' : '账号 ' + c.person.acc))); }
    layers = {
      check() { const S = this.state, x = S.x; return K.sheet(this, { title: '核对付款', body: [this.who(), h('div.pay-amt', {}, '¥ ', K.yuan(S.fen)), K.kv([this.kind === 'rp' && this.c.g && ['红包', Pay.rpText(x)], x.only && ['指定的人', x.only], x.memo && ['说明', x.memo], ['付款方式', '零钱']]), K.note('请确认是这个人、这个金额，再输入支付密码。')], foot: [K.btn('返回修改', () => this.close(), 'plain'), K.btn('确认，去付款', () => { this.close(); this.open('pin'); })] }); },
      pin() { const S = this.state; if (Pay.cfg().pin === 'locked') return this.layers.locked.call(this); return K.sheet(this, { title: '输入支付密码', body: [h('div.pa-pin', {}, h('span', {}, this.kind !== 'rp' ? '转给 ' + this.c.n : (S.x || {}).only ? '给 ' + S.x.only + ' 发专属红包，发到 ' + this.c.n : '发红包到 ' + this.c.n), h('strong', {}, '¥ ' + K.yuan(S.fen)), h('small', {}, '用零钱支付')), h('a.k-link', { href: 'ForgotPin.html', style: 'align-self:center' }, '忘记密码'), K.pin(S.pin, pin => { this.setState({ pin, e: '' }); if (pin.length === 6) this.submit(pin); }, S.e)] }); },
      locked() { return K.sheet(this, { title: '支付密码已锁定', body: K.state({ kind: 'wait', icon: 'lock', t: '暂时不能付款', s: Pay.cfg().pin === 'locked' ? PayPin.text('这笔还没有付款。') : '现在可以再试了。这笔还没有付款。' }), foot: [K.btn('忘记密码', 'ForgotPin.html', 'plain'), K.btn('知道了', () => this.closeAll())] }); }
    };
  }
  window.AppPay = AppPay;
})();
