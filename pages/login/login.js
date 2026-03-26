const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

Page({
  data: {
    avatarUrl: defaultAvatarUrl,
    nickname: '',
    showLoginForm: false,
    isLoggedIn: false
  },

  onLoad() { this.checkLoginStatus(); },
  onShow() { this.checkLoginStatus(); },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo && userInfo.avatar && userInfo.nickname) {
      this.setData({ avatarUrl: userInfo.avatar, nickname: userInfo.nickname, isLoggedIn: true, showLoginForm: false });
    } else {
      this.setData({ isLoggedIn: false });
    }
  },

  onShowLoginForm() { this.setData({ showLoginForm: true }); },

  handleLogout() {
    wx.showModal({
      title: '提示', content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('userInfo');
          this.setData({ avatarUrl: defaultAvatarUrl, nickname: '', isLoggedIn: false, showLoginForm: false });
          wx.showToast({ title: '已退出登录', icon: 'success' });
        }
      }
    });
  },

  onChooseAvatar(e) {
    this.setData({ avatarUrl: e.detail.avatarUrl });
    wx.vibrateShort({ type: 'medium' });
  },

  onNicknameChange(e) {
    this.setData({ nickname: e.detail.value });
  },

  // 核心修改：彻底剥离云开发，改为纯本地模拟加载
  handleLogin() {
    const { avatarUrl, nickname } = this.data;
    if (avatarUrl === defaultAvatarUrl) { wx.showToast({ title: '请点击水滴选择头像', icon: 'none' }); return; }
    if (!nickname || nickname.trim() === '') { wx.showToast({ title: '请输入或授权昵称', icon: 'none' }); return; }

    // 显示加载动画
    wx.showLoading({ title: '正在连接星球...', mask: true });

    // 模拟 1.5 秒的网络请求延迟
    setTimeout(() => {
      // 1. 关闭加载动画
      wx.hideLoading();
      
      // 2. 将数据直接存入本地缓存，模拟登录成功
      wx.setStorageSync('userInfo', { 
        avatar: avatarUrl, 
        nickname: nickname, 
        openid: 'local_test_openid_888' // 模拟一个用户ID
      });
      
      // 3. 更新页面状态为已登录
      this.setData({ isLoggedIn: true, showLoginForm: false });
      wx.showToast({ title: '欢迎回来！', icon: 'success' });
      
      // 4. 延迟 1 秒后，自动丝滑返回首页
      setTimeout(() => {
        wx.navigateBack();
      }, 1000);

    }, 1500); 
  }
})