// 发红包：?c= 指定发到哪个聊天。群里能发拼手气和普通，单聊只能发一个。
// 专属（指定一个人领）现有业务没有，属于设计提案，打开「设计提案」才出现；指定的人一直带到核对、密码、结果和聊天里
class Component extends AppPay {
  constructor(p) { super(p, 'rp', 'family'); const S = this.state; Object.assign(S, { a: K.fen(p.a) ? p.a : '188', n: '6', k: 0, memo: Chats.get(this.key).g ? '人齐就是福' : '恭喜发财', to: '' }); }
  refill(tx) { return { k: tx.only ? 2 : tx.luck ? 0 : 1, n: String(tx.count || 1), to: tx.only || '', memo: tx.memo || '' }; }
  form() {
    const S = this.state, c = Chats.get(this.key), g = !!c.g, C = Pay.cfg(), pro = Feat.pro(), k = g ? (S.k === 2 && !pro ? 0 : S.k) : 2, only = g && k === 2, each = K.fen(S.a), n = k === 2 ? 1 : K.int(S.n) || 0, fen = k === 1 ? each * n : each, over = n && fen / n > C.max.rp, low = fen > 0 && n && fen / n < 1, many = n > C.count;
    const wrong = K.moneyErr(S.a, true) || (k !== 2 && S.n && !(K.int(S.n) > 0) ? '个数要填整数' : ''), bad = wrong || (over ? '单个红包最多 ' + C.max.rp / 100 + ' 元，请改小一点' : low ? '每个红包至少 0.01 元' : many ? '一次最多发 ' + C.count + ' 个' : '');
    const go = () => bad ? this.say(bad) : !fen || !n ? this.say(n ? K.moneyErr(S.a) : '请填写红包个数') : only && !S.to ? this.say('请先选发给谁') : this.ready(fen, only ? { memo: S.memo, only: S.to, count: 1 } : { memo: S.memo, luck: k === 0 ? 1 : 0, count: n });
    return K.app({ title: '发红包', back: Chats.url(c), right: K.navLink('记录', 'PacketDetail.html'), body: [
      g && !C.groupPacket ? K.state({ icon: 'red-packet', t: '这个群不能发红包', s: '群主或管理员没有开启群红包' }) : [
        g && K.seg(['拼手气', '普通'].concat(pro ? '专属' : []), k, k2 => this.setState({ k: k2 })),
        k !== 2 && h('label.pa-row', {}, h('span', {}, '红包个数'), h('input', { inputmode: 'numeric', placeholder: '填写个数', value: S.n, oninput: e => this.setState({ n: K.whole(e.target.value) }) }), '个'),
        h('label.pa-row', {}, h('span', {}, k === 0 ? '总金额' : k === 1 ? '每个金额' : '金额'), h('input', { inputmode: 'decimal', placeholder: '0.00', value: S.a, 'aria-invalid': wrong ? 'true' : null, oninput: e => this.setState({ a: K.money(e.target.value) }) }), '元'),
        only && K.cells([{ t: '发给谁', v: S.to || '请选择', go: () => this.open('one') }]),
        h('label.pa-row', {}, h('input', { 'aria-label': '祝福语', maxlength: 25, value: S.memo, placeholder: '恭喜发财', style: 'text-align:left', oninput: e => this.setState({ memo: e.target.value }) })),
        h('p.k-note', { class: bad ? 'red' : null, role: bad ? 'alert' : null }, bad || (!g ? '只有' + c.n + '能领' : ['每人抢到的金额随机，群里共 ' + c.g + ' 人', '每人收到的金额一样，群里共 ' + c.g + ' 人', S.to ? '发在群里，只有' + S.to + '能领' : '发在群里，只有指定的人能领'][k])),
        h('div.pa-total', {}, '¥ ' + K.yuan(fen)), K.btn('塞钱进红包', go, 'danger', { style: 'align-self:center;width:230px;max-width:100%' }),
        h('span.k-grow'), h('p.k-note', { style: 'text-align:center' }, C.hours + ' 小时没领完，剩下的按规则退回零钱')]] });
  }
  layers = { ...this.layers, one() { const c = Chats.get(this.key); return K.page(this, { title: '发给谁', body: K.cells(Chats.visible(c.k).filter(m => m.p !== 'me').map(m => ({ t: m.n, img: m.i, go: () => { this.setState({ to: m.n }); this.close(); } }))) }); } };
}
Page.mount(Component);
