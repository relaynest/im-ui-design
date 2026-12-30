/*
 * 会话示例数据和状态。App、网页版、大字版共用同一份。
 *
 * 每个会话有自己的 key（mom、family …）。草稿、免打扰、置顶、未读、发出的消息、查找词
 * 都按 key 分开存在 Page.mem 里，切换聊天、刷新页面都不会丢，也不会串到别的聊天。
 * 群本身的东西（新群、成员和角色、移出、群名公告、群开关、是否退群）存在 Page.store，各标签页一致。
 * 两类都按示例品牌分开：甲、乙各一份，见 page.js 的 Page.sample。
 *
 *   Chats.get('mom')            合并后的会话
 *   Chats.set('mom', { … })     改这个会话的状态
 *   Chats.add('mom', { text })  发一条
 *   Chats.edit('mom', id, {…})  改一条消息的状态
 *   Chats.list()                消息列表，置顶在前，其余按最近时间
 *
 * 消息字段：me 我发的 / nm、av 群里的发送人 / t 时间 / note 居中提示
 *   text 文字 / photo 图片 / sec 语音秒数 / packet 红包 / card 转账、名片 / file 文件 / video 视频 / jie 接龙 / merge 合并转发
 *   st 状态：sending 发送中、fail 失败、up 上传中、wait 等待确认、pause 已暂停；why 失败原因
 */
(function () {
  const S1 = Page.sample.of(Page.mem), S2 = Page.sample.of(Page.store); // 本标签页的聊天状态、各标签页共用的群资料
  const av = n => '../assets/avatars/' + n + '.svg', PIC = '../assets/illustrations/bridge-willow.svg';
  /* 联系人：added 是加好友的天数，越小越新；on 是否在线 */
  const P = [
    ['anran', '安然', 'persimmon', 'A', '大学同学', 'anran_01', 3, 1, ['朋友']], ['dad', '爸爸', 'mountain', 'B', '', 'ning_dad', 900, 1, ['家人']],
    ['chen', '陈立', 'moon', 'C', '同事', 'chenli.work', 210, 0, ['同事']], ['he', '何师傅', 'tea', 'H', '空调维修', 'he-shifu', 9, 1, ['便民']],
    ['zhou', '老周', 'sail', 'L', '徒步群', 'laozhou', 120, 0, ['徒步', '朋友']], ['lin', '林晓雨', 'cat', 'L', '', 'xiaoyu_lin', 60, 1, ['同事', '徒步']],
    ['mom', '妈妈', 'lotus', 'M', '', 'ning_mom', 900, 1, ['家人']], ['su', '苏念', 'orchid', 'S', '', 'sunian', 300, 0, ['朋友']],
    ['jie', '小杰', 'dog', 'X', '表弟', 'xiaojie2005', 40, 1, ['家人']], ['zhang', '张叔叔', 'bamboo', 'Z', '三楼邻居', '13900000021', 1, 0, ['便民']]
  ].map(([k, n, i, letter, note, acc, added, on, tags]) => ({ k, n, i: av(i), letter, note, acc, added, on: !!on, tags }));
  /* 还不是好友的人：tel、acc 能搜到（noFind 关了搜索），id 用户号，same 是老朋友换号，不重复进通讯录 */
  const MORE = [
    { k: 'daliu', n: '大刘', i: av('bamboo'), letter: 'D', acc: 'liu_dashan', id: '80015527', tel: '13500000031' }, { k: 'meng', n: '小孟', i: av('dog'), letter: 'X', acc: 'meng_hike', id: '80017302', tel: '13500000032', noFind: 1 },
    { k: 'mx', n: '孟晓', i: av('persimmon'), letter: 'M', acc: 'mengxiao', id: '80012096', tel: '13500000033' }, { k: 'jie2', n: '小杰', i: av('dog'), letter: 'X', acc: 'xiaojie_new', id: '80019944', same: 1 }
  ].map(p => ({ note: '', added: 0, on: true, tags: [], ...p }));
  const plus = () => S2.get('friend', {}).added || [], friends = () => { const a = plus(); return a.length ? P.concat(MORE.filter(p => a.includes(p.k))) : P; };
  const who = k => friends().find(p => p.k === k);
  /* 群成员 [名字, 头像, 角色, 联系人 key] */
  const M = {
    family: [['爸爸', 'mountain', '群主', 'dad'], ['姑姑', 'orchid', '管理员'], ['妈妈', 'lotus', '', 'mom'], ['我', 'koi', '', 'me'], ['小杰', 'dog', '', 'jie'], ['大伯', 'bamboo'], ['姑父', 'tea'], ['堂姐', 'persimmon'], ['堂哥', 'cat'], ['堂嫂', 'sail'], ['表姐', 'moon'], ['奶奶', 'orchid']],
    hike: [['老周', 'sail', '群主', 'zhou'], ['陈立', 'moon', '管理员', 'chen'], ['林晓雨', 'cat', '', 'lin'], ['我', 'koi', '', 'me'], ['安然', 'persimmon', '', 'anran'], ['大刘', 'bamboo', '', '', 'daliu'], ['小孟', 'dog', '', '', 'meng']]
  };
  Object.keys(M).forEach(k => { M[k] = M[k].map(([n, i, role, p, u]) => ({ n, i: av(i), role: role || '', p: p || '', u: u || p || n })); });
  const g = (nm, i) => ({ nm, av: av(i) });
  const TR = (fen, s, st, x) => ({ kind: 'tr', fen, s, st, ...x });
  const FILE = { n: '元旦排班表.xlsx', size: '28 KB' };
  const made = () => S2.get('made', []); // 这次演示里新建的群
  const BASE = [
    { k: 'mom', p: 'mom', time: '10:24', text: '[语音] 6″', u: 2, top: 1, l: [
      { id: 1, note: '上午 9:40' }, { id: 2, t: '09:40', sec: 18, read: 1, words: '晚上回来吃饭吧？你爸买了条鲈鱼，清蒸还是红烧？' }, { id: 3, t: '09:41', me: 1, text: '清蒸！我六点半到家', rd: 1 }, { id: 4, t: '10:18', photo: PIC, alt: '河边的石桥和垂柳' },
      { id: 5, note: '上午 10:20' }, { id: 6, t: '10:20', packet: '元旦快乐，平安喜乐', fen: 8800 }, { id: 8, t: '10:22', me: 1, tx: 'TF20261228102214062', card: TR(20000, '对方已收款', 'ok') }, { id: 7, t: '10:24', sec: 6, hidden: '路上慢点，不着急。' }] },
    { k: 'family', n: '相亲相爱一家人', i: av('mountain'), g: 12, on: 7, time: '10:12', tag: '[有人@我]', text: '爸爸：元旦几点到家？', u: 5, at: 1, top: 1, notice: '元旦晚上六点，老地方吃团圆饭', l: [
      { id: 1, note: '上午 10:05' }, { id: 2, t: '10:05', ...g('姑姑', 'orchid'), jie: 1 }, { id: 3, t: '10:10', ...g('爸爸', 'mountain'), packet: '人齐就是福', fen: 1680, luck: 1 }, { id: 4, t: '10:12', ...g('爸爸', 'mountain'), at: '@小宁 ', text: '元旦几点到家？' }, { id: 5, t: '10:13', me: 1, text: '五点前到，我带蛋糕', rd: 6 }] },
    { k: 'lin', p: 'lin', time: '09:50', text: '好，那就南门见', l: [{ id: 1, note: '上午 9:48' }, { id: 2, t: '09:48', text: '周六一起去徒步吗？' }, { id: 3, t: '09:49', me: 1, text: '去，几点？', rd: 1 }, { id: 4, t: '09:50', text: '好，那就南门见' }] },
    { k: 'hike', n: '周末徒步群', i: av('sail'), g: 36, on: 14, time: '09:36', text: '老周：明早八点东门集合', u: 28, mute: 1, notice: '进山请结伴，带够水', l: [
      { id: 1, note: '上午 9:12' }, { id: 2, t: '09:12', ...g('陈立', 'moon'), text: '路线我发群里了，全程 11 公里' }, { id: 3, t: '09:13', ...g('陈立', 'moon'), file: { n: '徒步路线.pdf', size: '2.4 MB' } }, { id: 4, t: '09:20', ...g('林晓雨', 'cat'), text: '周六天气不错，记得带防晒' }, { id: 5, t: '09:36', ...g('老周', 'sail'), text: '明早八点东门集合' }] },
    { k: 'su', p: 'su', time: '09:18', text: '兰花开了', draft: Page.inApp ? '上次的照片我整理好了' : '', l: [{ id: 1, note: '昨天 8:30' }, { id: 2, t: '昨天', photo: '../assets/illustrations/bridge-willow.svg', alt: '河边' }, { id: 3, t: '昨天', text: '兰花开了' }] },
    { k: 'file', n: '文件传输助手', i: av('moon'), self: 1, time: '08:35', text: '[文件] 元旦排班表.xlsx', l: [{ id: 1, note: '上午 8:35' }, { id: 2, t: '08:35', me: 1, file: FILE }] },
    { k: 'he', p: 'he', n: '何师傅 空调维修', time: '昨天', text: '收到了，谢谢', u: 1, l: [{ id: 1, note: '昨天 18:40' }, { id: 2, t: '昨天', text: '我周日上门，您在家吗' }, { id: 3, t: '昨天', me: 1, tx: 'TF20261227184012093', card: TR(26000, '对方已收款', 'ok') }, { id: 4, t: '昨天', text: '收到了，谢谢' }] },
    { k: 'chen', p: 'chen', time: '昨天', text: '[图片]', l: [{ id: 1, note: '昨天 17:20' }, { id: 2, t: '昨天', text: '现场拍的，你看看' }, { id: 3, t: '昨天', photo: PIC, alt: '河边的石桥' }] },
    { k: 'zhou', p: 'zhou', time: '星期六', text: '装备清单发你了', l: [{ id: 1, note: '星期六 20:10' }, { id: 2, t: '星期六', file: { n: '装备清单.docx', size: '86 KB' } }, { id: 3, t: '星期六', text: '装备清单发你了' }] },
    { k: 'dad', p: 'dad', hide: 1, time: '12月24日', text: '下周三去接你姑姑', l: [{ id: 1, note: '12月24日 19:05' }, { id: 2, t: '12月24日', text: '下周三去接你姑姑' }, { id: 3, t: '12月24日', me: 1, text: '好的爸' }] }
  ];
  const mem = () => S1.get('conv', {});
  /* 群资料：这几项改了，群里每个人、每个标签页都一样 */
  const SHARED = ['gone', 'n', 'notice', 'quiet', 'join', 'lockName', 'hideM', 'nick'], pub = k => S2.get('gset', {})[k] || {}, isG = k => !!(made().concat(BASE).find(x => x.k === k) || {}).g;
  const kicked = k => S2.get('kick', {})[k] || [];
  const brief = m => m.note || (m.text ? (m.at || '') + m.text : m.photo ? '[图片]' : m.video ? '[视频] ' + m.video.n : m.sec ? '[语音] ' + m.sec + '″' : m.packet ? '[红包] ' + m.packet : m.file ? '[文件] ' + m.file.n : m.merge ? '[聊天记录]' : m.jie ? '[接龙]' : m.card ? (m.card.kind === 'tr' ? '[转账] ¥ ' + K.yuan(m.card.fen) : '[名片] ' + m.card.n) : '');
  function base(k) {
    const b = made().concat(BASE).find(x => x.k === k); if (b) return b;
    const p = who(k); // 没聊过的联系人，也能直接打开一个空聊天
    return p ? { k, p: k, hide: 1, time: '', text: '', l: [] } : BASE[0];
  }
  /* 搜索：这条消息能不能搜到，搜到时显示哪一句。语音只搜已经转好、界面上看得见的文字；没转的（hidden）不进搜索 */
  const seen = m => brief(m) + (m.words ? ' ' + m.words : ''), hits = (m, q) => !m.note && !(m.jie && !Feat.pro()) && seen(m).includes(q);
  const snip = (m, q) => { const b = brief(m), i = q && m.words && !b.includes(q) ? m.words.indexOf(q) : -1; return i < 0 ? b : b + ' ' + (i > 10 ? '…' : '') + m.words.slice(Math.max(0, i - 10), i + q.length + 20) + (m.words.length > i + q.length + 20 ? '…' : ''); };
  const Chats = {
    get P() { return friends(); }, people: () => MORE.filter(p => !plus().includes(p.k)), person: k => who(k) || MORE.find(p => p.k === k),
    FILE, PIC, who, brief, av, hits, snip,
    get(k) {
      const b = base(k), s = { ...mem()[b.k], ...pub(b.k) }, p = b.p && who(b.p), l = (b.l || []).concat(s.add || []).filter(m => !(s.del || []).includes(m.id)).map(m => (s.ed && s.ed[m.id] ? { ...m, ...s.ed[m.id] } : m));
      const last = s.add && s.add.length ? l[l.length - 1] : null;
      return { bg: Page.store.get('bg', ''), ...b, ...(b.g && { g: b.g - kicked(b.k).length }), n: b.n || p.n, i: b.i || p.i, person: p, ...s, l: s.clear ? l.filter(m => m.id > s.clear) : l, ...(last && last.id >= 1000 ? { text: (last.nm ? last.nm + '：' : '') + brief(last), time: '刚刚' } : {}) };
    },
    /* 有没有这个聊天：新群只在建它的示例品牌里有，不是好友的人不能直接打开 */
    has: k => made().concat(BASE).some(x => x.k === k) || !!who(k),
    set(k, o) {
      if (typeof o === 'function') o = o(Chats.get(k));
      const a = mem(), g = isG(k), one = {}, all = {}; Object.keys(o).forEach(x => { (g && SHARED.includes(x) ? all : one)[x] = o[x]; });
      if (Object.keys(all).length) S2.set('gset', { ...S2.get('gset', {}), [k]: { ...pub(k), ...all } });
      if (Object.keys(one).length) S1.set('conv', { ...a, [k]: { ...a[k], ...one } });
    },
    add(k, m) { const s = mem()[k] || {}, id = 1000 + Date.now() % 1e9 + (s.add || []).length; Chats.set(k, { add: (s.add || []).concat({ id, t: '刚刚', me: 1, ...m }), hide: 0, at: s.at, last: Date.now() }); return id; },
    edit(k, id, o) { const s = mem()[k] || {}; Chats.set(k, { ed: { ...s.ed, [id]: { ...(s.ed || {})[id], ...o } } }); },
    del(k, ids) { const s = mem()[k] || {}; Chats.set(k, { del: (s.del || []).concat(ids) }); },
    list() {
      return made().concat(BASE).map((b, i) => ({ ...Chats.get(b.k), ix: i })).filter(c => !c.hide && !c.gone).sort((a, b) => (b.top ? 1 : 0) - (a.top ? 1 : 0) || (b.last || 0) - (a.last || 0) || a.ix - b.ix);
    },
    /* 未读合计：免打扰的不算进总数，但列表里照样显示它自己的数字 */
    unread() { return Chats.list().reduce((a, c) => a + (c.mute ? 0 : c.mark ? 1 : c.u || 0), 0); },
    read(k) { const c = Chats.get(k); if (c.u || c.at || c.mark) Chats.set(k, { u: 0, at: 0, mark: 0, tag: '' }); },
    url: c => (c.g ? 'Group' : 'Chat') + '.html?c=' + c.k,
    /* 最近新增的好友排前面 */
    recent: () => friends().slice().sort((a, b) => a.added - b.added),
    online: () => friends().filter(p => p.on).length,
    /* 群成员：身份、人数、菜单都从这里取。改过的身份存在 rank，我自己的身份看 role；一个群只有一位群主 */
    members(k) {
      const me = Chats.role(k), rank = S2.get('rank', {})[k] || {}, moved = Object.values(rank).includes('群主'), kick = kicked(k), at = { 群主: 0, 管理员: 1 };
      const g = made().find(b => b.k === k), L = g ? [{ n: '我', i: av('koi'), role: '', p: 'me', u: 'me' }].concat(g.who.map(who).filter(Boolean).map(p => ({ n: p.n, i: p.i, role: '', p: p.k, u: p.k }))) : M[k] || [], fr = plus();
      return L.map(m => (!m.p && fr.includes(m.u) ? { ...m, p: m.u } : m)).filter(m => !kick.includes(m.n)).map(m => {
        let r = m.p === 'me' ? { owner: '群主', admin: '管理员', member: '' }[me] : m.n in rank ? rank[m.n] : m.role;
        if (m.p !== 'me' && r === '群主' && (me === 'owner' || (moved && rank[m.n] !== '群主'))) r = '';
        return { ...m, role: r };
      }).sort((a, b) => (at[a.role] ?? 2) - (at[b.role] ?? 2));
    },
    /* 列表里看得到的成员：群里隐藏了成员时，普通成员只看得到群主、管理员和自己 */
    hidden: k => !!Chats.get(k).hideM && Chats.role(k) === 'member',
    visible: k => Chats.members(k).filter(m => !Chats.hidden(k) || m.role || m.u === 'me'),
    kick: (k, n) => S2.set('kick', { ...S2.get('kick', {}), [k]: kicked(k).filter(x => x !== n).concat(n) }),
    back: (k, n) => S2.set('kick', { ...S2.get('kick', {}), [k]: kicked(k).filter(x => x !== n) }),
    owner: k => Chats.members(k).find(m => m.role === '群主') || Chats.members(k)[0],
    admins: k => Chats.members(k).filter(m => m.role === '管理员').length,
    setRank(k, n, r) { const a = S2.get('rank', {}); S2.set('rank', { ...a, [k]: { ...a[k], [n]: r } }); },
    /* 转让群主：对方当群主，我变成普通成员 */
    handOver(k, n) { Chats.setRank(k, n, '群主'); S2.set('role', { ...S2.get('role', {}), [k]: 'member' }); },
    /* 我在群里的身份：owner 群主 / admin 管理员 / member 普通成员 */
    role: k => S2.get('role', {})[k] || (made().some(b => b.k === k) ? 'owner' : 'member'),
    /* 建群：我是群主。能不能互相加好友按当前品牌的默认来，以后改默认不影响已有的群 */
    create(who_) {
      const k = 'new' + (made().length + 1), ban = Friend.def(); Friend.setBan(k, ban);
      S2.set('made', [{ k, n: who_.slice(0, 3).map(x => who(x).n).join('、') + (who_.length > 3 ? '等' : '') + '的群', i: av('mountain'), g: who_.length + 1, on: 1, who: who_, time: '刚刚', text: '你创建了群聊', l: [{ id: 1, note: '你创建了群聊' }].concat(ban ? { id: 2, note: '这个群默认不能互相加好友，可以在群管理里打开' } : []) }].concat(made()));
      return k;
    },
    setRole(k, r) { const a = S2.get('rank', {}); if (r === 'owner' && a[k]) S2.set('rank', { ...a, [k]: Object.fromEntries(Object.entries(a[k]).map(([n, v]) => [n, v === '群主' ? '' : v])) }); S2.set('role', { ...S2.get('role', {}), [k]: r }); },
    /* 入群申请的处理结果 { 名字: ok / no } */
    joins: k => S2.get('apply', {})[k] || {}, applied: k => Object.keys(Chats.joins(k)).length,
    answer: (k, n, v) => S2.set('apply', { ...S2.get('apply', {}), [k]: { ...Chats.joins(k), [n]: v } }),
    ban: k => S2.get('ban', {})[k] || {},
    setBan(k, n, v) { const a = S2.get('ban', {}), b = { ...a[k] }; if (v) b[n] = v; else delete b[n]; S2.set('ban', { ...a, [k]: b }); }
  };
  /* 连接状态和发送结果，演示面板切换 */
  Chats.net = () => Page.mem.get('net', 'ok');
  Chats.NET = [['ok', '已连接'], ['off', '断网'], ['re', '重连中'], ['sync', '同步中']];
  Chats.netText = { off: '网络断开了，新消息会在连上后补齐', re: '正在重新连接…', sync: '已连上，正在补收消息…' };
  Chats.OUT = [['ok', '正常'], ['net', '网络失败'], ['black', '对方拒收'], ['ban', '被禁言'], ['word', '内容不允许']];
  Chats.why = { net: '网络不通，没有发出去', black: '消息已发出，但被对方拒收了', ban: '你在这个群被禁言，暂时不能发言', word: '内容不符合规定，没有发出去', gone: '页面刷新过，没有传完，请重试', big: '视频超过现在允许的大小，没有发出去' };
  /* 发一条：先显示发送中，再给结果 */
  Chats.send = (page, k, m) => {
    const id = Chats.add(k, { ...m, st: 'sending' }); Chats.settle(page, k, id); return id;
  };
  /* 每条消息只由最近一次操作推进：重试、继续、刷新后恢复都沿用原来的消息标识，所以只会有一个气泡 */
  const later = (fn, ms) => { const b = Page.sample.id(); setTimeout(() => Page.sample.run(b, fn), ms); }; // 等结果的时候换了示例品牌，结果仍记到原来那个
  const run = {}, turn = id => (run[id] = (run[id] || 0) + 1), one = (k, id) => Chats.get(k).l.find(x => x.id === id);
  Chats.settle = (page, k, id) => {
    const off = Chats.net() !== 'ok', out = off ? 'net' : Page.mem.get('out', 'ok'), t = turn(id);
    Chats.edit(k, id, { st: 'sending', why: '' }); page.forceUpdate();
    later(() => { if (run[id] !== t) return; Chats.edit(k, id, out === 'ok' ? { st: '', why: '' } : { st: 'fail', why: out }); page.forceUpdate(); }, off ? 900 : 450);
  };
  const confirm = (page, k, id) => { const t = turn(id); later(() => { if (run[id] === t && one(k, id)) Page.mem.get('out', 'ok') === 'ok' ? Chats.settle(page, k, id) : (Chats.edit(k, id, { st: 'fail', why: Page.mem.get('out') }), page.forceUpdate()); }, 700); };
  /* 视频大小（MB）和后台的上限比。续传开不开，不影响能不能发 */
  Chats.tooBig = v => parseFloat(v.size) > Feat.get('videoMax');
  /* 发文件：上传中 → 等待确认 → 发送中 → 已发送。开了「大视频续传」，视频断了从原来的进度接着传，否则重传 */
  Chats.upload = (page, k, m, id) => {
    id = id || Chats.add(k, { ...m, st: 'up', pc: 0 });
    const c0 = one(k, id); if (!c0) return id;
    const big = !!c0.video, keep = big && Feat.get('videoResume'), t = turn(id);
    if (big && Chats.tooBig(c0.video.size ? c0.video : c0.file)) { Chats.edit(k, id, { st: 'fail', why: 'big' }); page.forceUpdate(); return id; }
    const tick = () => {
      const c = one(k, id);
      if (!c || c.st !== 'up' || run[id] !== t) return;
      if (Chats.net() !== 'ok') { Chats.edit(k, id, { st: keep ? 'pause' : 'fail', why: 'net' }); return page.forceUpdate(); }
      const pc = Math.min(100, (c.pc || 0) + (big ? 6 : 20));
      Chats.edit(k, id, pc < 100 ? { pc } : { pc, st: 'wait' }); page.forceUpdate();
      pc < 100 ? later(tick, 260) : confirm(page, k, id);
    };
    Chats.edit(k, id, { st: 'up', why: '', pc: keep || c0.pc >= 100 ? c0.pc || 0 : 0 }); page.forceUpdate(); later(tick, 260);
    return id;
  };
  /* 刷新或换页面后，把没走完的消息接上：传完了的继续确认，发送中的重新查结果。
   * 没传完的：App 手里还有原文件，自动接着传；浏览器刷新后拿不到原文件，要重新选一次 */
  Chats.recover = page => {
    for (const k of Object.keys(mem())) for (const m of Chats.get(k).l) {
      if (!m.me) continue;
      if (m.st === 'sending') Chats.settle(page, k, m.id);
      else if (m.st === 'wait') confirm(page, k, m.id);
      else if (m.st === 'up') Page.inApp ? Chats.upload(page, k, null, m.id) : Chats.edit(k, m.id, m.video && Feat.get('videoResume') ? { st: 'pause', why: 'gone' } : { st: 'fail', why: 'gone' });
    }
    page.forceUpdate();
  };
  /* 好友分组：一个好友可以在多个分组里，App 和网页版共用 */
  const tag = () => S1.get('tags', null) || P.reduce((o, p) => { p.tags.forEach(t => (o[t] = o[t] || []).push(p.k)); return o; }, { 家人: [], 同事: [], 徒步: [], 朋友: [], 便民: [] });
  window.Tags = {
    get: tag, all: () => Object.keys(tag()), of: k => Object.keys(tag()).filter(t => tag()[t].includes(k)),
    put: o => S1.set('tags', o),
    toggle(k, t) { const a = tag(); S1.set('tags', { ...a, [t]: a[t].includes(k) ? a[t].filter(x => x !== k) : a[t].concat(k) }); },
    rename(a, b) { S1.set('tags', Object.fromEntries(Object.entries(tag()).map(([k, v]) => [k === a ? b : k, v]))); },
    drop(t) { const a = { ...tag() }; delete a[t]; S1.set('tags', a); }
  };
  window.Chats = Chats;
})();
