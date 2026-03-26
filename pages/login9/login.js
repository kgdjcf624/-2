Page({
  data: {
  },

  onLoad() {
    // 检查是否已登录
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo && userInfo.nickName && userInfo.avatarUrl) {
      // 已登录，跳转到首页
      wx.switchTab({
        url: '/pages/index/index'
      });
    }
  },

  // 执行微信授权登录
  handleLogin() {
    wx.showLoading({ title: '登录中...' });
    
    // 获取用户信息
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        const userInfo = res.userInfo;
        console.log('用户信息:', userInfo);
        
        // 保存用户信息到本地存储
        wx.setStorageSync('userInfo', userInfo);
        // 保存到全局数据
        getApp().globalData.userInfo = userInfo;
        
        wx.hideLoading();
        wx.showToast({ title: '登录成功', icon: 'success' });
        
        // 登录成功后跳转到主页
        setTimeout(() => {
          wx.switchTab({ url: '/pages/index/index' });
        }, 1000);
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '请授权微信头像和昵称后使用', icon: 'none' });
      }
    });
  }
});