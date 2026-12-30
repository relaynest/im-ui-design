// 视频通话：?c= 指定跟谁通话。界面和状态见 ../shared/call.js
class Component extends CallPage { constructor(p) { super(p, true, 'family'); } }
Page.mount(Component);
