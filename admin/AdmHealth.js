// 第三方服务、客户端诊断报告、网页版性能。密钥只显示是否已填，不显示内容
const SV = [['对象存储', '图片、视频、文件', 'live'], ['短信', '注册和找回密码的验证码', 'bad'], ['音视频通话', '语音、视频和群通话', 'live'], ['推送', '锁屏后收到新消息', 'saved'], ['IP 归属地', '登录记录里显示城市', 'none']];
const ST = { none: ['没有配置', 'none'], bad: ['校验失败', 'bad'], saved: ['已保存，等待生效', 'wait'], live: ['已生效', 'ok'] };
const RP = [['SAMPLE-0312', '林晓雨', '安卓 1.0.0', '12-28 09:41', '备用线路不通', '待处理'], ['SAMPLE-0309', '老周', '安卓 0.9.8', '12-27 21:15', '消息长连接断开', '待处理'], ['SAMPLE-0301', '安然', '网页版', '12-26 14:02', '全部正常', '已处理']];
class Component extends Page {
  get centerDialog() { return true; }
  constructor(p) { super(p); this.state = { t: p.t ? +p.t : 0, S: Object.fromEntries(SV.map(s => [s[0], s[2]])), R: RP, d: '7 天' }; }
  test(n) { this.setState({ b: n }); setTimeout(() => { this.setState(s => ({ b: '', S: { ...s.S, [n]: s.S[n] === 'saved' ? 'live' : s.S[n] } })); this.say(this.state.S[n] === 'bad' ? '还是连不上，请检查密钥' : this.state.S[n] === 'none' ? '还没有配置' : '连接正常'); }, 700); }
  view() {
    const S = this.state, M = [['打开首页', 1.4, 2.5, '秒'], ['切换聊天', 0.18, 0.3, '秒'], ['发送一条消息', 0.26, 0.5, '秒'], ['页面卡顿次数', 3.2, 2, '次 / 千次']];
    return K.admin({ title: '第三方服务和诊断', body: [K.toolbar(K.chips([[0, '第三方服务'], [1, '诊断报告'], [2, '网页版性能']], S.t, t => this.setState({ t }))),
      S.t === 0 ? K.table([{ t: '服务', w: '16%' }, '用来做什么', '密钥', '状态', { t: '操作', w: '18%' }], SV.map(([n, u]) => { const st = S.S[n]; return [n, u, st === 'none' ? '没填' : '已填，不显示', { t: ST[st][0], c: ST[st][1] }, K.ops([{ t: S.b === n ? '检查中' : '检查', go: () => !S.b && this.test(n) }, { t: st === 'none' ? '去配置' : '更换密钥', go: () => { this.setState({ key: '', e: '' }); this.open('key', { n }); } }])]; }), { label: '第三方服务' })
      : S.t === 1 ? [K.table(['编号', '用户', '客户端', '时间', { t: '结果', w: '22%' }, '状态', { t: '操作', w: '14%' }], S.R.map(r => [r[0], r[1], r[2], r[3], r[4], { t: r[5], c: r[5] === '待处理' ? 'wait' : 'none' }, K.ops([{ t: '看报告', go: () => this.open('rp', { r }) }])]), { label: '诊断报告' }), K.note('用户主动上传才会有。只包含网络和版本信息，不包含聊天内容。')]
      : [K.toolbar(K.select('时间', S.d, ['今天', '7 天', '30 天'], d => this.setState({ d }))), K.table([{ t: '项目', w: '26%' }, { t: '现在', al: 'right' }, { t: '目标', al: 'right' }, '结果', { t: '主要出现在', w: '28%' }], M.map(([t, v, g, u], i) => [t, v + ' ' + u, '不超过 ' + g, { t: v <= g ? '达标' : '超过目标', c: v <= g ? 'ok' : 'bad' }, i === 3 ? '群聊，消息很多时' : '—']), { label: '网页版性能' }), K.note('示例数字。75% 的用户不超过「现在」这个数。')]] });
  }
  layers = {
    key({ n }) { const S = this.state; return K.sheet(this, { title: n, body: [K.field({ label: '密钥', type: 'password', value: S.key, on: key => this.setState({ key, e: '' }), ph: '示例页面，请不要填真实密钥', err: S.e }), K.note('保存后不再显示。')], foot: [K.btn('取消', () => this.close(), 'plain'), K.btn('保存', () => { if ((S.key || '').length < 8) return this.setState({ e: '密钥太短，校验没有通过' }); this.setState({ S: { ...S.S, [n]: 'saved' }, key: '' }); this.close(); this.say('已保存，点「检查」确认能用'); })] }); },
    rp({ r }) { return K.sheet(this, { title: '诊断报告 ' + r[0], w: 480, body: [K.kv([['用户', r[1]], ['客户端', r[2]], ['手机网络', '正常'], ['域名解析', '正常'], ['主线路', '正常，52 毫秒'], ['备用线路', r[4].includes('备用') ? '不通' : '正常', r[4].includes('备用')], ['消息长连接', r[4].includes('长连接') ? '断开过 4 次' : '正常', r[4].includes('长连接')]])], foot: [K.btn('关闭', () => this.close(), 'plain'), r[5] === '待处理' && K.btn('标为已处理', () => { this.setState({ R: this.state.R.map(x => x === r ? [...r.slice(0, 5), '已处理'] : x) }); this.close(); this.say('已处理'); })] }); }
  };
}
Page.mount(Component);
