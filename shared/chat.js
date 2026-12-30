/*
 * 聊天页共用部分：消息气泡、发送状态、文件下载、置顶、已读成员、多选转发、查找记录、群成员和禁言。
 * App 的 Chat、Group 和网页版 WebChat 都继承 ChatPage，只有外框和尺寸不同（样式 .m-*，见 kit.css）。
 * 数据和状态来自 chats.js，全部按会话分开。
 */
(function () {
  const APP = Page.inApp;
  const FACES = [...'😀😄😂🤣😊😍😘🥰😎🤔😴😭😅😳😡🥳👍👌👏🙏💪🤝🌹❤🎉🎂🍺🍵🧧🏮🥟🍊'];
  const BAN = ['1 分钟', '10 分钟', '1 小时', '1 天', '1 周', '1 个月', '永久'];
  const mark = K.mark;

  /* ---------- 群成员、禁言、审批：成员页和聊天页共用 ---------- */
  const can = (role, m) => m.p !== 'me' && (role === 'owner' || (role === 'admin' && !m.role));
  const GroupLayers = {
    /* 成员列表。d.k 会话 */
    members(d) {
      const S = this.state, all = Chats.visible(d.k), q = (S.mq || '').trim(), c = Chats.get(d.k);
      return K.drawer(this, { title: '群成员 ' + c.g + ' 人', right: APP && K.navLink('邀请', () => this.open('invite', { k: d.k })), body: this.memberList(d.k, all.filter(m => m.n.includes(q)), q) });
    },
    member(d) {
      const m = Chats.members(d.k).find(x => x.n === d.m.n) || d.m, role = Chats.role(d.k), left = Chats.ban(d.k)[m.n], ok = can(role, m);
      const act = fn => this.guard(d.k, fn);
      return K.menu(this, m.n + (m.role ? '（' + m.role + '）' : ''), [
        m.u !== 'me' && { t: '查看资料', go: () => this.open('person', { k: d.k, m }) },
        m.p && m.p !== 'me' && { t: '发消息', go: () => { location.href = this.chatUrl(m.p); } },
        ok && !left && { t: '禁言', s: '选时长', go: () => this.open('ban', d) },
        ok && left && { t: '解除禁言', s: left === '永久' ? '永久' : '还剩 ' + left, go: () => act(() => { Chats.setBan(d.k, m.n, null); this.say('已解除，' + m.n + ' 可以发言了'); }) },
        ok && role === 'owner' && { t: m.role ? '取消管理员' : '设为管理员', go: () => act(() => { Chats.setRank(d.k, m.n, m.role ? '' : '管理员'); this.say(m.role ? '已取消，' + m.n + ' 现在是普通成员' : m.n + ' 已设为管理员'); }) },
        ok && role === 'owner' && { t: '转让群主', go: () => this.ask('hand', { title: '把群主转让给 ' + m.n + '？', text: '转让后你是普通成员，不能再管理这个群', ok: '转让', danger: true, fn: () => act(() => { Chats.handOver(d.k, m.n); this.say(m.n + ' 现在是群主'); }) }) },
        ok && { t: '移出群聊', red: 1, go: () => this.ask('kick', { title: '把 ' + m.n + ' 移出群聊？', text: '对方会收到通知，之后要重新申请才能进群', ok: '移出', danger: true, fn: () => act(() => { Chats.kick(d.k, m.n); this.say('已移出'); }) }) },
        !ok && { t: m.p === 'me' ? '这是我' : role === 'member' ? '普通成员不能管理别人' : '没有权限管理 ' + (m.role || 'TA'), off: 1, go() {} }
      ]);
    },
    ban(d) {
      const S = this.state, v = S.banT || '1 小时';
      return K.sheet(this, { title: '禁言 ' + d.m.n, body: [K.note('到时间自动解除，期间对方能看消息，不能发言。'), h('div.k-opts', {}, BAN.map(t => h('button', { type: 'button', 'aria-pressed': t === v, onclick: () => this.setState({ banT: t }) }, t)))],
        foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('禁言 ' + v, () => { this.close(); this.guard(d.k, () => { Chats.setBan(d.k, d.m.n, v); this.say(d.m.n + ' 已禁言 ' + v); }); })] });
    },
    /* 入群申请 */
    apply(d) {
      const done = Chats.joins(d.k), L = [['小夏', 'dog', '老周邀请', '一起徒步的朋友'], ['阿芳', 'orchid', '扫群二维码', '我是林晓雨的同事'], ['大海', 'bamboo', '陈立邀请', '']];
      const go = (n, v) => () => this.guard(d.k, () => { Chats.answer(d.k, n, v); this.forceUpdate(); });
      return K.drawer(this, { title: '入群申请', body: [K.cells(L.map(([n, i, from, why]) => ({ t: n, s: from + (why ? '：' + why : ''), img: i, right: done[n] ? K.tag(done[n] === 'ok' ? '已同意' : '已拒绝', done[n] === 'ok' ? 'ok' : 'none') : h('span.k-ops', {}, h('button', { type: 'button', class: 'red', onclick: go(n, 'no') }, '拒绝'), h('button', { type: 'button', onclick: go(n, 'ok') }, '同意')) }))), K.note('同意后，对方能看到进群以后的消息。')] });
    },
    notice(d) {
      const c = Chats.get(d.k), adm = Chats.role(d.k) !== 'member', S = this.state;
      return K.drawer(this, { title: '群公告', body: S.ned != null ? [K.form(K.field({ label: '公告', area: 5, value: S.ned, on: ned => this.setState({ ned }), ph: '最多 500 字' })), K.btns(K.btn('取消', () => this.setState({ ned: null }), 'plain'), K.btn('发布', () => this.guard(d.k, () => { Chats.set(d.k, { notice: S.ned.trim() }); this.setState({ ned: null }); this.say('已发布，会提醒所有人'); }), 'primary', { disabled: !S.ned.trim() }))]
        : [h('div.m-by', {}, K.img(c.i, 42), h('span', {}, h('strong', {}, Chats.owner(d.k).n), h('small', {}, '12月26日 20:15 发布'))), h('p', { style: 'margin:0;font-size:var(--txt-17);line-height:1.7;white-space:pre-wrap' }, c.notice || '还没有群公告'), adm ? K.btn('修改公告', () => this.setState({ ned: c.notice || '' }), 'tint') : K.note('只有群主和管理员能修改。')] });
    },
    /* 邀请入群：最近新增的好友在前，已在群里的不能选 */
    invite(d) {
      const S = this.state, inG = d.make ? [] : Chats.visible(d.k).map(m => m.p), q = (S.iq || '').trim(), sel = S.isel || [], L = Chats.recent().filter(p => (p.n + p.note + p.acc).includes(q));
      return K.drawer(this, { title: d.make ? '发起群聊' : '邀请好友', body: [K.search(S.iq || '', iq => this.setState({ iq }), '搜好友'), K.pickList(this, L, sel, isel => this.setState({ isel }), k => inG.includes(k) ? '已在群里' : ''), Chats.hidden(d.k) && K.note('这个群隐藏了成员，已经在群里的人不会重复邀请。')],
        foot: K.btn(sel.length ? '邀请 ' + sel.length + ' 人' : '先选人', () => { this.close(); this.setState({ isel: [] }); this.say('已发出邀请，等群主同意'); }, 'primary', { disabled: !sel.length }) });
    }
  };
  /* 选人列表：分「最近新增」和「其他好友」，勾选状态按 key 保存，刷新列表不会丢 */
  K.pickList = (p, L, sel, on, why = () => '') => {
    const row = x => { const no = why(x.k); return { key: x.k, t: x.n, s: no || (x.added <= 9 ? (x.added <= 1 ? '昨天' : x.added + ' 天前') + '新增' + (x.note ? '，' + x.note : '') : x.note), img: x.i, sel: sel.includes(x.k), off: !!no, go: () => on(sel.includes(x.k) ? sel.filter(k => k !== x.k) : sel.concat(x.k)) }; };
    const a = L.filter(x => x.added <= 9), b = L.filter(x => x.added > 9);
    return L.length ? [a.length && K.cells(a.map(row), '最近新增'), b.length && K.cells(b.map(row), '其他好友')] : K.state({ icon: 'search', t: '没有找到', s: '换个名字或账号试试' });
  };

  /* ---------- 转发 ---------- */
  const pickTargets = p => {
    const S = p.state, q = (S.fq || '').trim(), sel = S.fsel || [], L = Chats.list().concat(Chats.P.filter(x => !Chats.list().some(c => c.k === x.k)).map(x => Chats.get(x.k))).filter(c => c.n.includes(q));
    return [K.search(S.fq || '', fq => p.setState({ fq }), '搜联系人和群'), L.length ? K.cells(L.map(c => ({ key: c.k, t: c.n, s: c.g ? c.g + ' 人' : '', img: c.i, sel: sel.includes(c.k), go: () => p.setState({ fsel: sel.includes(c.k) ? sel.filter(k => k !== c.k) : sel.concat(c.k) }) }))) : K.state({ icon: 'search', t: '没有找到' })];
  };
  const runForward = (p, msgs, how, keys) => {
    const out = { ...(p.state.fjob || {}) }; keys.forEach(k => { out[k] = 'wait'; }); p.setState({ fjob: out });
    keys.forEach((k, i) => setTimeout(() => {
      const bad = Chats.net() !== 'ok' || (k === 'chen' && !p.state.fretry);
      p.setState(s => ({ fjob: { ...s.fjob, [k]: bad ? 'fail' : 'ok' } }));
      if (bad) return;
      if (how === 'merge') Chats.add(k, { merge: { t: (p.c && p.c.g ? p.c.n : (p.c ? p.c.n + '和我' : '')) + '的聊天记录', l: msgs.map(m => ({ w: m.me ? '我' : m.nm || p.c.n, x: Chats.brief(m), t: m.t })) } });
      else msgs.forEach(m => Chats.add(k, { text: m.text, photo: m.photo, file: m.file, video: m.video, card: m.card && m.card.kind === 'who' ? m.card : null, sec: m.sec, merge: m.merge }));
    }, 500 + i * 450));
  };
  const progress = p => {
    const job = p.state.fjob || {}, ks = Object.keys(job), n = ks.filter(k => job[k] === 'ok').length, bad = ks.filter(k => job[k] === 'fail'), run = ks.some(k => job[k] === 'wait');
    return { ks, n, bad, run, body: [h('div', { style: 'display:flex;flex-direction:column;gap:8px' }, h('span', {}, run ? '正在发送 ' + n + ' / ' + ks.length : '已发送 ' + n + ' 个' + (bad.length ? '，' + bad.length + ' 个没发成' : '')), K.bar(ks.length ? (n + bad.length) / ks.length * 100 : 0)), K.cells(ks.map(k => { const c = Chats.get(k); return { t: c.n, img: c.i, right: job[k] === 'ok' ? K.tag('已发送', 'ok') : job[k] === 'fail' ? K.tag('没发成', 'bad') : h('i.k-spin') }; }))] };
  };
  window.Forward = { pickTargets, run: runForward, progress };

  /* ---------- 聊天页 ---------- */
  class ChatPage extends Page {
    get centerDialog() { return !APP; }
    constructor(p) { super(p); this.state = { cur: p.c || 'mom', panel: '', multi: null, open: 0, hs: {} }; }
    get c() { return Chats.get(this.state.cur); }
    get key() { return this.state.cur; }
    upd(o) { Chats.set(this.key, o); this.forceUpdate(); }
    /* 换了示例品牌：新群只在建它的那个品牌里有 */
    renderVals() {
      if (!APP || Chats.has(this.key)) return super.renderVals();
      const r = this.vals_ = this.ui({}); r.view = K.app({ title: '聊天', back: 'Main.html', body: K.state({ icon: 'chat-bubble', t: '这里没有这个聊天', s: '可能是在另一个示例品牌里建的群，或者对方还不是好友。', btns: K.btn('回到消息', 'Main.html', 'tint') }) }); return r;
    }
    chatUrl(k) { return APP ? Chats.url(Chats.get(k)) : 'WebChat.html?c=' + k; }
    componentDidMount() {
      addEventListener('resize', () => { const e = this.el; if (e && this.near) this.bottom(); }); // 键盘弹出时，最后一条跟着上移
      addEventListener('load', e => { if (this.near && this.el && this.el.contains(e.target)) this.bottom(); }, true); // 图片显示出来后会变高
      Chats.recover(this); this.was = this.el;
      if (this.props.m && this.el) this.jump(+this.props.m); else this.arrive(); // ?m= 直接定位到某条消息
    }
    /* 进入一个会话（第一次进、换聊天、窄屏从列表点进来）都滚到最新一条；从搜索结果进来的去那一条（to）。看到最后一条才算已读，没看到的保留数字 */
    arrive() { if (this.to) return; this.bottom(); requestAnimationFrame(() => this.seen()); }
    bottom() { this.near = true; if (this.el) this.el.scrollTop = this.el.scrollHeight; }
    seen() {
      const e = this.el; if (!e || !e.clientHeight) return;
      const c = this.c, end = this.near = e.scrollHeight - e.scrollTop - e.clientHeight < 40;
      if (Chats.net() !== 'ok') return;
      if (end && (c.u || c.at || c.mark)) { Chats.read(this.key); this.forceUpdate(); }
    }
    componentDidUpdate(p, s) {
      const n = this.c.l.length, sw = this.last && this.last.k !== this.key, fresh = this.el !== this.was;
      this.was = this.el;
      if (sw || fresh || (this.last && n > this.last.n) || (s && s.panel !== this.state.panel)) this.arrive();
      this.last = { k: this.key, n };
    }
    /* 权限可能刚被别人改掉：提交时再确认一次 */
    guard(k, fn) {
      if (Page.mem.get('lost')) { Page.mem.set('lost', false); Chats.setRole(k, 'member'); this.closeAll(); return this.ask('lost', { title: '没有操作成功', text: '你已经不是管理员了，这次操作没有生效。', info: true }); }
      fn(); this.forceUpdate();
    }
    demo() {
      const c = this.c, S = this.state, mem = (k, v) => { Page.mem.set(k, v); this.forceUpdate(); this.seen(); };
      return [['连接', Chats.NET, Chats.net(), v => mem('net', v)], ['发送结果', Chats.OUT, Page.mem.get('out', 'ok'), v => mem('out', v)],
        ['下载结果', [['ok', '正常'], ['gone', '已过期'], ['deny', '没权限'], ['err', '失败']], Page.mem.get('dl', 'ok'), v => mem('dl', v)],
        c.g && ['我的身份', [['member', '普通成员'], ['admin', '管理员'], ['owner', '群主']], Chats.role(c.k), v => { Chats.setRole(c.k, v); this.forceUpdate(); }],
        c.g && ['操作时权限', [[false, '没变'], [true, '刚被取消']], !!Page.mem.get('lost'), v => mem('lost', v)],
        ...(c.g ? Friend.groupDemo(this, c.k) : []),
        c.g && ['群里', [['', '正常'], ['all', '全员禁言'], ['me', '我被禁言']], c.quiet || '', quiet => this.upd({ quiet })],
        ['查找记录', [['', '正常'], ['err', '加载失败']], Page.mem.get('hs', ''), v => mem('hs', v)],
        ['按品牌启用', [['videoResume', '大视频续传'], ['voiceSave', '网页下载语音']].map(([k, t]) => [k, (Feat.get(k) ? '✓ ' : '') + t]), '', k => { Feat.set(k, !Feat.get(k)); this.forceUpdate(); }]];
    }

    /* ----- 消息 ----- */
    sender(m) { const c = this.c; return m.me ? { n: '我', i: Chats.av('koi') } : { n: m.nm || c.n, i: m.av || c.i }; }
    jump(id) {
      this.to = id; this.near = false; this.closeAll(); this.setState({ hit: id }); clearTimeout(this.ht);
      setTimeout(() => { this.to = 0; const n = this.el && this.el.querySelector('[data-m="' + id + '"]'); if (n) this.el.scrollTop = n.offsetTop - this.el.clientHeight / 2 + n.offsetHeight / 2; this.seen(); }, 30);
      this.ht = setTimeout(() => this.setState({ hit: 0 }), 2600);
    }
    acts(m) {
      const c = this.c, pins = c.pins || [], adm = !c.g || Chats.role(c.k) !== 'member', on = pins.includes(m.id);
      return [m.text && { t: '复制', go: () => this.say('已复制') }, !m.st && { t: '转发', go: () => this.forward([m.id]) }, { t: '收藏', go: () => this.say('已收藏，在「我」里能找到') },
        { t: '引用', go: () => { Chats.set(c.k, { quote: this.sender(m).n + '：' + Chats.brief(m) }); this.setState({ voice: false }); } },
        m.me && !m.st ? { t: '撤回', go: () => Chats.edit(c.k, m.id, { note: '你撤回了一条消息', redo: m.text }) } : m.text && !m.me && Feat.pro() && { t: '翻译', go: () => Chats.edit(c.k, m.id, { tr: '[译文示例]' }) },
        { t: on ? '取消置顶' : '置顶', off: !adm, s: adm ? '' : '只有管理员能置顶', go: () => { Chats.set(c.k, { pins: on ? pins.filter(x => x !== m.id) : pins.concat(m.id) }); this.say(on ? '已取消置顶' : '已置顶，聊天里的人都能看到'); } },
        m.sec && !APP && Feat.get('voiceSave') && { t: '下载语音', go: () => this.say('正在下载 语音 ' + m.sec + ' 秒') },
        { t: '多选', go: () => this.setState({ multi: [m.id] }) }, { t: '删除', red: 1, go: () => this.ask('dm', { title: '删除这条消息？', text: '只从你自己的设备上删除', ok: '删除', danger: true, fn: () => { Chats.del(c.k, [m.id]); this.forceUpdate(); } }) }]
        .filter(Boolean).map(a => ({ ...a, go: () => { a.go(); this.forceUpdate(); } }));
    }
    more(m) { return e => { e.preventDefault(); if (m.note || this.state.multi) return; APP ? K.openMenu(this, '消息', this.acts(m)) : this.open('ctx', { l: this.acts(m), x: e.clientX, y: e.clientY }); }; }
    forward(ids) { this.setState({ fsel: [], fq: '', fjob: null, fretry: 0, how: 'each', fids: ids, multi: null }); this.open('forward'); }

    row(m) {
      const S = this.state, c = this.c;
      if (m.note) return h('div.m-note', { key: m.id, 'data-m': m.id, class: S.hit === m.id ? 'hit' : null }, m.note, m.redo && h('button', { type: 'button', onclick: () => this.upd({ draft: m.redo }) }, '重新编辑'));
      const p = this.sender(m), multi = S.multi, on = multi && multi.includes(m.id), pick = () => this.setState({ multi: on ? multi.filter(x => x !== m.id) : multi.concat(m.id) });
      return h('div.m', { key: m.id, 'data-m': m.id, 'data-p': m.jie ? '' : null, class: [m.me ? 'me' : '', S.hit === m.id ? 'hit' : '', multi ? 'pick' : ''].join(' ').trim() || null, oncontextmenu: this.more(m), onclick: multi ? e => { e.preventDefault(); e.stopPropagation(); pick(); } : null },
        multi && h('button.k-check', { type: 'button', class: on ? 'on' : null, 'aria-pressed': !!on, 'aria-label': '选中这条消息' }, on ? K.icon('check-small', 16) : null),
        h('img.m-av', { alt: p.n, src: p.i }),
        h('div.m-col', {}, APP ? c.g && !m.me && h('span.m-who', {}, p.n) : h('span.m-who', {}, p.n + '　' + (m.t || '')), this.pop && this.pop(m),
          h('div.m-line', {}, this.body(m), this.side(m)), m.words && h('div.m-words', {}, m.words), m.tr && h('div.m-words', {}, m.tr), m.quote && h('div.m-quote', {}, m.quote), this.why(m)));
    }
    /* 气泡旁边：发送中、红叹号、已读 */
    side(m) {
      const c = this.c, again = () => m.why === 'black' ? this.ask('w', { title: '对方拒收了', text: '对方可能把你加入了黑名单，再发也收不到。', info: true }) : this.ask('w', { title: '重新发送？', text: Chats.why[m.why] || '', ok: '重新发送', fn: () => m.file || m.video ? this.reup(m) : Chats.settle(this, c.k, m.id) });
      if (m.st === 'sending') return h('i.k-spin', { role: 'status', 'aria-label': '发送中' });
      if (m.st === 'fail') return h('button.m-bad', { type: 'button', 'aria-label': '没有发出去，点按查看', onclick: again }, '!');
      if (m.sec && !m.me) return [!m.read && h('span.m-dot', { role: 'img', 'aria-label': '未听' }), m.hidden && !m.words && h('button.m-txt', { type: 'button', 'data-p': '', onclick: () => { Chats.edit(c.k, m.id, { words: m.hidden, read: 1 }); this.forceUpdate(); } }, '转文字')];
      if (!m.me || m.st || c.self || m.packet || m.card) return null;
      if (c.g) return Feat.get('seen') && h('button.m-rd', { type: 'button', onclick: () => this.open('readers', { n: m.rd || 0 }) }, m.rd ? m.rd + ' 人已读' : '未读');
      return h('span.m-rd', {}, m.rd ? '已读' : '未读');
    }
    /* 重新上传。网页刷新后浏览器拿不到原文件，要重新选一次；消息还是原来那一条 */
    reup(m) {
      const c = this.c, v = m.video && Feat.get('videoResume'), go = () => Chats.upload(this, c.k, null, m.id);
      m.why === 'gone' && !APP ? this.ask('pf', { title: '重新选这个文件', text: '页面刷新后，要重新选一次「' + (m.file || m.video).n + '」。' + (v ? '选好后从 ' + (m.pc || 0) + '% 接着传。' : '选好后重新上传。'), ok: '选文件', fn: go }) : go();
    }
    why(m) { return m.st === 'fail' && h('span.m-why', { role: 'alert' }, Chats.why[m.why] || '没有发出去'); }
    body(m) {
      const S = this.state, c = this.c, ed = o => { Chats.edit(c.k, m.id, o); this.forceUpdate(); };
      if (m.photo) return h('button.m-pic', { type: 'button', 'aria-label': '看大图', onclick: () => this.photo(m) }, h('img', { src: m.photo, alt: m.alt || '图片' }));
      if (m.sec) return h('button.m-voice', { type: 'button', 'aria-label': S.playing === m.id ? '停止播放' : '播放语音 ' + m.sec + ' 秒', class: S.playing === m.id ? 'on' : null, style: `width:${Math.min(210, 78 + m.sec * 4)}px`, onclick: () => { ed({ read: 1 }); clearTimeout(this.vt); this.setState({ playing: S.playing === m.id ? 0 : m.id }); this.vt = setTimeout(() => this.setState({ playing: 0 }), 3000); } }, K.icon('voice-wave', 20), m.sec + '″');
      if (m.jie) return this.jie(m);
      if (m.packet) return this.packet(m);
      if (m.card) return this.card(m);
      if (m.file || m.video) return this.file(m);
      if (m.merge) return h('button.m-merge', { type: 'button', onclick: () => this.open('merge', m.merge) }, h('strong', {}, m.merge.t), m.merge.l.slice(0, 3).map(x => h('span', {}, x.w + '：' + x.x)), h('small', {}, '聊天记录，共 ' + m.merge.l.length + ' 条'));
      return h(APP ? 'button.m-b' : 'div.m-b', APP ? { type: 'button', onclick: () => this.setState({ open: S.open === m.id ? 0 : m.id }) } : {}, m.at && h('b', {}, m.at), m.text);
    }
    photo(m) { APP ? location.href = 'Viewer.html' : this.open('photo', { m }); }
    money(cls, ic, t, s, foot, go) { return typeof go === 'string' ? h('a.m-money.' + cls, { href: go }, h('span', {}, ic, h('span', {}, h('strong', {}, t), h('small', {}, s))), h('em', {}, foot)) : h('button.m-money.' + cls, { type: 'button', onclick: go }, h('span', {}, ic, h('span', {}, h('strong', {}, t), h('small', {}, s))), h('em', {}, foot)); }
    packet(m) {
      const got = m.got, s = m.mine ? (m.only ? '等' + m.only + '领取' : '等对方领取') : got ? '已领取' + (this.c.g ? ' ' + K.yuan(m.fen) + ' 元' : '') : this.c.g ? '还剩 4 个，点开领取' : '点开领取';
      return this.money(got ? 'packet.got' : 'packet', h('i', { 'aria-hidden': 'true' }, '福'), m.packet, APP || m.mine || got ? s : '在手机上领取', m.only ? '专属红包' : m.luck ? '拼手气红包' : '红包', () => this.openPacket(m));
    }
    card(m) {
      const k = m.card;
      if (k.kind === 'who') return this.money('who', K.icon('user', 26), k.n, k.s || '名片', '名片', APP ? 'FriendCard.html' : () => this.say('在通讯录里查看 ' + k.n));
      return this.money('tr', K.icon('transfer', 26), '¥ ' + K.yuan(k.fen), k.s, '转账', APP ? (m.me ? 'BillDetail.html' + (m.tx ? '?id=' + m.tx : '') : 'ReceiveTransfer.html') : () => this.open('tr', { m }));
    }
    /* 文件和大视频 */
    file(m) {
      const c = this.c, f = m.file || m.video, v = !!m.video, dl = m.dl || {}, ed = o => { Chats.edit(c.k, m.id, o); this.forceUpdate(); };
      const get = () => {
        ed({ dl: { st: 'run', pc: 10 } });
        const step = pc => setTimeout(() => { const out = Page.mem.get('dl', 'ok'); if (out !== 'ok') return ed({ dl: { st: out } }); ed({ dl: pc >= 100 ? { st: 'done' } : { st: 'run', pc } }); if (pc < 100) step(pc + 30); }, 280); step(40);
      };
      const up = { up: '上传中 ' + (m.pc || 0) + '%', pause: ({ net: '网络断开，已暂停 ', gone: '页面刷新过，已暂停 ' }[m.why] || '已暂停 ') + (m.pc || 0) + '%', wait: '已传完，等待确认', sending: '发送中', fail: f.size }[m.st];
      const txt = up || { run: '下载中 ' + dl.pc + '%', gone: '文件已过期，不能下载', deny: '你没有权限下载', err: '下载失败' }[dl.st] || f.size + (m.me && !c.self ? '，已发送' : '');
      const L = (t, go) => h('button.m-link', { type: 'button', onclick: e => { e.stopPropagation(); go(); } }, t);
      const op = m.st === 'up' ? (v && Feat.get('videoResume') ? L('暂停', () => ed({ st: 'pause', why: '' })) : L('取消', () => { Chats.del(c.k, [m.id]); this.forceUpdate(); })) : m.st === 'pause' ? L(Feat.get('videoResume') ? '继续' : '重新上传', () => this.reup(m)) : m.st === 'fail' && m.why !== 'black' ? L(m.why === 'gone' && !APP ? '重新选文件' : '重试', () => this.reup(m))
        : m.st ? null : dl.st === 'done' ? L('打开', () => APP ? location.href = 'FileView.html' : this.say('正在打开 ' + f.n)) : dl.st === 'run' || dl.st === 'gone' || dl.st === 'deny' ? null : L(dl.st === 'err' ? '重试' : '下载', get);
      const pc = m.st === 'up' || m.st === 'pause' ? m.pc : dl.st === 'run' ? dl.pc : null;
      return h('div.m-file', {}, h('div', {}, h('span.m-file-i', {}, K.icon(v ? 'video' : 'file', 24)), h('span.m-file-t', {}, h('span', {}, f.n), h('small', { class: dl.st && !['run', 'done'].includes(dl.st) ? 'red' : null }, txt)), op), pc != null && K.bar(pc));
    }
    jie(m) {
      const S = this.c, on = S.join, L = [['爸爸', 2], ['姑姑', 3], ['小杰', 1]].concat(on ? [['小宁（我）', 1]] : []);
      return h('div.m-jie', {}, h('div', {}, h('strong', {}, '元旦聚餐接龙'), h('small', {}, '共 ' + L.reduce((a, b) => a + b[1], 0) + ' 人')), h('ol', {}, L.map(([n, x], i) => h('li', { class: i === 3 ? 'mine' : null }, h('span', {}, i + 1), h('span', {}, n), h('span', {}, x + ' 人')))), h('button', { type: 'button', class: on ? 'on' : null, onclick: () => this.upd({ join: !on }) }, on ? '已参加，点按取消' : '我要参加'));
    }
    /* 顶部：连接状态、置顶消息、查找结果返回 */
    heads() {
      const c = this.c, net = Chats.net(), pins = (c.pins || []).map(id => c.l.find(m => m.id === id)).filter(Boolean), last = pins[pins.length - 1], hs = c.hs;
      const w = Pay.pending(); // 上一笔付款没查清，回到聊天里也看得到
      return [w && h('div.m-net.re', { role: 'status' }, K.icon('clock', 18), h('span', {}, (w.kind === 'rp' ? '发到「' : '转给「') + Chats.get(w.k).n + '」的 ¥ ' + K.yuan(w.fen) + ' 还没查清'), h('button', { type: 'button', onclick: () => APP ? location.href = (w.kind === 'rp' ? 'SendPacket' : 'Transfer') + '.html?c=' + w.k : Pay.open(this, { k: w.k, kind: w.kind }) }, '去查询')), net !== 'ok' && h('div.m-net', { role: 'status', class: net }, net === 'off' ? K.icon('wifi-off', 18) : h('i.k-spin'), h('span', {}, Chats.netText[net]), net === 'off' && h('button', { type: 'button', onclick: () => { Page.mem.set('net', 're'); this.forceUpdate(); setTimeout(() => { Page.mem.set('net', 'sync'); this.forceUpdate(); }, 900); setTimeout(() => { Page.mem.set('net', 'ok'); this.forceUpdate(); this.seen(); }, 1900); } }, '重新连接')),
        last && h('div.m-pin', {}, h('button', { type: 'button', onclick: () => this.jump(last.id) }, h('b', {}, '置顶'), h('span', {}, this.sender(last).n + '：' + Chats.brief(last))), h('button', { type: 'button', onclick: () => this.open('pins') }, pins.length > 1 ? '共 ' + pins.length + ' 条' : '管理')),
        hs && hs.from && h('div.m-back', {}, h('button', { type: 'button', onclick: () => { Chats.set(c.k, { hs: { ...hs, from: 0 } }); this.open('history'); } }, K.icon('back', 18), '返回查找结果'), h('button', { type: 'button', 'aria-label': '不再返回', onclick: () => this.upd({ hs: { ...hs, from: 0 } }) }, K.icon('close-small', 16)))];
    }
    /* 不能发言时，输入栏换成说明 */
    blocked() { const c = this.c; return c.g && Chats.role(c.k) === 'member' && c.quiet ? (c.quiet === 'all' ? '全员禁言中，只有群主和管理员能发言' : '你被禁言了，还剩 58 分钟') : ''; }
    multiBar() {
      const S = this.state, n = S.multi.length, c = this.c, ids = c.l.filter(m => S.multi.includes(m.id)).map(m => m.id);
      const B = (ic, t, go, red) => h('button', { type: 'button', disabled: !n, class: red ? 'red' : null, onclick: go }, K.icon(ic, 22), t);
      return h('div.m-multi', {}, h('span', {}, n ? '已选 ' + n + ' 条' : '请选择消息'), B('return', '转发', () => this.forward(ids)), B('star', '收藏', () => { this.setState({ multi: null }); this.say('已收藏 ' + n + ' 条'); }), B('close', '删除', () => this.ask('dm', { title: '删除这 ' + n + ' 条消息？', text: '只从你自己的设备上删除', ok: '删除', danger: true, fn: () => { Chats.del(c.k, ids); this.setState({ multi: null }); } }), 1), K.btn('取消', () => this.setState({ multi: null }), 'text'));
    }
    send() {
      const c = this.c, x = (c.draft || '').trim(); if (!x) return;
      Chats.set(c.k, { draft: '', quote: '' }); Chats.send(this, c.k, { text: x, quote: c.quote || '' });
    }
    media(kind) {
      const k = this.key;
      if (kind === 'photo') return Chats.send(this, k, { photo: Chats.PIC, alt: '河边的石桥' });
      if (kind === 'file') return Chats.upload(this, k, { file: Chats.FILE });
      if (kind === 'who') return Chats.send(this, k, { card: { kind: 'who', n: '何师傅', s: '空调维修' } });
      const v = { n: '元旦聚会.mp4', size: '286 MB' };
      if (Chats.tooBig(v)) return this.ask('v', { title: '视频太大了', text: '这个视频 286 MB，现在单个视频最多 ' + Feat.get('videoMax') + ' MB。可以剪短一些再发。', info: true });
      Chats.upload(this, k, { video: v });
    }

    /* 查找聊天记录 */
    find(c, s) {
      const kind = m => m.photo ? '图片' : m.video ? '视频' : m.file ? '文件' : m.sec ? '语音' : m.face ? '表情' : m.text || m.jie || m.merge ? '文字' : '', q = (s.q || '').trim();
      const extra = [{ id: 'x1', t: '12月20日', nm: c.g ? c.l.find(m => m.nm)?.nm : '', av: c.g ? c.l.find(m => m.nm)?.av : '', face: 1, text: '😂', old: 1 }];
      return c.l.concat(s.cat === '表情' ? extra : []).filter(m => !m.note && kind(m) && (!s.cat || s.cat === '全部' || kind(m) === s.cat) && (!s.who || this.sender(m).n === s.who) && (!s.date || (/^\d\d:|刚刚/.test(m.t) ? '今天' : m.t) === s.date) && (!q || (m.old ? m.text.includes(q) : Chats.hits(m, q))));
    }
    get layers() {
      return { ...GroupLayers, ...this.more_,
        ctx: d => K.ctx(this, d.l, d.x, d.y),
        history() {
          const c = this.c, s = c.hs || { q: '', cat: '全部' }, set = o => { Chats.set(c.k, { hs: { ...s, ...o } }); this.forceUpdate(); }, bad = Page.mem.get('hs', '') === 'err';
          const L = this.find(c, s), any = s.q || s.who || s.date || (s.cat && s.cat !== '全部'), who = c.g ? [...new Set(c.l.filter(m => m.nm).map(m => m.nm)), '我'] : [c.n, '我'], days = [...new Set(c.l.filter(m => !m.note).map(m => /^\d\d:|刚刚/.test(m.t) ? '今天' : m.t))];
          const go = m => { if (m.old) return this.say('示例里这条在更早的记录中'); Chats.set(c.k, { hs: { ...s, from: 1 } }); this.jump(m.id); };
          const pics = s.cat === '图片';
          return K.drawer(this, { title: '查找聊天记录', body: [K.search(s.q, q => set({ q }), '在「' + c.n + '」里查找'), K.chips(['全部', '文字', '图片', '视频', '文件', '语音', '表情'], s.cat || '全部', cat => set({ cat })),
            h('div.k-toolbar', {}, K.select('按成员', s.who || '', [['', '全部成员'], ...who], who => set({ who })), K.select('按日期', s.date || '', [['', '全部日期'], ...days], date => set({ date }))),
            bad ? K.state({ kind: 'bad', icon: 'wifi-off', t: '没加载出来', s: '请检查网络后重试', btns: K.btn('重试', () => { Page.mem.set('hs', ''); this.forceUpdate(); }, 'tint') })
              : !any ? K.state({ icon: 'search', t: '搜这个聊天里的内容', s: '只在「' + c.n + '」里查找。要找所有聊天，用消息列表上方的搜索' })
              : !L.length ? K.state({ icon: 'search', t: '没有找到', s: '换个词，或者去掉筛选条件', btns: K.btn('清空条件', () => set({ q: '', cat: '全部', who: '', date: '' }), 'tint') })
              : pics ? h('div.m-pics', {}, L.map(m => h('button', { type: 'button', 'aria-label': this.sender(m).n + ' ' + m.t, onclick: () => go(m) }, h('img', { src: m.photo, alt: m.alt || '图片' }))))
              : K.cells(L.map(m => { const p = this.sender(m); return { t: h('span', { style: 'font-size:var(--txt-14);color:var(--ink-muted)' }, p.n + '　' + m.t), s: h('span', { style: 'font-size:var(--txt-16);color:var(--ink)' }, mark(Chats.snip(m, (s.q || '').trim()), (s.q || '').trim())), img: p.i, go: () => go(m), noArrow: 1 }; }), L.length + ' 条结果')] });
        },
        photo: d => K.sheet(this, { title: '图片', w: 860, body: h('img', { src: d.m.photo, alt: d.m.alt || '图片', style: 'width:100%;border-radius:12px' }), foot: [K.btn('下载', () => this.say('正在下载'), 'plain'), K.btn('在聊天里看', () => this.jump(d.m.id))] }),
        rp: d => K.sheet(this, { title: '红包详情', body: [h('div.pay-amt', {}, '¥ ', K.yuan(d.m.fen)), K.kv([['发到', this.c.n], this.c.g && ['红包', Pay.rpText(d.m)], d.m.only && ['指定的人', d.m.only], ['留言', d.m.packet], ['状态', d.m.only ? '等' + d.m.only + '领取' : '等对方领取'], d.m.tx && ['单号', d.m.tx]])], foot: K.btn('知道了', () => this.close()) }),
        tr: d => K.sheet(this, { title: '转账详情', body: [h('div.pay-amt', {}, '¥ ', K.yuan(d.m.card.fen)), K.kv([['状态', d.m.card.s], [d.m.me ? '转给' : '来自', this.c.n], d.m.card.memo ? ['留言', d.m.card.memo] : null, ['时间', d.m.t], d.m.tx && ['单号', d.m.tx]])], foot: K.btn('看账单', 'WebBills.html' + (d.m.tx ? '?q=' + d.m.tx : ''), 'plain') }),
        merge: d => K.drawer(this, { title: d.t, body: [K.cells(d.l.map(x => ({ t: h('span', { style: 'font-size:var(--txt-14);color:var(--ink-muted)' }, x.w + '　' + (x.t || '')), s: h('span', { style: 'font-size:var(--txt-16);color:var(--ink)' }, x.x) }))), K.note('转发时的内容，原聊天之后的变化不会同步过来。')] }),
        readers(d) {
          if (!Feat.get('seen')) return K.sheet(this, { title: '消息已读情况', body: K.state({ icon: 'lock', t: '已读未读暂未开放' }) });
          /* 人数照常给，名字只列现在看得到的人（Chats.visible）。名单和人数对不上时写明 */
          const k = this.key, sum = this.c.g - 1, n = Math.min(d.n, sum), t = this.state.rt || 0, seen = Chats.visible(k).map(m => m.u), all = Chats.members(k).filter(m => m.p !== 'me'), L = (t ? all.slice(n) : all.slice(0, n)).filter(m => seen.includes(m.u)), rest = (t ? sum - n : n) - L.length;
          return K.sheet(this, { title: '消息已读情况', body: [K.seg(['已读 ' + n, '未读 ' + (sum - n)], t, rt => this.setState({ rt })), L.length ? K.cells(L.map(m => ({ t: m.n, img: m.i }))) : !rest && K.state({ t: t ? '大家都看过了' : '还没有人看' }), rest > 0 && K.note(Chats.hidden(k) ? '这个群隐藏了成员，只列出群主和管理员。另有 ' + rest + ' 人。' : '另有 ' + rest + ' 人未列出')] });
        },
        pins() {
          const c = this.c, adm = !c.g || Chats.role(c.k) !== 'member', L = (c.pins || []).map(id => c.l.find(m => m.id === id)).filter(Boolean).reverse();
          return K.sheet(this, { title: '置顶消息', body: L.length ? [K.cells(L.map(m => ({ t: Chats.brief(m), s: this.sender(m).n + '　' + m.t, go: () => this.jump(m.id) }))), adm ? K.btn('全部取消置顶', () => this.guard(c.k, () => { Chats.set(c.k, { pins: [] }); this.close(); }), 'plain') : K.note('只有群主和管理员能取消置顶。')] : K.state({ t: '没有置顶消息' }) });
        },
        forward() {
          const S = this.state, msgs = this.c.l.filter(m => S.fids.includes(m.id)), quit = () => { this.close(); this.setState({ fjob: null }); };
          if (S.fjob) { const j = progress(this); return K.sheet(this, { title: j.run ? '正在转发' : '转发结果', lock: j.run, body: j.body, foot: [j.bad.length && !j.run && K.btn('重发没成的', () => { this.setState({ fretry: 1 }); runForward(this, msgs, S.how, j.bad); }, 'plain'), K.btn(j.run ? '请稍候' : '完成', quit, 'primary', { disabled: j.run })] }); }
          const many = msgs.length > 1;
          return K.drawer(this, { title: '转发给', body: [many && K.seg(['逐条转发', '合并转发'], S.how === 'merge' ? 1 : 0, i => this.setState({ how: i ? 'merge' : 'each' })), K.note(many ? msgs.length + ' 条消息' : '「' + Chats.brief(msgs[0] || {}) + '」'), pickTargets(this)], foot: K.btn(S.fsel.length ? '发送给 ' + S.fsel.length + ' 个' : '先选人或群', () => runForward(this, msgs, S.how, S.fsel), 'primary', { disabled: !S.fsel.length }) });
        },
        callPick(d) {
          const S = this.state, k = this.key, pick = () => Chats.visible(k).filter(m => m.p !== 'me'), L = pick(), sel = (S.csel || []).filter(n => L.some(m => m.n === n)), max = 8; // 看不到的人不列、不能选；选好以后看不到了，也从已选里去掉
          return K.drawer(this, { title: d.video ? '发起群视频' : '发起群语音', body: [K.note('最多选 ' + max + ' 人，通话中还能再邀请。' + (Chats.hidden(k) ? '这个群隐藏了成员，只能选群主和管理员。' : '')), K.cells(L.map(m => ({ t: m.n, img: m.i, sel: sel.includes(m.n), go: () => sel.includes(m.n) ? this.setState({ csel: sel.filter(x => x !== m.n) }) : sel.length >= max ? this.say('最多选 ' + max + ' 人') : this.setState({ csel: sel.concat(m.n) }) })))],
            foot: K.btn(sel.length ? '呼叫 ' + sel.length + ' 人' : '先选人', () => { const ok = sel.filter(n => pick().some(m => m.n === n)); if (!ok.length) return this.forceUpdate(); Page.mem.set('callWith', ok); location.href = (APP ? (d.video ? 'Call' : 'VoiceCall') : d.video ? 'WebCall' : 'WebVoice') + '.html?c=' + this.key; }, 'primary', { disabled: !sel.length }) });
        }
      };
    }
    call(video) { const c = this.c; if (c.g) { this.setState({ csel: [] }); return this.open('callPick', { video }); } location.href = (APP ? (video ? 'Call' : 'VoiceCall') : video ? 'WebCall' : 'WebVoice') + '.html?c=' + c.k; }
    memberList(k, L, q) {
      const ban = Chats.ban(k), role = Chats.role(k), n = Chats.applied(k);
      return [K.search(this.state.mq || '', mq => this.setState({ mq }), '搜群成员'), role !== 'member' && !q && K.cells([{ t: '入群申请', v: 3 - n ? (3 - n) + ' 人待处理' : '已处理完', go: () => this.open('apply', { k }) }, { t: '全员禁言', s: '只有群主和管理员能说话', sw: Chats.get(k).quiet === 'all', go: () => this.guard(k, () => Chats.set(k, { quiet: Chats.get(k).quiet === 'all' ? '' : 'all' })) }]),
        L.length ? K.cells(L.map(m => ({ key: m.n, t: m.n, img: m.i, v: ban[m.n] ? '' : m.role, tag: ban[m.n] && K.tag('禁言中', 'bad'), s: ban[m.n] ? (ban[m.n] === '永久' ? '永久' : '还剩 ' + ban[m.n]) : '', go: () => this.open('member', { k, m }), menu: () => this.open('member', { k, m }) }))) : K.state({ icon: 'search', t: '没有这个成员' }), !q && L.length < Chats.get(k).g && K.note(Chats.hidden(k) ? '这个群隐藏了成员，只能看到群主和管理员。' : '示例只列出部分成员。'), !APP && role !== 'member' && K.note('在成员上点右键，也能打开管理菜单。')];
    }
  }
  /* App 消息菜单：用底部菜单；网页版右键菜单：跟着鼠标 */
  K.openMenu = (p, title, items) => { p.menu_ = { title, items }; p.open('menu_'); };
  Object.defineProperty(ChatPage.prototype, 'more_', { get() { return { menu_: () => K.menu(this, this.menu_.title, this.menu_.items) }; } });
  K.ctx = (p, items, x, y) => h('div.k-ctxm', { onclick: () => p.close(), oncontextmenu: e => { e.preventDefault(); p.close(); } }, h('div.k-ctx', { role: 'dialog', 'aria-label': '菜单', tabindex: '-1', style: `left:${Math.max(8, Math.min(x / Page.size().z, Page.size().w - 176))}px;top:${Math.max(8, Math.min(y / Page.size().z, Page.size().h - items.length * 38 - 20))}px` }, items.map(i => h('button', { type: 'button', class: i.red ? 'red' : null, disabled: !!i.off, title: i.s || null, onclick: e => { e.stopPropagation(); p.close(); i.go(); } }, i.t))));

  Object.assign(GroupLayers, Friend.layers);
  ChatPage.FACES = FACES; ChatPage.GroupLayers = GroupLayers; ChatPage.can = can;
  window.ChatPage = ChatPage;
})();
/* 聊天背景：每个聊天单独设置，默认是米灰底色 */
window.BG = [['', '默认'], ['warm', '暖白'], ['blue', '浅青'], ['green', '浅竹'], ['pic', '山水']];
window.BgPick = p => {
  const c = p.c, cur = 'bgv' in p.state ? p.state.bgv : c.bg || '', quit = () => { p.setState(s => { const n = { ...s }; delete n.bgv; p.state = n; return {}; }); p.close(); };
  return K.sheet(p, { title: '聊天背景', body: [h('div.bg-pre', { class: 'bg-' + cur }, h('p', {}, '周六一起去徒步吗？'), h('p.me', {}, '去，几点？')), h('div.bg-list', { role: 'radiogroup' }, BG.map(([k, t]) => h('button', { type: 'button', role: 'radio', 'aria-checked': k === cur, onclick: () => p.setState({ bgv: k }) }, h('i', { class: 'bg-' + k }), t)))], foot: [K.btn('取消', quit, 'plain'), K.btn('用这个背景', () => { Chats.set(c.k, { bg: cur }); quit(); p.say('已换好，只影响这个聊天'); })] });
};
