/* App 单聊和群聊的外框。Chat.html?c=lin 这样指定聊天对象；Group.html?c=hike 指定群 */
(function () {
  const ic = (n, label, x, size = 24) => h(x.href ? 'a.m-ic' : 'button.m-ic', { ...(x.href ? {} : { type: 'button' }), 'aria-label': label, ...x }, K.icon(n, size));
  class AppChat extends ChatPage {
    constructor(p, def) {
      super(p); const s = p.start || '';
      Object.assign(this.state, { cur: p.c || def, panel: s === 'more' ? 'more' : '', voice: s === 'voice', rec: s === 'voice', pk: s === 'packet' ? 6 : 0 });
    }
    demo() { const c = this.c; return super.demo().concat(c.g ? [['群在线人数', [[true, '可以看'], [false, '不可见']], Page.mem.get('seeOn', true), v => { Page.mem.set('seeOn', v); this.forceUpdate(); }]] : []); }
    openPacket(m) { m.mine ? this.open('rp', { m }) : this.setState({ pk: m.id }); }
    /* 点气泡：在上方弹出一排操作 */
    pop(m) {
      const S = this.state; if (S.open !== m.id || !m.text || S.multi) return null;
      const A = this.acts(m), top = A.slice(0, 5), run = a => () => { this.setState({ open: 0 }); a.go(); };
      return h('div.m-pop', {}, top.map(a => h('button', { type: 'button', onclick: run(a) }, a.t)), h('button', { type: 'button', onclick: () => { this.setState({ open: 0 }); K.openMenu(this, '消息', A.slice(5)); } }, '更多'));
    }
    foot() {
      const S = this.state, c = this.c, no = this.blocked(), draft = c.draft || '', set = o => this.setState(o);
      if (S.multi) return h('footer.m-foot', { style: 'padding-bottom:20px' }, this.multiBar());
      if (no) return h('footer.m-foot', { style: 'padding-bottom:20px' }, h('div.m-no', {}, K.icon('lock', 18), no));
      const tools = [['照片', 'image', () => this.ask('pic', { title: '发照片', opts: ['从相册选', '拍一张'], fn: () => this.media('photo') })], ['拍摄', 'camera', () => this.ask('pic', { title: '拍照还是录像', opts: ['拍照', '录像（最长 60 秒）', '从相册选大视频'], fn: v => this.media(v === '从相册选大视频' ? 'video' : 'photo') })],
        ['视频通话', 'video', () => this.call(true)], ['位置', 'location', 'SendLocation.html'], Feat.get('packet') && ['红包', 'red-packet', 'SendPacket.html?c=' + c.k, 1], !c.g && Feat.get('transfer') && ['转账', 'transfer', 'Transfer.html?c=' + c.k], ['文件', 'file', () => this.media('file')], ['名片', 'id-card', () => this.media('who')]].filter(Boolean);
      const tile = ([t, i, go, red]) => h(typeof go === 'string' ? 'a.m-tool' : 'button.m-tool', typeof go === 'string' ? { href: go } : { type: 'button', onclick: () => { set({ panel: '' }); go(); } }, h('span', { class: red ? 'red' : null }, K.icon(i, 26)), t);
      return h('footer.m-foot', { style: S.panel ? null : 'padding-bottom:20px' },
        c.quote && h('div.m-quoting', {}, h('span', {}, '引用 ' + c.quote), ic('close-small', '取消引用', { onclick: () => this.upd({ quote: '' }) }, 18)),
        h('div.m-input', {}, ic(S.voice ? 'keyboard' : 'mic', S.voice ? '切换到键盘' : '切换到语音', { onclick: () => set({ voice: !S.voice, panel: '' }) }),
          S.voice ? h('button.m-hold', { type: 'button', onpointerdown: () => set({ rec: true }), onpointerup: () => this.recEnd() }, '按住 说话')
            : h('input', { 'aria-label': '输入消息', value: draft, placeholder: c.g && !(document.documentElement.style.getPropertyValue('--fs') > 1.1) ? '输入消息，@提醒家人' : '输入消息', enterkeyhint: 'send', oninput: e => this.upd({ draft: e.target.value }), onfocus: () => { set({ panel: '' }); setTimeout(() => this.bottom(), 250); }, onkeydown: e => { if (e.key === 'Enter' && !e.isComposing) this.send(); } }),
          ic('emoji', '表情', { onclick: () => set({ panel: S.panel === 'emoji' ? '' : 'emoji', voice: false }) }), draft.trim() ? h('button.m-send', { type: 'button', onclick: () => this.send() }, '发送') : ic('plus-circle', '更多功能', { onclick: () => set({ panel: S.panel === 'more' ? '' : 'more', voice: false }) })),
        S.panel === 'more' && h('div.m-tools', {}, tools.map(tile)), S.panel === 'emoji' && h('div.m-faces', {}, ChatPage.FACES.map(f => h('button', { type: 'button', 'aria-label': f, onclick: () => this.upd({ draft: draft + f }) }, f))));
    }
    recEnd(x) { if (!this.state.rec) return; this.setState({ rec: false }); if (x === 'text') { this.setState({ voice: false }); this.upd({ draft: this.c.g ? '元旦我五点前到家，带个蛋糕' : this.key === 'mom' ? '妈，我六点半到家，路上顺便买点水果' : '[语音转出来的文字]' }); } else if (x !== 'no') Chats.send(this, this.key, { sec: 6 }); }
    recorder() {
      const end = x => e => { e.stopPropagation(); this.recEnd(x); };
      return h('div.m-rec', { onpointerup: end() }, h('div.m-rec-t', {}, h('div', {}, h('span', { style: 'color:var(--brand-text)', html: '<svg width="150" height="30" viewBox="0 0 150 30" stroke="currentColor" stroke-width="3" stroke-linecap="round">' + [6, 12, 20, 10, 24, 16, 8, 22, 14, 26, 10, 18, 8, 14, 6].map((x, i) => `<path d="M${5 + i * 10} ${15 - x / 2}v${x}"/>`).join('') + '</svg>' }), h('span', {}, '6″')), h('p', { 'data-p': '' }, this.c.g ? '元旦我五点前到家，带个蛋糕' : this.key === 'mom' ? '妈，我六点半到家，路上顺便买点水果' : '[边说边显示文字]')),
        h('div.m-rec-b', {}, h('button.red', { type: 'button', onpointerup: end('no') }, '滑到这里取消'), h('button', { type: 'button', 'data-p': '', onpointerup: end('text') }, '滑到这里转文字')), h('div.m-rec-s', {}, '松开 发送'));
    }
    packetBox() {
      const c = this.c, m = c.l.find(x => x.id === this.state.pk); if (!m) return null;
      const p = this.sender(m), got = m.got;
      return h('div.m-pk', { role: 'dialog', 'aria-label': p.n + '的红包' }, h('div.m-pk-b', {}, h('div.m-pk-t', {}, h('img', { src: p.i, alt: '' }), h('div', {}, p.n + '的红包'), got ? h('div.m-pk-n', {}, h('b', {}, K.yuan(m.fen)), ' 元') : h('strong', {}, m.packet.split('，').map((t, i) => [i ? h('br') : null, t]))),
        got ? h('span.m-pk-s', {}, '已存入零钱') : h('button.m-pk-o', { type: 'button', 'aria-label': '拆开红包', onclick: () => { Chats.edit(c.k, m.id, { got: 1 }); Acct.got({ id: 'HB2026122810' + c.k + m.id, n: p.n + '的红包', i: p.i, fen: m.fen, memo: m.packet }); this.forceUpdate(); } }, '启'), got && h('a.m-pk-l', { href: 'PacketDetail.html' }, '看领取详情')),
        h('button.m-pk-x', { type: 'button', 'aria-label': '关闭红包', onclick: () => this.setState({ pk: 0 }) }, K.icon('close', 22)));
    }
    view() {
      const S = this.state, c = this.c, info = (c.g ? 'GroupInfo' : 'ChatInfo') + '.html?c=' + c.k, others = Chats.unread() - (c.mute ? 0 : c.u || 0);
      return [h('header.m-nav', {}, this.props.from === 's' ? h('a.m-nav-b', { href: 'Search.html?back=1', 'aria-label': '返回搜索结果' }, K.icon('back', 24)) : h('a.m-nav-b', { href: 'Main.html', 'aria-label': '返回消息列表' }, K.icon('back', 24), others > 0 ? String(others) : ''),
        h('h1', {}, c.g ? c.n + '（' + c.g + '）' : c.n.split(' ')[0], c.g && Page.mem.get('seeOn', true) && h('small', {}, c.on + ' 人在线')), c.self ? h('span', { style: 'width:44px' }) : ic(c.g ? 'phone-call' : 'video', c.g ? '群通话' : '视频通话', { onclick: () => this.call(!c.g) }), ic('more', '聊天设置', { href: info })),
        c.g && c.notice && h('button.m-notice', { type: 'button', onclick: () => this.open('notice', { k: c.k }) }, K.icon('megaphone', 18), h('span', {}, '群公告：' + c.notice), K.icon('chevron-right', 18)), this.heads(),
        h('div.m-list', { ref: el => { this.el = el; }, class: c.bg ? 'bg-' + c.bg : null, onscroll: () => this.seen() }, c.l.map(m => this.row(m)), !c.l.length && h('div.m-note', {}, '还没有聊过，打个招呼吧')),
        this.foot(), S.rec && this.recorder(), S.pk ? this.packetBox() : null];
    }
  }
  window.AppChat = AppChat;
})();
