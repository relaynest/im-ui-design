// 发红包：?c= 指定发到哪个聊天。群里能发拼手气、普通、专属，单聊只能发一个
class Component extends AppPay {
  constructor(p) { super(p, 'rp', 'family'); Object.assign(this.state, { a: '188', n: '6', k: 0, memo: Chats.get(this.key).g ? '人齐就是福' : '恭喜发财', to: '' }); }
  form() {
    const S = this.state, c = Chats.get(this.key), g = !!c.g, C = Pay.cfg(), k = g ? S.k : 2, each = Pay.fen(S.a), n = k === 2 ? 1 : +S.n || 0, fen = k === 1 ? each * n : each, over = n && fen / n > C.max.rp, low = fen > 0 && n && fen / n < 1, many = n > C.count, ms = Chats.members(c.k).filter(m => m.p !== 'me'), to = S.to || (ms[1] || {}).n;
    const num = (key, re) => e => this.setState({ [key]: e.target.value.replace(re, '') }), bad = over ? '单个红包最多 ' + C.max.rp / 100 + ' 元，请改小一点' : low ? '每个红包至少 0.01 元' : many ? '一次最多发 ' + C.count + ' 个' : '';
    return K.app({ title: '发红包', back: Chats.url(c), right: K.navLink('记录', 'PacketDetail.html'), body: [
      g && !C.groupPacket ? K.state({ icon: 'red-packet', t: '这个群不能发红包', s: '群主或管理员没有开启群红包' }) : [
        g && K.seg(['拼手气', '普通', '专属'], S.k, k2 => this.setState({ k: k2 })),
        k !== 2 && h('label.pa-row', {}, h('span', {}, '红包个数'), h('input', { inputmode: 'numeric', placeholder: '填写个数', value: S.n, oninput: num('n', /\D/g) }), '个'),
        h('label.pa-row', {}, h('span', {}, k === 0 ? '总金额' : '每个金额'), h('input', { inputmode: 'decimal', placeholder: '0.00', value: S.a, oninput: num('a', /[^\d.]/g) }), '元'),
        g && k === 2 && K.cells([{ t: '发给谁', v: to, go: () => this.open('one') }]),
        h('label.pa-row', {}, h('input', { 'aria-label': '祝福语', maxlength: 25, value: S.memo, placeholder: '恭喜发财', style: 'text-align:left', oninput: e => this.setState({ memo: e.target.value }) })),
        h('p.k-note', { class: bad ? 'red' : null }, bad || (!g ? '只有' + c.n + '能领' : ['每人抢到的金额随机，群里共 ' + c.g + ' 人', '每人收到的金额一样，群里共 ' + c.g + ' 人', '只有指定的人能领'][k])),
        h('div.pa-total', {}, '¥ ' + K.yuan(fen)), K.btn('塞钱进红包', () => !fen || !n ? this.say('请填写个数和金额') : bad ? this.say('请先改好金额') : this.ready(fen, { memo: S.memo, luck: k === 0 ? 1 : 0, count: n }), 'danger', { style: 'align-self:center;width:230px;max-width:100%' }),
        h('span.k-grow'), h('p.k-note', { style: 'text-align:center' }, C.hours + ' 小时没领完，剩下的按规则退回零钱')]] });
  }
  layers = { ...this.layers, one() { const c = Chats.get(this.key); return K.page(this, { title: '发给谁', body: K.cells(Chats.members(c.k).filter(m => m.p !== 'me').map(m => ({ t: m.n, img: m.i, go: () => { this.setState({ to: m.n }); this.close(); } }))) }); } };
}
Page.mount(Component);
