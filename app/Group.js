// 群聊：示例数据和交互。结构和样式见同名 .html，通用写法见 ../shared/page.js
const MOM = '../assets/avatars/lotus.svg', ME = '../assets/avatars/koi.svg';
const CARDS = {
  tr: { t: '¥ 200.00', s: '对方已收款', f: '转账', h: 'BillDetail.html', bg: 'var(--transfer)', fg: 'var(--ink-on-brand)', d: 'M4 8.500h16l-4.500-4.500M20 15.500H4L8.500 20' },
  tr2: { t: '¥ 132.00', s: '等你收款', f: '转账', h: 'ReceiveTransfer.html', bg: 'var(--transfer)', fg: 'var(--ink-on-brand)', d: 'M4 8.500h16l-4.500-4.500M20 15.500H4L8.500 20' },
  file: { t: '元旦排班表.xlsx', s: '28 KB', f: '文件', h: 'FileView.html', bg: 'var(--surface-card)', fg: 'var(--ink)', d: 'M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6' },
  who: { t: '何师傅', s: '空调维修', f: '名片', h: 'FriendCard.html', bg: 'var(--surface-card)', fg: 'var(--ink)', d: 'M12 12a4.300 4.300 0 1 0 0-8.600 4.300 4.300 0 0 0 0 8.600zM4 20.500c.7-4.300 3.700-6.500 8-6.500s7.300 2.200 8 6.500' }
};
const PIC = '../assets/illustrations/bridge-willow.svg';
const ACTS = {};
class Component extends Page {
  constructor(p) {
    super(p);
    const s = p.start || 'none';
    this.state = {
      panel: s === 'more' ? 'more' : '', voice: s === 'voice', rec: s === 'voice', packetOpen: s === 'packet', opened: false,
      draft: '', quoting: '', open: 0, playing: 0,
      on: false, list: [
        { id: 1, note: '上午 10:05' },
        { id: 2, nm: '姑姑', av: '../assets/avatars/orchid.svg', jie: 1 },
        { id: 3, nm: '爸爸', av: '../assets/avatars/mountain.svg', packet: '人齐就是福' },
        { id: 4, nm: '爸爸', av: '../assets/avatars/mountain.svg', at: '@小宁 ', text: '元旦几点到家？' },
        { id: 5, me: 1, text: '五点前到，我带蛋糕' }
      ]
    };
  }
  componentDidMount() { this.bottom(); }
  componentDidUpdate(p, s) { if (s && (s.list !== this.state.list || s.panel !== this.state.panel || s.quoting !== this.state.quoting)) this.bottom(); }
  bottom() { if (this.el) this.el.scrollTop = this.el.scrollHeight; }
  add(m) { this.setState(s => ({ list: s.list.concat({ id: Date.now(), me: 1, ...m }), open: 0 })); }
  patch(id, c) { this.setState(s => ({ list: s.list.map(m => m.id === id ? { ...m, ...c } : m), open: 0 })); }
  renderVals() { return { ...this.ui(ACTS), ...this.vals() }; }
  vals() {
    const S = this.state, brand = 'var(--brand)';
    const set = o => () => this.setState(o);
    const send = () => { const t = S.draft.trim(); if (!t) return; this.add({ text: t, quote: S.quoting }); this.setState({ draft: '', quoting: '' }); };
    const act = (m, label) => ({ label, fw: label === '转发', nf: label !== '转发', go: () => {
      if (label === '引用') this.setState({ quoting: (m.me ? '我' : m.nm) + '：' + m.text, open: 0, voice: false });
      else if (label === '撤回') this.patch(m.id, { note: '你撤回了一条消息', gone: 1 });
      else { this.setState({ open: 0 }); if (label === '转发') return; this.say({ '复制': '已复制', '收藏': '已收藏，在「我」里能找到', '翻译': 'Translation: ' + m.text }[label]); }
    } });
    const base = [['爸爸', 2], ['姑姑', 3], ['小杰', 1]].concat(S.on ? [['小宁（我）', 1]] : []);
    return {
      brand,
      joiners: base.map(([name, c], i) => ({ n: i + 1, name, c: c + ' 人', color: i === 3 ? 'var(--brand-text)' : 'var(--ink)' })), total: '共 ' + base.reduce((a, b) => a + b[1], 0) + ' 人',
      join: () => this.setState({ on: !S.on }), joinText: S.on ? '已参加，点按取消' : '我要参加', joinBg: S.on ? 'var(--surface-pressed)' : brand, joinFg: S.on ? 'var(--ink-label)' : 'var(--ink-on-brand)',
      listRef: el => { this.el = el; },
      msgs: S.list.map(m => m.note ? { note: m.note } : {
        ...m, who: m.me ? '我' : m.nm, at: m.at || '', img: m.me ? ME : m.av,
        dir: m.me ? 'row-reverse' : 'row', align: m.me ? 'flex-end' : 'flex-start', flip: m.me ? 'scaleX(-1)' : 'none',
        bg: m.me ? 'var(--bubble-self)' : 'var(--bubble-other)', radius: m.me ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
        open: S.open === m.id, tap: () => this.setState({ open: S.open === m.id ? 0 : m.id }),
        acts: ['复制', '转发', '收藏', '引用', m.me ? '撤回' : '翻译'].map(l => act(m, l)),
        sec: m.sec ? m.sec + '″' : '', w: Math.min(210, 78 + (m.sec || 0) * 4) + 'px', wave: S.playing === m.id ? 'var(--danger)' : 'var(--brand-text)',
        dot: m.sec && !m.me && !m.read, canText: m.hidden && !m.words,
        play: () => { this.patch(m.id, { read: 1 }); this.setState({ playing: S.playing === m.id ? 0 : m.id }); },
        toText: () => this.patch(m.id, { words: m.hidden, read: 1 })
      }),
      voice: S.voice, typing: !S.voice, voiceLabel: S.voice ? '切换到键盘' : '切换到语音',
      voiceIcon: S.voice ? 'M3 6h18v12H3zM7 10h.01M10.400 10h.01M13.700 10h.01M17 10h.01M8 14.500h8' : 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.500 11c0 3.800 2.700 6.300 6.500 6.300s6.500-2.500 6.500-6.300M12 17.500V21',
      toggleVoice: () => this.setState({ voice: !S.voice, panel: '' }),
      recStart: set({ rec: true }),
      recEnd: () => { if (!S.rec) return; this.setState({ rec: false }); this.add({ sec: 6 }); },
      recCancel: e => { e.stopPropagation(); this.setState({ rec: false }); },
      recText: e => { e.stopPropagation(); this.setState({ rec: false, voice: false, draft: '元旦我五点前到家，带个蛋糕' }); },
      rec: S.rec,
      draft: S.draft, hasDraft: !!S.draft.trim(), noDraft: !S.draft.trim(),
      onDraft: e => this.setState({ draft: e.target.value }),
      onKey: e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) send(); },
      send, quoting: S.quoting, unquote: set({ quoting: '' }),
      more: S.panel === 'more', emoji: S.panel === 'emoji', safe: S.panel ? '0' : '20px',
      closePanel: set({ panel: '' }),
      toggleMore: () => this.setState({ panel: S.panel === 'more' ? '' : 'more', voice: false }),
      toggleEmoji: () => this.setState({ panel: S.panel === 'emoji' ? '' : 'emoji', voice: false }),
      faces: [...'😀😄😂🤣😊😍😘🥰😎🤔😴😭😅😳😡🥳👍👌👏🙏💪🤝🌹❤🎉🎂🍺🍵🧧🏮🥟🍊'].map(c => ({ c, go: () => this.setState({ draft: S.draft + c }) })),
      tools: [
        ['照片', 'M4 4h16v16H4zM4 16l4.500-4.500 4 4 2.500-2.500 5 5M15.500 8.500h.01'],
        ['拍摄', 'M3 8h4l1.500-3h7L17 8h4v11H3zM12 16.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600z'],
        ['视频通话', 'M3 6h12.500v12H3zM15.500 11l5.500-3.500v9L15.500 13z', 'Call.html'],
        ['位置', 'M12 21c4.500-4.700 7-8 7-11.300A7 7 0 0 0 5 9.700C5 13 7.500 16.300 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z', 'SendLocation.html'],
        ['红包', 'M5 3h14v18H5zM5 7c4 4.500 10 4.500 14 0M10.300 11.500h3.400v3.400h-3.400z', 'SendPacket.html', '#C23B2A'],
        ['转账', 'M4 8.500h16l-4.500-4.500M20 15.500H4L8.500 20', 'Transfer.html'],
        ['文件', 'M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6'],
        ['名片', 'M3 5h18v14H3zM9 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5.800 16c.5-1.500 1.600-2.200 3.200-2.200s2.700.7 3.200 2.200M15 10h3M15 14h3']
      ].map(([label, d, href, color]) => ({ label, d, href: href || '', go: href ? null : () => { this.setState({ panel: '' }); label === '文件' ? this.add({ card: CARDS.file }) : label === '名片' ? this.add({ card: CARDS.who }) : this.ask('pic', { title: label === '拍摄' ? '拍照还是录像' : '发照片', opts: label === '拍摄' ? ['拍照', '录像（最长 60 秒）'] : ['从相册选', '拍一张'], fn: () => this.add({ photo: PIC, alt: '河边的石桥' }) }); }, color: color || 'var(--brand-text)' })),
      openPacket: set({ packetOpen: true }), closePacket: set({ packetOpen: false }), packetOpen: S.packetOpen,
      sealed: !S.opened, opened: S.opened, unseal: set({ opened: true }),
      packetBg: S.opened ? 'var(--packet-opened)' : 'var(--danger)', packetState: S.opened ? '已领取 16.80 元' : '还剩 4 个，点开领取'
    };
  }
}

Page.mount(Component);
