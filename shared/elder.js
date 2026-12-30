/*
 * 大字版：给长辈用的一套页面。字大、一屏只做一件事，流程和普通版一样。
 * 每个人有自己的 key，标题、头像、内容、通话、转账都跟着人走：ElderChat.html?c=gu
 */
(function () {
  const av = n => '../assets/avatars/' + n + '.svg';
  const L = [
    { k: 'son', n: '儿子', i: av('koi'), t: '10:26', u: 1, real: '宁*', acc: 'ningyuan_88', l: [{ id: 1, me: 1, x: '晚上吃鱼，清蒸还是红烧？' }, { id: 2, x: '清蒸！我六点半到家' }, { id: 3, tr: 20000 }, { id: 4, x: '路上给您买点水果，想吃橙子还是苹果？' }] },
    { k: 'ning', n: '老宁', i: av('mountain'), t: '10:20', real: '宁*国', acc: 'ning_dad', l: [{ id: 1, me: 1, x: '买条鲈鱼回来' }, { id: 2, x: '鲈鱼买好了' }] },
    { k: 'gu', n: '小姑', i: av('orchid'), t: '09:40', u: 2, real: '宁*梅', acc: 'gugu_1968', l: [{ id: 1, x: '今天天气真好' }, { id: 2, x: '晚上一起跳舞吗？' }] },
    { k: 'zhang', n: '张大哥', i: av('bamboo'), t: '昨天', real: '张*', acc: 'zhang_dage', l: [{ id: 1, x: '桥修好了，你看看' }, { id: 2, p: '../assets/illustrations/bridge-willow.svg' }] },
    { k: 'hosp', n: '社区医院', i: av('persimmon'), t: '昨天', org: 1, l: [{ id: 1, x: '明天上午体检，请空腹来' }] }
  ];
  const E = Page.sample.of(Page.mem), mem = () => E.get('elder', {});
  const Elder = {
    get(k) { const b = L.find(x => x.k === k) || L[0], s = mem()[b.k] || {}; return { ...b, ...s, l: b.l.concat(s.add || []) }; },
    set(k, o) { const a = mem(); E.set('elder', { ...a, [k]: { ...a[k], ...o } }); },
    add(k, m) { const s = mem()[k] || {}; Elder.set(k, { add: (s.add || []).concat({ id: Date.now(), me: 1, ...m }), t: '刚刚' }); },
    list: () => L.map(x => Elder.get(x.k)),
    text: m => m.x || (m.p ? '[照片]' : m.tr ? (m.me ? '转给对方 ' : '转给你 ') + K.yuan(m.tr) + ' 元' : ''),
    demo: ['演示', 'wait']
  };
  /* 金额大写，核对时多一道确认 */
  Elder.cn = fen => {
    const D = '零壹贰叁肆伍陆柒捌玖', U = ['', '拾', '佰', '仟'], y = Math.floor(fen / 100), j = Math.floor(fen / 10) % 10, f = fen % 10;
    const four = n => { let s = '', z = 0; for (let i = 3; i >= 0; i--) { const d = Math.floor(n / 10 ** i) % 10; if (d) { s += (z ? '零' : '') + D[d] + U[i]; z = 0; } else if (s) z = 1; } return s; };
    const a = Math.floor(y / 1e4), b = y % 1e4, s = (a ? four(a) + '万' + (b && b < 1000 ? '零' : '') : '') + four(b);
    return (s ? s + '元' : '') + (j ? D[j] + '角' : f && s ? '零' : '') + (f ? D[f] + '分' : s || j ? (j || f ? '' : '整') : '零元整');
  };
  const tabs = cur => h('nav.e-tabs', { 'aria-label': '主导航' }, [['Elder', '消息', 'chat-bubble'], ['ElderContacts', '联系人', 'user'], ['ElderSettings', '设置', 'sliders']].map(([k, t, i]) => h('a', { href: k + '.html', 'aria-current': k === cur ? 'page' : null }, K.icon(i, 28), t)));
  Elder.tabs = tabs;
  Elder.nav = (t, back, right) => h('header.e-nav', {}, typeof back === 'string' ? h('a', { href: back }, K.icon('back', 28), '返回') : h('button', { type: 'button', onclick: back }, K.icon('back', 28), '返回'), h('h1', {}, t), right || h('span'));
  Elder.btn = (t, go, kind = 'primary', ic) => h(typeof go === 'string' ? 'a.e-btn.' + kind : 'button.e-btn.' + kind, typeof go === 'string' ? { href: go } : { type: 'button', onclick: go }, ic && K.icon(ic, 30), t);
  window.Elder = Elder;
})();
