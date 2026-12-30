// 提现收款资料：银行卡、微信收款码、支付宝收款码。这里是「钱转到哪里」，和向别人出示的收款码（ReceiveCode）是两回事
const P = Payout;
class Component extends Page {
  constructor(p) { super(p); this.state = { up: '', busy: false }; if (p.add) this.stack = [{ name: 'code', data: { k: p.add } }]; }
  get pick() { return this.props.pick; }
  demo() { return ['wx', 'ali'].map(k => [P.KIND[k][0], Object.keys(P.ST).map(s => [s, P.ST[s][0]]), P.acc(k).st, st => { P.setAcc(k, { st, name: '宁*' }); this.forceUpdate(); }]).concat([['上传结果', [['', '成功'], ['big', '图片太大'], ['bad', '不是收款码'], ['net', '网络失败']], this.state.out || '', out => this.setState({ out })]]); }
  row(k) {
    const a = P.acc(k), [t, c] = P.ST[a.st], use = a.st === 'ok';
    const s = { none: k === 'card' ? '添加本人名下的银行卡' : '上传本人的' + P.KIND[k][0], wait: '新收款码在安全等待期，' + P.WAIT + '后可用（示例）', ok: k === 'card' ? '尾号 ' + a.tail : '收款人 ' + a.name, stale: '实名资料变更过，请重新绑定' }[a.st];
    return { t: k === 'card' && a.n ? a.n : P.KIND[k][0], tag: K.tag(t, c), s, icon: P.KIND[k][1], go: () => a.st === 'none' ? (k === 'card' ? (location.href = 'AddCard.html') : this.open('code', { k })) : this.pick && use ? this.choose(k) : this.open(k === 'card' ? 'card' : 'code', { k }) };
  }
  choose(k) { P.pick.set('wdto', k); location.href = 'Withdraw.html'; }
  drop(k) {
    if (P.live() && P.req().k === k) return this.ask('live', { title: '现在不能解绑', text: '有一笔提现正在用它收款，处理完再解绑。', info: true });
    this.ask('drop', { title: '解绑' + P.KIND[k][0] + '？', text: '解绑后不能用它收提现的钱。重新添加要再等生效。', ok: '解绑', danger: true, toast: '已解绑', fn: () => { P.drop(k); this.closeAll(); } });
  }
  view() { return K.app({ title: this.pick ? '选择收款方式' : '提现收款资料', back: this.pick ? 'Withdraw.html' : 'Wallet.html', body: [K.cells(['card', 'wx', 'ali'].map(k => this.row(k)), null, '收款人必须是本人，姓名要和实名认证一致。收款资料只给处理提现的财务看。'), !this.pick && K.cells([{ t: '管理银行卡', go: 'Cards.html' }, { t: '向别人收款', s: '出示我的收款码', go: 'ReceiveCode.html' }])] }); }
  upload(k) {
    this.setState({ busy: true, e: '' });
    Page.sample.later(() => { const o = this.state.out; this.setState(o ? { busy: false, e: { big: '图片太大，请选 5 MB 以内的图片', bad: '没认出收款码，请上传完整、清楚的收款码', net: '网络不通，没有传上去，请重试' }[o] } : { busy: false, up: k }); }, 700);
  }
  layers = {
    card() { const a = P.acc('card'); return K.page(this, { title: '银行卡', body: [K.kv([['银行', a.n], ['卡号', '**** ' + a.tail], ['户名', '宁*，和实名一致'], ['状态', P.ST[a.st][0]]]), this.pick && K.btn('用这张卡收款', () => this.choose('card')), K.btn('更换银行卡', 'AddCard.html', 'white'), K.btn('解绑', () => this.drop('card'), 'white', { class: 'red' })] }); },
    code({ k }) {
      const S = this.state, a = P.acc(k), n = P.KIND[k][0], has = a.st !== 'none' && !S.chg, pre = S.up === k, quit = () => { this.setState({ up: '', chg: false, e: '' }); this.close(); };
      const save = () => { P.setAcc(k, { st: 'wait', name: '宁*' }); this.setState({ up: '', chg: false }); this.close(); this.say('已提交，等待生效'); };
      const zone = h('button.po-up', { type: 'button', disabled: S.busy, onclick: () => this.ask('up', { title: '上传' + n, opts: ['拍一张', '从相册选'], fn: () => this.upload(k) }) }, S.busy ? [h('i.k-spin', { style: 'width:32px;height:32px' }), '正在上传'] : [K.icon('upload', 34), '上传' + n, h('small', {}, '在' + n.slice(0, -3) + '里打开收款码，保存图片后上传')]);
      return K.page(Object.assign(Object.create(this), { close: quit }), { title: (has ? '' : a.st === 'none' ? '添加' : '更换') + n, body: pre ? [h('div.po-box', {}, P.code(k)), K.kv([['渠道', n.slice(0, -3)], ['收款人', '宁*'], ['实名认证姓名', '宁*']]), K.note('请确认图片完整、清楚，收款人是你本人。提交后要等 ' + P.WAIT + '（示例）才能用来提现。')]
        : has ? [h('div.po-box', {}, P.code(k, a.name)), K.kv([['收款人', a.name], ['状态', K.tag(...P.ST[a.st])]]), a.st === 'wait' && K.tip('新收款码在安全等待期，请稍后再提现。', 'wait'), a.st === 'stale' && K.tip('实名资料变更过，请重新绑定收款码。', 'bad'), this.pick && a.st === 'ok' && K.btn('用它收款', () => this.choose(k)), K.btn('更换收款码', () => this.setState({ chg: true }), a.st === 'stale' ? 'primary' : 'white'), K.btn('解绑', () => this.drop(k), 'white', { class: 'red' })]
          : [zone, K.err(S.e), S.e && K.btn('重试', () => this.upload(k), 'tint'), K.note('只能用本人的收款码，姓名要和实名认证一致。请不要上传付款码。')],
        foot: pre && K.btns(K.btn('重新上传', () => this.setState({ up: '' }), 'plain'), K.btn('提交', save)) });
    }
  };
}
Page.mount(Component);
