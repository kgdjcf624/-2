// app.js
App({
  onLaunch() {
    // 初始化云开发
    wx.cloud.init({
      env: 'cloudbase-3g56xawiced94d81', // 使用用户提供的云开发环境ID
      traceUser: true
    });
    
    // 初始化云开发
    wx.cloud.init({
      env: 'cloudbase-3g56xawiced94d81', // 使用用户提供的云开发环境ID
      traceUser: true
    });
    
    // 初始化本地存储
    if (!userInfo || !userInfo.nickName || userInfo.nickName === '微信用户') {
    // 检查是否已登录
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo && userInfo.nickName && userInfo.avatarUrl) {
      // 已登录，初始化用户信息
    } else {
      // 已登录，初始化用户信息
      this.globalData.userInfo = userInfo;
      this.globalData.userInfo = userInfo;
    } else {
      // 未登录或登录信息不完整，跳转到登录页面
      wx.redirectTo({
        url: '/pages/login/login'
      });
    }
  },
  
  globalData: {
    userInfo: null,
    version: '1.0.2'
  },
  
  // 检查用户是否已登录
  checkLogin() {
    const userInfo = wx.getStorageSync('userInfo');
    return userInfo && userInfo.nickName && userInfo.avatarUrl;
  },
  
  // 强制用户登录
  forceLogin(callback) {
    wx.showModal({
      title: '需要登录',
      content: '请使用微信登录以使用小程序功能',
      showCancel: false,
      success: () => {
        // 跳转到登录页面
        wx.redirectTo({
          url: '/pages/login/login'
        });
      }
    });
  }
})