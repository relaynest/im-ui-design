/*
 * 提现：收款资料和提现单。App 和后台共用同一份示例，用户提交后后台能看到，后台驳回后用户能看到原因。
 *
 * 收款资料状态：none 没添加 / wait 等待生效 / ok 可用 / stale 实名变更，要重新绑定
 * 提现单状态：a 待审核 / p 待打款 / done 已打款 / rej 已驳回 / back 打款失败，已退回
 * 提现不收手续费。等待时长、单笔上限都是配置示例。
 */
(function () {
  const ACC = { card: { st: 'ok', n: '工商银行 储蓄卡', tail: '6021' }, wx: { st: 'ok', name: '宁*' }, ali: { st: 'none' } };
  const KIND = { card: ['银行卡', 'bank-card'], wx: ['微信收款码', 'qr-code'], ali: ['支付宝收款码', 'qr-code'] };
  const ST = { none: ['未添加', 'none'], wait: ['等待生效', 'wait'], ok: ['可用', 'ok'], stale: ['需要重新绑定', 'bad'] };
  const WD = { a: ['待审核', 'wait'], p: ['待打款', 'info'], done: ['已打款', 'ok'], rej: ['已驳回', 'bad'], back: ['已退回零钱', 'none'] };
  const FIRST = { id: 'TX20261228103000817', fen: 50000, k: 'card', to: '工商银行 储蓄卡（6021）', name: '宁*', st: 'a', at: '12-28 10:30' };
  const S = Page.store;
  const Payout = {
    KIND, ST, WD, WAIT: '24 小时', MAX: 5000000, BAL: 128650,
    WHY: ['收款人姓名与实名认证姓名不一致', '收款码看不清，请重新上传', '收款码渠道不对，请换对应的收款码', '银行卡无法收款', '需要补充资金来源说明'],
    acc: k => { const a = { ...ACC, ...S.get('payacc', {}) }; return k ? a[k] : a; },
    setAcc(k, o) { S.set('payacc', { ...S.get('payacc', {}), [k]: { ...Payout.acc(k), ...o } }); },
    drop(k) { S.set('payacc', { ...S.get('payacc', {}), [k]: { st: 'none' } }); },
    label: k => { const a = Payout.acc(k); return k === 'card' ? a.n + '（' + a.tail + '）' : KIND[k][0]; },
    req: () => S.get('wd', FIRST),
    set: o => S.set('wd', { ...Payout.req(), ...o }),
    create(fen, k) { S.set('wd', { id: 'TX' + String(Date.now()).padStart(17, '0'), fen, k, to: Payout.label(k), name: '宁*', st: 'a', at: '今天 10:32', again: Payout.req().st === 'rej' }); },
    live: () => ['a', 'p'].includes(Payout.req().st)
  };
  /* 收款码图片（示意）。k 决定边框颜色和文字，img 可以带 onload、onerror、key */
  Payout.code = (k, name, w = 210, img) => h('div.po-code.' + k, { style: `width:${w}px` }, h('b', {}, k === 'wx' ? '微信收款' : '支付宝收款'), h('img', { src: '../assets/samples/qr-receive.svg', alt: KIND[k][0] + '示意图', ...img }), h('span', {}, name || '宁*'));
  window.Payout = Payout;
})();
