// 提现进度：状态来自 ../shared/payout.js 的提现单，后台审核、驳回后这里会跟着变
const P = Payout;
class Component extends Page {
  demo() { return [['处理结果', Object.keys(P.WD).map(s => [s, P.WD[s][0]]), P.req().st, st => { P.set({ st, why: st === 'rej' ? P.WHY[0] : st === 'back' ? '银行退回：收款卡状态异常' : '' }); this.forceUpdate(); }]]; }
  view() {
    const r = P.req(), s = r.st, bad = s === 'rej' || s === 'back';
    return K.app({ title: '提现进度', back: 'Wallet.html', right: K.navLink('完成', 'Wallet.html'), body: [
      h('div.po-head', {}, h('span', {}, '提现到' + r.to), h('strong', {}, '¥ ' + K.yuan(r.fen)), K.tag(...P.WD[s])),
      bad && K.tip([s === 'rej' ? '没有通过：' : '没有转成功：', r.why || '请联系客服', '。钱已退回零钱。'], 'bad'),
      K.steps([{ t: '申请已提交', s: r.at + '，钱先冻结', on: 1 }, { t: '财务审核', on: 1, bad: s === 'rej', s: s === 'a' ? '正在处理，请留意「支付助手」' : s === 'rej' ? '已驳回' : '已通过' }, s !== 'rej' && { t: '财务转账给你', on: ['p', 'done', 'back'].includes(s), bad: s === 'back', s: s === 'p' ? '等待财务打款' : s === 'done' ? '已转出，到账时间以收款方为准' : s === 'back' ? '银行退回，没有转成功' : '审核通过后处理' }, !bad && { t: '完成', on: s === 'done', s: '会在「支付助手」通知你' }].filter(Boolean)),
      K.kv([['提现金额', K.yuan(r.fen) + ' 元'], ['手续费', '不收'], ['收款方式', r.to], ['单号', r.id]]),
      bad && K.btn('修改后重新提交', 'Withdraw.html'), bad && K.btn('更换收款资料', 'PayoutAccounts.html', 'white')] });
  }
}
Page.mount(Component);
