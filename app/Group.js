// 群聊：外框在 ../shared/chat-app.js，消息在 ../shared/chat.js，示例数据在 ../shared/chats.js
class Component extends AppChat { constructor(p) { super(p, 'family'); } }
Page.mount(Component);
