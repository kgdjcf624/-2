Page({
  data: {
    projectId: '',
    intervalForm: {
      name: '',
      voltageLevelIndex: 0
    },
    voltageLevels: ['10kV', '35kV', '110kV', '220kV', '500kV']
  },

  onLoad(options) {
    // 从编辑页面接收项目ID
    if (options.projectId) {
      this.setData({
        projectId: options.projectId
      });
    }
  },

  // 处理输入
  handleInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`intervalForm.${field}`]: value
    });
  },

  // 电压等级选择
  bindVoltageLevelChange(e) {
    this.setData({
      [`intervalForm.voltageLevelIndex`]: e.detail.value
    });
  },

  // 添加间隔
  addInterval() {
    const { projectId } = this.data;
    const { name, voltageLevelIndex } = this.data.intervalForm;
    const voltageLevel = this.data.voltageLevels[voltageLevelIndex];

    if (!name) {
      wx.showToast({
        title: '请输入间隔名称',
        icon: 'none'
      });
      return;
    }

    // 获取项目列表
    const projects = wx.getStorageSync('projects') || [];

    // 找到对应的项目并添加间隔
    const updatedProjects = projects.map(project => {
      if (project.id === projectId) {
        const interval = {
          id: Date.now().toString(),
          name,
          voltageLevel
        };
        return {
          ...project,
          intervals: [...(project.intervals || []), interval]
        };
      }
      return project;
    });

    // 保存到本地存储
    wx.setStorageSync('projects', updatedProjects);

    // 显示成功提示
    wx.showToast({
      title: '间隔添加成功',
      icon: 'success'
    });

    // 返回编辑页面
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  // 返回上一页
  goBack() {
    wx.navigateBack();
  }
})