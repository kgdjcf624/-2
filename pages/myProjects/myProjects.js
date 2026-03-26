Page({
  data: {
    projects: [],
    showCreateModal: false,
    showEditModal: false,
    showIntervalModal: false,
    voltageLevels: ['10kV', '35kV', '110kV', '220kV', '500kV'],
    projectForm: {
      name: '',
      voltageLevelIndex: 0,
      mainTransformerType: ''
    },
    editForm: {
      id: '',
      name: '',
      voltageLevelIndex: 0,
      mainTransformerType: ''
    },
    intervalForm: {
      projectId: '',
      name: '',
      voltageLevelIndex: 0
    }
  },

  onLoad() {
    this.loadProjects();
  },

  // 加载项目列表
  loadProjects() {
    // 从云数据库获取项目数据
    const db = wx.cloud.database();
    db.collection('projects').get({
      success: (res) => {
        const projects = res.data || [];
        // 保存到本地存储
        wx.setStorageSync('projects', projects);
        this.setData({
          projects
        });
      },
      fail: (err) => {
        console.error('获取项目列表失败:', err);
        // 失败时使用本地数据
        const projects = wx.getStorageSync('projects') || [];
        this.setData({
          projects
        });
      }
    });
  },

  // 打开创建项目模态框
  openCreateProjectModal() {
    console.log('打开创建项目模态框');
    this.setData({
      showCreateModal: true,
      projectForm: {
        name: '',
        voltageLevelIndex: 0,
        mainTransformerType: '',
        busType: ''
      }
    });
    console.log('模态框状态:', this.data.showCreateModal);
  },

  // 关闭创建项目模态框
  closeCreateModal() {
    this.setData({
      showCreateModal: false
    });
  },

  // 处理输入
  handleInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`projectForm.${field}`]: value
    });
  },

  // 电压等级选择（项目）
  bindVoltageLevelChange(e) {
    // 检查当前打开的是哪个模态框，更新对应的表单
    if (this.data.showCreateModal) {
      this.setData({
        [`projectForm.voltageLevelIndex`]: e.detail.value
      });
    } else if (this.data.showEditModal) {
      this.setData({
        [`editForm.voltageLevelIndex`]: e.detail.value
      });
    }
  },

  // 电压等级选择（间隔）
  bindIntervalVoltageLevelChange(e) {
    this.setData({
      [`intervalForm.voltageLevelIndex`]: e.detail.value
    });
  },

  // 创建项目
  createProject() {
    const { name, voltageLevelIndex, mainTransformerType } = this.data.projectForm;
    const voltageLevel = this.data.voltageLevels[voltageLevelIndex];

    if (!name) {
      wx.showToast({
        title: '请输入项目名称',
        icon: 'none'
      });
      return;
    }

    const project = {
      id: Date.now().toString(),
      name,
      voltageLevel,
      mainTransformerType,
      intervals: [], // 间隔数组
      createdAt: new Date().toISOString()
    };

    const projects = [...this.data.projects, project];
    
    // 保存到本地存储
    wx.setStorageSync('projects', projects);
    
    // 同步到云数据库
    const db = wx.cloud.database();
    db.collection('projects').add({
      data: project,
      success: (res) => {
        console.log('项目添加到云数据库成功:', res);
        this.setData({
          projects,
          showCreateModal: false
        });

        wx.showToast({
          title: '项目创建成功',
          icon: 'success'
        });
      },
      fail: (err) => {
        console.error('项目添加到云数据库失败:', err);
        // 失败时仍保存到本地
        this.setData({
          projects,
          showCreateModal: false
        });

        wx.showToast({
          title: '项目创建成功',
          icon: 'success'
        });
      }
    });
  },

  // 打开添加间隔模态框
  openAddIntervalModal(e) {
    const projectId = e.currentTarget.dataset.id;
    this.setData({
      showIntervalModal: true,
      intervalForm: {
        projectId: projectId,
        name: '',
        voltageLevelIndex: 0
      }
    });
  },

  // 关闭添加间隔模态框
  closeIntervalModal() {
    this.setData({
      showIntervalModal: false
    });
  },

  // 处理间隔输入
  handleIntervalInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`intervalForm.${field}`]: value
    });
  },

  // 添加间隔
  addInterval() {
    const { projectId, name, voltageLevelIndex } = this.data.intervalForm;
    const voltageLevel = this.data.voltageLevels[voltageLevelIndex];

    if (!name) {
      wx.showToast({
        title: '请输入间隔名称',
        icon: 'none'
      });
      return;
    }

    const interval = {
      id: Date.now().toString(),
      name,
      voltageLevel
    };

    // 更新projects数组
    const projects = this.data.projects.map(project => {
      if (project.id === projectId) {
        return {
          ...project,
          intervals: [...project.intervals, interval]
        };
      }
      return project;
    });

    // 更新editForm中的intervals数组（如果当前正在编辑该项目）
    let editForm = { ...this.data.editForm };
    if (editForm.id === projectId) {
      editForm.intervals = [...(editForm.intervals || []), interval];
    }

    // 保存到本地存储
    wx.setStorageSync('projects', projects);
    
    // 同步到云数据库
    const db = wx.cloud.database();
    const updatedProject = projects.find(p => p.id === projectId);
    db.collection('projects').doc(projectId).update({
      data: {
        intervals: updatedProject.intervals
      },
      success: (res) => {
        console.log('间隔添加到云数据库成功:', res);
        this.setData({
          projects,
          editForm,
          showIntervalModal: false
        });

        wx.showToast({
          title: '间隔添加成功',
          icon: 'success'
        });
      },
      fail: (err) => {
        console.error('间隔添加到云数据库失败:', err);
        // 失败时仍保存到本地
        this.setData({
          projects,
          editForm,
          showIntervalModal: false
        });

        wx.showToast({
          title: '间隔添加成功',
          icon: 'success'
        });
      }
    });
  },

  // 查看项目详情
  viewProjectDetails(e) {
    const projectId = e.currentTarget.dataset.id;
    const project = this.data.projects.find(p => p.id === projectId);
    if (project) {
      // 构建间隔信息文本
      let intervalsText = '\n\n间隔列表：';
      if (project.intervals && project.intervals.length > 0) {
        project.intervals.forEach((interval, index) => {
          intervalsText += `\n${index + 1}. ${interval.name} (${interval.voltageLevel})`;
        });
      } else {
        intervalsText += '\n暂无间隔';
      }
      
      wx.showModal({
        title: '项目详情',
        content: `项目名称：${project.name}\n电压等级：${project.voltageLevel}\n主变型号：${project.mainTransformerType}\n创建时间：${new Date(project.createdAt).toLocaleString()}${intervalsText}`,
        showCancel: false,
        confirmText: '确定'
      });
    }
  },

  // 编辑项目
  editProject(e) {
    const projectId = e.currentTarget.dataset.id;
    // 重新加载项目数据，确保获取最新的间隔信息
    this.loadProjects();
    
    const project = this.data.projects.find(p => p.id === projectId);
    if (project) {
      const voltageLevelIndex = this.data.voltageLevels.indexOf(project.voltageLevel);
      this.setData({
        showEditModal: true,
        editForm: {
          id: project.id,
          name: project.name,
          voltageLevelIndex: voltageLevelIndex >= 0 ? voltageLevelIndex : 0,
          mainTransformerType: project.mainTransformerType || '',
          intervals: project.intervals || []
        }
      });
    }
  },

  // 关闭编辑项目模态框
  closeEditModal() {
    this.setData({
      showEditModal: false
    });
  },

  // 从编辑页面跳转到添加间隔页面
  openAddIntervalFromEdit() {
    const projectId = this.data.editForm.id;
    wx.navigateTo({
      url: '/pages/addInterval/addInterval?projectId=' + projectId
    });
  },

  // 删除间隔
  deleteInterval(e) {
    const index = e.currentTarget.dataset.index;
    const editForm = { ...this.data.editForm };
    editForm.intervals = editForm.intervals || [];
    editForm.intervals.splice(index, 1);
    this.setData({
      editForm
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

  // 更新项目
  updateProject() {
    const { id, name, voltageLevelIndex, mainTransformerType, intervals } = this.data.editForm;
    const voltageLevel = this.data.voltageLevels[voltageLevelIndex];

    if (!name) {
      wx.showToast({
        title: '请输入项目名称',
        icon: 'none'
      });
      return;
    }

    const projects = this.data.projects.map(project => {
      if (project.id === id) {
        return {
          ...project,
          name,
          voltageLevel,
          mainTransformerType,
          intervals: intervals || []
        };
      }
      return project;
    });

    // 保存到本地存储
    wx.setStorageSync('projects', projects);
    
    // 同步到云数据库
    const db = wx.cloud.database();
    const updatedProject = projects.find(p => p.id === id);
    db.collection('projects').doc(id).update({
      data: {
        name,
        voltageLevel,
        mainTransformerType,
        intervals: intervals || []
      },
      success: (res) => {
        console.log('项目更新到云数据库成功:', res);
        this.setData({
          projects,
          showEditModal: false
        });

        wx.showToast({
          title: '项目更新成功',
          icon: 'success'
        });
      },
      fail: (err) => {
        console.error('项目更新到云数据库失败:', err);
        // 失败时仍保存到本地
        this.setData({
          projects,
          showEditModal: false
        });

        wx.showToast({
          title: '项目更新成功',
          icon: 'success'
        });
      }
    });
  },

  // 删除项目
  deleteProject(e) {
    const projectId = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除项目',
      content: '确定要删除这个项目吗？',
      success: (res) => {
        if (res.confirm) {
          const projects = this.data.projects.filter(p => p.id !== projectId);
          
          // 保存到本地存储
          wx.setStorageSync('projects', projects);
          
          // 同步到云数据库
          const db = wx.cloud.database();
          db.collection('projects').doc(projectId).remove({
            success: (res) => {
              console.log('项目从云数据库删除成功:', res);
              this.setData({
                projects
              });
              wx.showToast({
                title: '项目删除成功',
                icon: 'success'
              });
            },
            fail: (err) => {
              console.error('项目从云数据库删除失败:', err);
              // 失败时仍保存到本地
              this.setData({
                projects
              });
              wx.showToast({
                title: '项目删除成功',
                icon: 'success'
              });
            }
          });
        }
      }
    });
  }
})