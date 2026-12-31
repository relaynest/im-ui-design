/*
 * 充值单和单笔充值上限。App、网页版、后台「参数设置」都从这里读，示例品牌甲、乙各记各的。
 *
 *   TopUp.cap()          现在生效的单笔上限（分），每次现读
 *   TopUp.badCap(x)      后台填的上限哪里不对，对就返回空
 *   TopUp.make(fen, id)  开一笔新的，返回 { o } 或 { e 原因, sent 原来那笔已经提交 }。开的时候才查上限，已经开出来的不受以后改动影响
 *                        传 id 表示返回修改：金额没变还是原来那一笔；变了就把原来的作废，另开一笔
 *   TopUp.get(id)        取这一笔。找不到就是没有，不拿别的一笔或默认金额顶替
 *   TopUp.pic / submit / cancel(id)   已传截图、提交、撤回。先读最新状态，状态不对就不动
 *   TopUp.why(o, at)     这一笔不能在「转账说明」（pay）或「进度」（done）里继续时，要说的话
 *
 * 一笔充值：id 单号、code 附言、fen 金额（整数分）、st 状态：new 等转账 / wait 等财务核对 / off 已撤回 / void 改过金额，作废
 * 真实系统的上限和充值单以服务端为准。
 */
(function () {
  const S = Page.sample.of(Page.store, 1), BASE = { topup: '50000', hours: '工作日 9:00 到 18:00' }; // 50,000 元只是示例初值，后台可以改
  const TECH = 1e10; // 系统能记的最大金额：1 亿元。只用来挡住离谱的数字，不是经营上限
  const all = () => { S.load(); return S.get('topups', []); }, get = id => (id && all().find(o => o.id === id)) || null;
  const put = (id, x) => S.set('topups', all().map(o => (o.id === id ? { ...o, ...x } : o))), par = k => { S.load(); return S.get('params', {})[k] ?? BASE[k]; };
  const text = fen => (fen % 100 ? (fen / 100).toFixed(2) : String(fen / 100)), show = fen => (fen % 100 ? K.yuan(fen) : (fen / 100).toLocaleString('zh-CN'));
  const TopUp = window.TopUp = {
    S, BASE, text, get,
    badCap: x => { const fen = K.fen(x); return !String(x ?? '').trim() ? '还没有填' : fen > TECH || /^\d{10,}(\.\d*)?$/.test(K.whole(x)) ? '太大了，不能超过 ' + K.yuan(TECH) + ' 元' : fen ? '' : '要填大于 0 的金额，最多两位小数'; },
    /* 以前存过读不懂的值，就按示例初值算 */
    capText: () => { const x = par('topup'); return TopUp.badCap(x) ? BASE.topup : text(K.fen(x)); },
    cap: () => K.fen(TopUp.capText()), hours: () => par('hours'),
    make(fen, from) {
      const old = get(from); if (old && old.fen === fen && (old.st === 'new' || old.st === 'wait')) return { o: old };
      if (old && old.st === 'wait') return { sent: 1, e: '上一笔已经提交，没有改动。要再充一笔，请再点一次「下一步」。' };
      const cap = TopUp.cap(); if (!(fen > 0)) return { e: '金额要大于 0' }; if (fen > cap) return { e: '单笔充值最多 ' + show(cap) + ' 元' };
      const l = all(), n = l.length + 1, b = Page.sample.id(), m = 36 + (n % 24);
      const o = { id: 'CZ2026122810' + m + '12' + (b ? 6 : 5) + String(n).padStart(2, '0'), code: 'CZ' + ((b ? 5200 : 4820) + n), fen, st: 'new', at: '12月28日 10:' + m };
      S.set('topups', l.map(x => (old && x.id === old.id && x.st === 'new' ? { ...x, st: 'void', to: o.id } : x)).concat(o)); return { o };
    },
    pic(id) { const o = get(id); if (o && o.st === 'new') put(id, { pic: 1 }); },
    submit(id) { const o = get(id); if (o && o.st === 'new' && o.pic) put(id, { st: 'wait' }); return get(id); },
    cancel(id) { const o = get(id); if (o && (o.st === 'new' || o.st === 'wait')) put(id, { st: 'off' }); },
    /* go：new 重新填金额，pay 去转账说明，done 去进度；id 是要看的那一笔 */
    why(o, at) {
      if (!o) return { t: '没有找到这笔充值', s: '请先填写充值金额，再按新的说明转账。', b: '去填金额', go: 'new' };
      if (o.st === 'void') { let x = o; while (x && x.st === 'void') x = get(x.to); return { t: '这笔充值的金额改过了', s: '这一笔已经作废，请不要按它转账。', b: '看改过的那一笔', go: x && x.st === 'wait' ? 'done' : 'pay', id: x && x.id }; }
      if (o.st === 'off') return { t: '这笔充值已经撤回', s: '请不要再按它转账。', b: '重新充值', go: 'new' };
      if (at === 'pay' && o.st === 'wait') return { t: '这笔充值已经提交', s: '财务正在核对，不用再提交一次。', b: '看进度', go: 'done', id: o.id };
      if (at === 'done' && o.st === 'new') return { t: '还没有提交转账截图', s: '转账后上传截图并提交，财务才能核对。', b: '继续', go: 'pay', id: o.id };
      return null;
    },
    /* 网址里记着是哪一笔，刷新、返回都还是它。只有单号，没有金额 */
    here: () => new URLSearchParams(location.search).get('o') || '',
    at(id) { const q = new URLSearchParams(location.search); if ((q.get('o') || '') === (id || '')) return; id ? q.set('o', id) : q.delete('o'); try { history.replaceState(history.state, '', location.pathname + (String(q) ? '?' + q : '')); } catch (e) { /* 浏览器不让改网址，这一页照常用 */ } }
  };
})();
