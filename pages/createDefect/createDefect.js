Page({
  data: {
    substations: [],
    devices: [],
    voltageLevels: ['10kV', '35kV', '110kV', '220kV', '500kV'],
    priorities: ['低', '中', '高'],
    categories: ['厂家', '施工', '设计', '调试'],
    logForm: {
      substationIndex: 0,
      deviceIndex: 0,
      voltageLevelIndex: 0,
      device: '',
      description: '',
      priorityIndex: 0,
      categoryIndex: 0
    }
  },

  onLoad() {
    // 检查用户是否已登录
    const app = getApp();
    if (!app.checkLogin()) {
      app.forceLogin((success) => {
        if (success) {
          this.loadSubstations();
        } else {
          // 登录失败，返回主页面
          wx.navigateBack();
        }
      });
    } else {
      this.loadSubstations();
    }
  },

  // 加载变电站列表和间隔
  loadSubstations() {
    const projects = wx.getStorageSync('projects') || [];
    const substations = projects.map(project => project.name);
    
    // 收集所有项目的间隔
    let allDevices = [];
    projects.forEach(project => {
      if (project.intervals && project.intervals.length > 0) {
        project.intervals.forEach(interval => {
          allDevices.push(interval.name);
        });
      }
    });
    
    // 去重
    allDevices = [...new Set(allDevices)];
    
    this.setData({
      substations,
      devices: allDevices
    });
  },

  // 间隔选择
  bindDeviceChange(e) {
    const index = e.detail.value;
    const device = this.data.devices[index];
    this.setData({
      [`logForm.deviceIndex`]: index,
      [`logForm.device`]: device
    });
  },

  // 电压等级选择
  bindVoltageLevelChange(e) {
    this.setData({
      [`logForm.voltageLevelIndex`]: e.detail.value
    });
  },

  // 处理输入
  handleLogInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`logForm.${field}`]: value
    });
    
    // 自动填写间隔名称
    if (field === 'description') {
      this.autoFillDevice(value);
    }
  },

  // 自动填写间隔名称
  autoFillDevice(description) {
    const devices = this.data.devices;
    
    // 检查是否包含1号主变字样
    if (description.includes('1号主变')) {
      this.setData({
        [`logForm.device`]: '1号主变间隔'
      });
      return;
    }
    
    // 检查是否与现有间隔名称匹配
    for (const device of devices) {
      if (description.includes(device) || this.isSimilar(description, device)) {
        this.setData({
          [`logForm.device`]: device
        });
        return;
      }
    }
  },

  // 检查字符串是否相似
  isSimilar(str1, str2) {
    // 简单的相似性检查：如果str1包含str2的大部分字符
    let matchCount = 0;
    for (const char of str2) {
      if (str1.includes(char)) {
        matchCount++;
      }
    }
    return matchCount / str2.length > 0.7; // 70%以上的字符匹配
  },

  // 变电站选择
  bindSubstationChange(e) {
    this.setData({
      [`logForm.substationIndex`]: e.detail.value
    });
  },

  // 设置优先级
  setPriority(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      [`logForm.priorityIndex`]: index
    });
  },

  // 设置问题所属
  setCategory(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      [`logForm.categoryIndex`]: index
    });
  },

  // 创建缺陷
  createLog() {
    const app = getApp();
    if (!app.checkLogin()) {
      app.forceLogin((success) => {
        if (success) {
          this.doCreateLog();
        }
      });
    } else {
      this.doCreateLog();
    }
  },
  
  // 执行创建缺陷
  doCreateLog() {
    const { logForm } = this.data;
    const substation = this.data.substations[logForm.substationIndex];
    const device = logForm.device;
    const description = logForm.description;
    const status = 'pending'; // 新建缺陷默认为待处理状态
    const priority = ['low', 'medium', 'high'][logForm.priorityIndex];
    const priorityColor = ['#1890ff', '#fa8c16', '#ff4d4f'][logForm.priorityIndex];
    
    // 获取记录人名称，优先级：工作昵称 > 微信昵称 > 当前用户
    let recorder = '当前用户';
    let avatarUrl = '';
    // 从本地存储获取用户信息
    const userInfo = wx.getStorageSync('userInfo') || {};
    if (userInfo.workNickname) {
      recorder = userInfo.workNickname;
      avatarUrl = userInfo.avatarUrl || '';
    } else if (userInfo.nickName) {
      recorder = userInfo.nickName;
      avatarUrl = userInfo.avatarUrl || '';
    }
    
    if (!description) {
      wx.showToast({
        title: '请填写问题描述',
        icon: 'none'
      });
      return;
    }
    
    // 获取当前时间
    const now = new Date();
    const createdAt = now.toISOString();
    
    const category = this.data.categories[logForm.categoryIndex];
    
    const log = {
      id: Date.now().toString(),
      content: description, // 内容字段，符合sport_records集合要求
      substation,
      device,
      description,
      status,
      priority,
      priorityColor,
      category,
      recorder,
      avatarUrl,
      handlerType: '',
      handler: '',
      createdAt
    };
    
    // 直接使用云数据库API
    console.log('准备上传数据:', log);
    const db = wx.cloud.database();
    db.collection('defectLogs').add({
      data: log,
      success: (res) => {
        console.log('上传到云数据库成功:', res);
        
        wx.showToast({
          title: '缺陷创建成功',
          icon: 'success'
        });
        
        // 延迟返回，让用户看到成功提示
        setTimeout(() => {
          wx.navigateBack();
        }, 1000);
      },
      fail: (err) => {
        console.error('上传到云数据库失败:', err);
        
        // 显示详细的错误信息
        wx.showModal({
          title: '创建失败',
          content: `错误信息: ${JSON.stringify(err)}`,
          showCancel: false
        });
      }
    });
  },

  // 返回上一页
  goBack() {
    wx.navigateBack();
  },

  // 返回主页面
  goToHome() {
    wx.navigateTo({
      url: '/pages/index/index'
    });
  }
})