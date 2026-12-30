// 转账：只在单聊里出现。?c= 指定收款人；?start=wait&out=slowok 看「超时后查到成功」，out=slowfail 看「超时后查到没付」
class Component extends AppPay {
  constructor(p) { super(p, 'tr', 'mom'); }
  form() {
    const S = this.state, c = Chats.get(this.key), fen = Pay.fen(S.a), add = t => { let a = S.a; if (t === '⌫') a = a.slice(0, -1); else if (t === '.') a = a.includes('.') ? a : (a || '0') + '.'; else if (!/\.\d\d$/.test(a) && a.length < 8) a = a === '0' ? t : a + t; this.setState({ a }); };
    return [K.navbar('转账', Chats.url(c)), h('div.pa-to', {}, K.img(c.i, 56), h('span', {}, h('strong', {}, '转给' + c.n), h('small', {}, c.k === 'mom' ? '实名：＊桂兰' : '账号 ' + (c.person || {}).acc))),
      h('section.pa-sheet', {}, h('div.po-amt', {}, h('b', {}, '转账金额'), h('div', {}, h('span', {}, '¥'), h('strong', {}, S.a || '0'), h('i'))), h('input.pa-memo', { 'aria-label': '转账说明', maxlength: 30, placeholder: '添加说明，对方看得到', value: S.memo || '', oninput: e => this.setState({ memo: e.target.value }) }), h('span.k-grow'), K.btn('转账', () => this.ready(fen, { memo: S.memo }))),
      h('div.k-keys', { style: 'margin:0;flex-shrink:0' }, [...'123456789.0⌫'].map(t => h('button', { type: 'button', class: t === '⌫' ? 'del' : null, onclick: () => add(t) }, t === '⌫' ? '删除' : t)))];
  }
}
Page.mount(Component);
