// 首次启动：隐私弹窗、看协议后返回、不同意后的选择
class Component extends Auth {
  constructor(p) { super(p); this.state.step = 'ask'; }
  demo() { return [['首次启动', [['ask', '第一次弹窗'], ['no', '点了不同意'], ['out', '退出应用']], this.state.step, step => this.setState({ step })]]; }
  view() {
    const S = this.state, doc = t => h('a', { href: '#', onclick: e => { e.preventDefault(); this.open('doc', { t }); } }, '《' + t + '》'), yes = () => { location.href = 'LoginPwd.html'; };
    const pop = (title, text, a, b) => h('div.k-mask.center', {}, h('div.k-pop', { role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: 'width:326px' }, h('div.k-pop-b', { style: 'padding:24px 22px;gap:14px' }, h('h2', { style: 'margin:0;font:var(--text-dialog-title);text-align:center' }, title), text, a, b)));
    const p = (...t) => h('p', { style: 'margin:0;font:var(--text-body);color:var(--ink-label)' }, t);
    if (S.step === 'out') return h('div.k-body', { style: 'justify-content:center;background:var(--surface-bar)' }, K.state({ t: '应用已退出', s: '没有收集任何信息。想用的时候再打开，会重新询问。', btns: K.btn('重新打开', () => this.setState({ step: 'ask' }), 'tint') }));
    return [h('div.k-body', { style: 'align-items:center;padding-top:200px;background:var(--surface-bar)' }, K.logo(84)),
      S.step === 'ask' ? pop('用户协议和隐私政策', [p('使用前请先看 ', doc('用户协议'), ' 和 ', doc('隐私政策'), '。'), p('相机、麦克风、通讯录这些权限，只在你用到对应功能时才询问，不同意也能用其他功能。')], K.btn('同意并继续', yes), K.btn('不同意', () => this.setState({ step: 'no' }), 'text'))
        : pop('不同意就无法使用', [p('登录、收发消息都需要处理必要的账号信息。你可以再看看 ', doc('隐私政策'), '，或者先退出。')], K.btn('同意并继续', yes), h('div.k-btns', {}, K.btn('再看看', () => this.setState({ step: 'ask' }), 'plain'), K.btn('退出应用', () => this.setState({ step: 'out' }), 'plain')))];
  }
}
Page.mount(Component);
