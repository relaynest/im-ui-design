// 设置：外观和字号马上生效，存在这台手机上
const TH = [['system', '跟随系统'], ['dark', '打开'], ['light', '关闭']];
class Component extends Page {
  constructor(p) { super(p); this.state = {}; }
  view() {
    const th = Page.store.get('theme', 'light'), fs = Page.store.get('fs', 1), lang = Page.store.get('lang', '简体中文');
    return K.app({ title: '设置', back: 'Me.html', body: [K.cells([{ t: '账号与安全', go: 'Security.html' }, { t: '隐私', go: 'Privacy.html' }, { t: '支付安全', go: 'PaySettings.html' }]),
      K.cells([{ t: '消息通知', go: 'Notify.html' }, { t: '线路与网络', v: Page.mem.get('line', 'auto') === 'auto' ? '自动选择' : '手动选择', go: 'NetLines.html' }]),
      K.cells([{ t: '字体大小', v: { 0.9: '小', 1: '标准', 1.15: '大', 1.3: '特大' }[fs], go: 'FontSize.html' }, { t: '聊天背景', v: BG.find(b => b[0] === Page.store.get('bg', ''))[1], go: 'ChatBg.html' }, { t: '深色模式', v: TH.find(x => x[0] === th)[1], go: () => this.ask('th', { title: '深色模式', val: TH.find(x => x[0] === th)[1], opts: TH.map(x => x[1]), toast: '已保存', fn: v => { Page.store.set('theme', TH.find(x => x[1] === v)[0]); Page.look(); this.forceUpdate(); } }) },
        { t: '大字版', v: '关', go: 'Elder.html' }, { t: '语言', v: lang, go: () => this.ask('la', { title: '语言', val: lang, opts: ['简体中文', '繁體中文', 'English', 'Bahasa Melayu'], toast: '已保存', fn: v => { Page.store.set('lang', v); this.forceUpdate(); } }) }]),
      K.cells([{ t: '存储空间', v: '1.2 GB', go: 'Storage.html' }, { t: '帮助与反馈', go: 'Help.html' }, { t: '关于', v: '版本 1.0.0', go: 'About.html' }]),
      K.btn('切换账号', 'LoginPwd.html', 'white'), K.btn('退出登录', () => this.ask('out', { title: '退出登录？', text: '聊天记录还在这台手机上', ok: '退出', danger: true, fn: () => { location.href = 'Login.html'; } }), 'white', { class: 'red' })] });
  }
}
Page.mount(Component);
