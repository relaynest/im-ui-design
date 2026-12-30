// 支付安全。延迟到账、免密、指纹和面容支付还没有核定，放在提案区，不在这里出现
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  demo() { return [['支付密码', Pay.PIN, Pay.cfg().pin, pin => { Pay.put({ pin, left: 4 }); this.forceUpdate(); }]]; }
  view() {
    const c = Pay.cfg(), yuan = v => (v / 100).toLocaleString('zh-CN') + ' 元', P = { ok: ['ok', '账户已受保护', '已实名，已设支付密码'], none: ['wait', '还没有支付密码', '设好后才能付款和提现'], locked: ['wait', '支付密码已锁定', '大约 ' + Math.ceil(c.lockSec / 60) + ' 分钟后可以再试'] }[c.pin];
    return K.app({ title: '支付安全', back: 'Wallet.html', body: [h('section.pa-safe', {}, h('i', { class: P[0] }, K.icon(c.pin === 'locked' ? 'lock' : 'shield-check', 26)), h('span', {}, h('b', {}, P[1]), h('small', {}, P[2]))),
      K.cells([{ t: '实名认证', v: '已认证', go: 'RealName.html' }, c.pin === 'none' ? { t: '设置支付密码', go: 'SetPin.html?start=new' } : { t: '修改支付密码', go: 'SetPin.html' }, c.pin !== 'none' && { t: '忘记支付密码', go: 'ForgotPin.html' }]),
      K.cells([{ t: '单笔转账上限', v: yuan(c.max.tr), f: 'transfer' }, { t: '每天转账上限', s: '今天已转 ' + yuan(Acct.used('tr').fen), v: yuan(c.day.tr), f: 'transfer' }, { t: '每个红包上限', s: '一次发的合计最多 ' + yuan(c.max.total), v: yuan(c.max.rp), f: 'packet' }, { t: '每天红包上限', s: '今天已发 ' + yuan(Acct.used('rp').fen), v: yuan(c.day.rp), f: 'packet' }], '', '上限由平台设置。'),
      K.cells([{ t: '提现收款资料', s: '银行卡、微信和支付宝收款码', go: 'PayoutAccounts.html', f: 'wallet' }, { t: '冻结零钱', s: '手机丢了，先停用付款', go: 'FreezeWallet.html', pro: 1 }]), K.note('转出去的钱不能自己撤回。付款前请核对收款人和金额。')] });
  }
}
Page.mount(Component);
