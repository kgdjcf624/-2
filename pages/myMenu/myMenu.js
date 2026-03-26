Page({
  data: {
    userInfo: {
      nickName: '',
      avatarUrl: '',
      workNickname: ''
    },
    showEditModal: false,
    editForm: {
      workNickname: ''
    }
  },

  onLoad() {
    const userInfo = wx.getStorageSync('userInfo') || { nickName: '微信用户', avatarUrl: '' };
    this.setData({ userInfo });
  },

  // 获取头像文本
  getAvatarText(nickName) {
    if (!nickName) return '未';
    return nickName.charAt(0).toUpperCase();
  },

  // 编辑用户信息
  editUserInfo() {
    if (!this.data.userInfo.nickName) {
      // 未登录，先登录
      this.loginWithWechat();
    } else {
      // 已登录，打开编辑模态框
      this.setData({
        editForm: {
          workNickname: this.data.userInfo.workNickname
        },
        showEditModal: true
      });
    }
  },

  // 微信登录
  loginWithWechat() {
    wx.getUserProfile({
      desc: '用于完善个人信息',
      success: (res) => {
        const userInfo = res.userInfo;
        this.setData({
          userInfo: {
            nickName: userInfo.nickName,
            avatarUrl: userInfo.avatarUrl,
            workNickname: this.data.userInfo.workNickname
          }
        });
        // 保存到本地存储
        wx.setStorageSync('userInfo', this.data.userInfo);
        // 保存到全局数据
        getApp().globalData.userInfo = this.data.userInfo;
        // 打开编辑模态框
        this.setData({
          editForm: {
            workNickname: this.data.userInfo.workNickname
          },
          showEditModal: true
        });
      },
      fail: (err) => {
        console.error('微信登录失败:', err);
        wx.showToast({
          title: '请授权微信头像和昵称后使用小程序',
          icon: 'none'
        });
      }
    });
  },

  // 处理编辑输入
  handleEditInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`editForm.${field}`]: value
    });
  },

  // 保存用户信息
  saveUserInfo() {
    const { editForm } = this.data;
    const updatedUserInfo = {
      ...this.data.userInfo,
      workNickname: editForm.workNickname
    };
    this.setData({ userInfo: updatedUserInfo });
    // 保存到本地存储
    wx.setStorageSync('userInfo', updatedUserInfo);
    this.setData({ showEditModal: false });
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
  },

  // 关闭编辑模态框
  closeEditModal() {
    this.setData({ showEditModal: false });
  },

  // 打开我的项目
  openMyProjects() {
    wx.navigateTo({
      url: '/pages/myProjects/myProjects'
    });
  },

  // 打开缺陷记录
  openProblemLog() {
    wx.navigateTo({
      url: '/pages/problemLog/problemLog'
    });
  },

  // 导航到主页面
  goToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 打开小工具页面
  openTools() {
    wx.switchTab({
      url: '/pages/tools/tools'
    });
  },

  // 打开我的菜单页面
  openMyMenu() {
    wx.switchTab({
      url: '/pages/myMenu/myMenu'
    });
  },

  // 显示版本信息
  showVersionInfo() {
    // 从app.json中读取版本号
    const version = wx.getAccountInfoSync().miniProgram.version || '1.0.0';
    const updateDate = '2026-03-25';
    
    wx.showModal({
      title: '版本信息',
      content: `当前版本: v${version}\n\n功能介绍:\n1. 缺陷记录与管理\n2. 个人信息管理\n3. 项目管理\n4. 各种小工具\n\n更新日期: ${updateDate}`,
      showCancel: false,
      confirmText: '确定'
    });
  },
  
  // 退出登录
  logout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除本地存储中的用户信息
          wx.removeStorageSync('userInfo');
          // 重置全局用户信息
          getApp().globalData.userInfo = null;
          // 重新加载页面，触发登录
          this.onLoad();
          // 显示退出成功提示
          wx.showToast({
            title: '退出登录成功',
            icon: 'success'
          });
        }
      }
    });
  }
})