Page({
  data: {
    messages: [],
    inputValue: ''
  },

  onLoad() {
    // 初始化欢迎消息
    this.setData({
      messages: [{
        type: 'bot',
        content: '您好！我是继保工具的AI助手，可以回答您关于继电保护的问题。请问有什么可以帮助您的？'
      }]
    });
  },

  // 处理输入
  handleInput(e) {
    this.setData({
      inputValue: e.detail.value
    });
  },

  // 发送消息
  sendMessage() {
    const message = this.data.inputValue.trim();
    if (!message) return;

    // 添加用户消息
    const messages = [...this.data.messages, {
      type: 'user',
      content: message
    }];
    this.setData({
      messages,
      inputValue: ''
    });

    // 模拟AI回复
    setTimeout(() => {
      let response = '';
      
      if (message.includes('主变差动差流大')) {
        response = '规程依据：GB/T 14285-2006《继电保护和安全自动装置技术规程》\n处理步骤：\n1. 检查CT接线是否正确\n2. 检查CT变比是否匹配\n3. 检查主变接线组别是否正确\n4. 计算差流是否在允许范围内\n实际案例：某220kV变电站主变差动保护动作，经检查发现CT极性接反，纠正后差流恢复正常。';
      } else if (message.includes('CT饱和')) {
        response = '规程依据：GB/T 14285-2006《继电保护和安全自动装置技术规程》\n现象：\n1. 电流波形出现畸变\n2. 保护装置可能误动作\n3. 差动保护差流增大\n处理方法：选择饱和倍数更高的CT，或采用抗饱和措施。';
      } else if (message.includes('母差保护')) {
        response = '规程依据：GB/T 14285-2006《继电保护和安全自动装置技术规程》\n相关条文：\n1. 6.2.1 母线保护应能快速、可靠地切除母线故障\n2. 6.2.2 母线保护应具有选择性，不应误动或拒动\n3. 6.2.3 母线保护应具有足够的灵敏度。';
      } else {
        response = '感谢您的提问。作为继保工具，我可以回答关于继电保护的相关问题，例如主变差动、母线差动、距离保护、零序方向等。请具体描述您的问题，我会为您提供专业的解答。';
      }

      // 添加AI回复
      this.setData({
        messages: [...this.data.messages, {
          type: 'bot',
          content: response
        }]
      });

      // 滚动到底部
      setTimeout(() => {
        const query = wx.createSelectorQuery();
        query.select('#chatContainer').boundingClientRect();
        query.select('#chatContainer').scrollOffset();
        query.exec((res) => {
          wx.createSelectorQuery().select('#chatContainer').scrollIntoView({
            scrollTop: res[1].scrollTop + res[0].height,
            animated: true
          });
        });
      }, 100);
    }, 1000);
  }
})