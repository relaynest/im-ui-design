/*
 * 充值单和单笔充值上限。App、网页版、后台「参数设置」都从这里读，示例品牌甲、乙各记各的。
 *
 *   TopUp.cap()          现在生效的单笔上限（分），每次现读
 *   TopUp.badCap(x)      后台填的上限哪里不对，对就返回空
 *   TopUp.on()           现在能不能充值：零钱功能和「充值」都开着才行。不能充值时不能新开、改金额，也不能提交还没送审的；已经送审的照常核对
 *   TopUp.soon()         定了时间要停用、还没到，返回给用户看的提示
 *   TopUp.okFen(fen)     金额是不是系统能记的整数分。开单、提交、财务存入都查。和品牌自己定的单笔上限是两回事
 *   TopUp.make(fen)      开一笔新的，返回 { o } 或 { e 原因 }。开的时候才查上限，已经开出来的不受以后改动影响
 *   TopUp.make(fen, id)  改这一笔：先重读原单。金额没变还是它；变了就把它作废，换一笔新的。
 *                        原单已经作废、撤回、提交或找不到，返回 { stop }，不会另开。要另开一笔得由用户自己选
 *   TopUp.get(id)        取这一笔。找不到就是没有，不拿别的一笔或默认金额顶替
 *   TopUp.pic / submit / cancel(id)   已传截图、提交、撤回。先读最新状态，状态不对就不动
 *   TopUp.settle(id, x)  财务处理：x 是 { st: 'ok', real 实际到账 } 或 { st: 'rej', why 原因 }。只认还在等核对的，处理过就返回 false；实际到账和申请金额不一样也返回 false；存入时零钱和账单一起变
 *   以上几个会改数据的（make pic submit cancel settle）都要排队（Page.turn），返回 Promise；没排上或没存进去返回 { no 原因 }
 *   TopUp.halt(V)       为什么不能充值：wallet stop due，能充值就是空的。V 是没保存的设置，用来预览
 *   TopUp.why(o, at)     这一笔不能在「填金额」（edit）、「转账说明」（pay）或「进度」（done）里继续时，要说的话
 *
 * 一笔充值：id 单号、code 附言、fen 金额（整数分）、st 状态：new 等转账 / wait 等财务核对 / ok 已存入 / rej 已驳回 / off 已撤回 / void 改过金额，作废
 * 真实系统的上限和充值单以服务端为准。
 */
(function () {
  const S = Page.sample.of(Page.store, 1), BASE = { wallet: '开启', recharge: '开启', stopAt: '2026-12-29T18:00', topup: '50000', hours: '工作日 9:00 到 18:00' }; // 50,000 元只是示例初值，后台可以改
  const TECH = 1e10; // 系统能记的最大金额：1 亿元。只用来挡住离谱的数字，不是经营上限
  const all = () => { S.load(); return S.get('topups', []); }, get = id => (id && all().find(o => o.id === id)) || null;
  const put = (id, x) => S.set('topups', all().map(o => (o.id === id ? { ...o, ...x } : o))), par = k => { S.load(); return S.get('params', {})[k] ?? BASE[k]; };
  const text = fen => (fen % 100 ? (fen / 100).toFixed(2) : String(fen / 100)), show = fen => (fen % 100 ? K.yuan(fen) : (fen / 100).toLocaleString('zh-CN'));
  const SENT = ['wait', 'ok', 'rej'], okFen = x => Number.isInteger(x) && x > 0 && x <= TECH;
  /* 为什么不能充值：wallet 零钱整个关着，stop 充值停用，due 到了定好的停用时间；能充值就是空的。到没到时间由演示面板拨，真实系统看服务端时间
   * App、网页版、后台都用这一个判断。V 是后台还没保存的设置，用来预览保存以后会怎样；不传就看已经保存的 */
  const halt = V => { S.load(); const p = V || { ...BASE, ...S.get('params', {}) }; return !(V ? Feat.all().wallet && V.wallet !== '关闭' : Feat.get('wallet')) ? 'wallet' : p.recharge === '停用' ? 'stop' : p.recharge === '定时停用' && p.due ? 'due' : ''; }, on = () => !halt();
  const when = x => String(x || '').slice(5).replace('T', ' '), turn = fn => (...a) => Page.turn(() => fn(...a));
  const TopUp = window.TopUp = {
    S, BASE, TECH, text, get, all, on, halt, okFen, when, sent: o => !!o && SENT.includes(o.st),
    badCap: x => { const fen = K.fen(x); return !String(x ?? '').trim() ? '还没有填' : fen > TECH || /^\d{10,}(\.\d*)?$/.test(K.whole(x)) ? '太大了，不能超过 ' + K.yuan(TECH) + ' 元' : fen ? '' : '要填大于 0 的金额，最多两位小数'; },
    /* 以前存过读不懂的值，就按示例初值算 */
    capText: () => { const x = par('topup'); return TopUp.badCap(x) ? BASE.topup : text(K.fen(x)); },
    cap: () => K.fen(TopUp.capText()), hours: () => par('hours'),
    soon: () => (on() && par('recharge') === '定时停用' ? '平台将在 ' + when(par('stopAt')) + ' 停用充值（北京时间）。要充值，请在这之前转账并提交；到时还没转的，请不要再转。已经提交的照常核对。' : ''),
    make: turn((fen, from) => {
      const old = get(from); if ((from && (!old || old.st !== 'new')) || !on()) return { stop: 1 };
      if (old && old.fen === fen) return { o: old };
      const cap = TopUp.cap(); if (!(fen > 0)) return { e: '金额要大于 0' }; if (!okFen(fen)) return { e: '金额太大了，最多 ' + K.yuan(TECH) + ' 元' }; if (fen > cap) return { e: '单笔充值最多 ' + show(cap) + ' 元' };
      const l = all(), n = l.length + 1, b = Page.sample.id(), m = 36 + (n % 24);
      const o = { id: 'CZ2026122810' + m + '12' + (b ? 6 : 5) + String(n).padStart(2, '0'), code: 'CZ' + ((b ? 5200 : 4820) + n), fen, st: 'new', at: '12月28日 10:' + m };
      S.set('topups', l.map(x => (old && x.id === old.id && x.st === 'new' ? { ...x, st: 'void', to: o.id } : x)).concat(o)); return { o };
    }),
    pic: turn(id => { const o = get(id); if (o && o.st === 'new') put(id, { pic: 1 }); return get(id); }),
    submit: turn(id => { const o = get(id); if (o && o.st === 'new' && o.pic && on() && okFen(o.fen)) put(id, { st: 'wait' }); return get(id); }),
    cancel: turn(id => { const o = get(id); if (!o || (o.st !== 'new' && o.st !== 'wait')) return false; put(id, { st: 'off' }); return true; }),
    settle: turn((id, x) => {
      const o = get(id), ok = x.st === 'ok'; if (!o || o.st !== 'wait' || (ok && (!okFen(x.real) || x.real !== o.fen))) return false; put(id, x);
      if (ok) Acct.got({ id, k: '充值', n: '充值到零钱', i: '', fen: x.real, st: '成功', at: TopUp.time(o), up: 1, memo: '附言 ' + o.code }); return true;
    }),
    /* 12月28日 10:37 → 12-28 10:37 */
    time: o => o.at.replace(/(\d+)月(\d+)日/, '$1-$2'),
    /* 没有原单时填金额：只看现在能不能充值 */
    closed: () => (on() ? null : halt() === 'wallet' ? { t: '现在不能充值', s: '平台关闭了零钱，充值和提现都停了。已经转了钱的，请留好转账凭证，联系客服核对。', b: '找客服', go: 'help' } : { t: '现在不能充值', s: '平台暂时停用了充值。提现和零钱的其他功能照常。以前提交过的，可以在账单里看进度。', b: '看账单', go: 'bills' }),
    /* go：new 重新填金额，pay 去转账说明，done 去进度，bills 看账单，help 找客服；id 是要看的那一笔。again 表示还可以另开一笔，o 表示把这一笔的金额、附言、单号列出来 */
    why(o, at) {
      const again = at === 'edit' && on();
      if (!o) return { t: '没有找到这笔充值', s: '请先填写充值金额，再按新的说明转账。', b: at === 'edit' ? '另开一笔' : '去填金额', go: 'new' };
      if (o.st === 'void') { let x = o; while (x && x.st === 'void') x = get(x.to); return { t: '这笔充值的金额改过了', s: '这一笔已经作废，请不要按它转账。', b: '看改过的那一笔', go: TopUp.sent(x) ? 'done' : 'pay', id: x && x.id, again }; }
      if (o.st === 'off') return { t: '这笔充值已经撤回', s: '请不要再按它转账。', b: at === 'edit' ? '另开一笔' : '重新充值', go: 'new' };
      if (at !== 'done' && o.st === 'wait') return { t: '这笔充值已经提交', s: '财务正在核对，不用再提交一次。', b: '看进度', go: 'done', id: o.id, again };
      if (at !== 'done' && o.st !== 'new') return { t: '这笔充值财务已经处理', s: '不用再提交。处理结果在进度里。', b: '看结果', go: 'done', id: o.id, again };
      if (o.st === 'new' && !on()) return { t: halt() === 'wallet' ? '零钱已经关闭' : '充值暂时停用', s: '还没转账的，请先不要转。已经转了的，请留好转账凭证，把下面几项告诉客服，人工核对。这一笔没有作废。', b: '找客服', go: 'help', o };
      if (at === 'done' && o.st === 'new') return { t: '还没有提交转账截图', s: '转账后上传截图并提交，财务才能核对。', b: '继续', go: 'pay', id: o.id };
      return null;
    },
    /* 上面那些话画成一块。go(w) 返回按钮去哪里 */
    card: (w, go) => K.state({ kind: 'wait', t: w.t, s: w.s, more: w.o && h('div', { style: 'align-self:stretch;margin-top:6px;text-align:left' }, K.kv(TopUp.rows(w.o))), btns: [K.btn(w.b, go(w)), w.again && K.btn('另开一笔', go({ go: 'new' }), 'plain')] }),
    rows: o => [['金额', K.yuan(o.fen) + ' 元'], ['附言', o.code], ['单号', o.id], ['转账截图', o.pic ? '已保留' : '还没有上传']],
    link: w => ({ new: 'TopUp.html', pay: 'TopUpPay.html?o=', done: 'TopUpPin.html?o=', bills: 'Bills.html?t=3', help: 'Help.html' })[w.go] + (w.id || ''),
    /* 零钱整个关闭时，页面只剩「暂未开放」。没完结的几笔列在下面，已经转了钱的人还知道拿什么去核对；网址里指定的那一笔排最前面 */
    left() {
      const at = TopUp.here(), l = all().filter(o => o.st === 'new' || o.st === 'wait' || (o.id === at && SENT.includes(o.st))).reverse().sort((a, b) => (b.id === at) - (a.id === at)), W = { new: '还没有提交', wait: '等财务核对', ok: '已存入零钱', rej: '没有通过' };
      return l.length > 0 && [K.tip('还没转账的，请先不要转。已经转了的，不要再转一次，留好转账凭证：等财务核对的照常处理；还没提交的，把下面几项告诉客服，人工核对。' + (Page.inApp ? '' : '客服在手机 App 的「帮助」里。'), 'wait'), l.map(o => K.kv([['状态', W[o.st]], ...TopUp.rows(o), o.why && ['原因', o.why, true]])), Page.inApp && K.btn('找客服', 'Help.html', 'plain')];
    },
    /* 财务处理完，用户看到的几行 */
    result: o => [['申请金额', K.yuan(o.fen) + ' 元'], o.st === 'ok' && ['存入金额', K.yuan(o.real) + ' 元'], o.st === 'rej' && ['原因', o.why, true], ['附言', o.code], ['单号', o.id], ['处理时间', o.done]],
    END: { ok: ['已存入零钱', '可以在账单里查到这一笔。'], rej: ['没有通过', '零钱没有增加。钱已经转出去的，请留好转账凭证，联系客服。'] },
    /* 网址里记着是哪一笔，刷新、返回都还是它。只有单号，没有金额 */
    here: () => new URLSearchParams(location.search).get('o') || '',
    at(id) { const q = new URLSearchParams(location.search); if ((q.get('o') || '') === (id || '')) return; id ? q.set('o', id) : q.delete('o'); try { history.replaceState(history.state, '', location.pathname + (String(q) ? '?' + q : '')); } catch (e) { /* 浏览器不让改网址，这一页照常用 */ } }
  };
})();
