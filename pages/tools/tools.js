Page({
  // 打开主变差动
  openMainTransformerDiff() {
    wx.navigateTo({
      url: '/pages/mainTransformerDiff/mainTransformerDiff'
    });
  },

  // 打开母线差动
  openBusDiff() {
    wx.navigateTo({
      url: '/pages/busDiff/busDiff'
    });
  },

  // 打开距离保护
  openDistanceProtection() {
    wx.navigateTo({
      url: '/pages/distanceProtection/distanceProtection'
    });
  },

  // 打开零序方向
  openZeroSequenceDirection() {
    wx.navigateTo({
      url: '/pages/zeroSequenceDirection/zeroSequenceDirection'
    });
  },

  // 打开定值校验
  openSettingCheck() {
    wx.navigateTo({
      url: '/pages/settingCheck/settingCheck'
    });
  },

  // 打开主变通流
  openMainTransformerCurrent() {
    wx.navigateTo({
      url: '/pages/mainTransformerCurrent/mainTransformerCurrent'
    });
  },

  // 打开测六角图
  openHexagonTest() {
    wx.navigateTo({
      url: '/pages/hexagonTest/hexagonTest'
    });
  },

  // 打开厂密码页面
  openFactoryPassword() {
    wx.navigateTo({
      url: '/pages/factoryPassword/factoryPassword'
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
  }
})