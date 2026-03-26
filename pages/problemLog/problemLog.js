Page({
  data: {
    logs: [],
    filteredLogs: [],
    showEditModal: false,
    showFilterModal: false,
    showDetailModal: false,
    fromIndexPage: false, // 是否从主页面进入
    isAdmin: true, // 模拟管理员权限，实际项目中可以通过登录状态判断
    substations: [],
    statuses: ['待处理', '处理中', '已处理'],
    priorities: ['低', '中', '高'],
    handlerTypes: ['厂家', '设计', '施工', '其他'],
    filterStatuses: ['全部', '待处理', '处理中', '已处理'],
    filterHandlerTypes: ['全部', '厂家', '设计', '施工', '其他'],
    editForm: {
      id: '',
      substation: '',
      device: '',
      description: '',
      priorityIndex: 0,
      statusIndex: 0,
      handlerTypeIndex: 0,
      handler: ''
    },
    detailForm: {
      id: '',
      substation: '',
      device: '',
      category: '',
      description: '',
      priority: '',
      status: '',
      handlerType: '',
      handler: '',
      handledAt: '',
      recorder: '',
      createdAt: ''
    },
    filterForm: {
      statusIndex: 0,
      handlerTypeIndex: 0
    }
  },

  onLoad(options) {
    // 检查用户是否已登录
    const app = getApp();
    if (!app.checkLogin()) {
      app.forceLogin((success) => {
        if (success) {
          this.loadLogs();
          this.loadSubstations();
          
          // 检查是否从主页面进入
          if (options && options.fromIndex) {
            this.setData({ fromIndexPage: true });
          }
          
          // 如果有id参数，自动打开详情模态框
          if (options && options.id) {
            this.idToOpen = options.id;
          }
        } else {
          // 登录失败，返回主页面
          wx.navigateBack();
        }
      });
    } else {
      this.loadLogs();
      this.loadSubstations();
      
      // 检查是否从主页面进入
      if (options && options.fromIndex) {
        this.setData({ fromIndexPage: true });
      }
      
      // 如果有id参数，自动打开详情模态框
      if (options && options.id) {
        this.idToOpen = options.id;
      }
    }
  },

  // 加载日志列表后检查是否需要打开详情模态框
  onShow() {
    if (this.idToOpen) {
      // 延迟一下，确保数据已经加载完成
      setTimeout(() => {
        this.openDetailModal({ currentTarget: { dataset: { id: this.idToOpen } } });
        this.idToOpen = null;
      }, 500);
    }
  },

  // 加载日志列表
  loadLogs() {
    // 从云数据库获取数据
    const db = wx.cloud.database();
    db.collection('defectLogs').get({
      success: (res) => {
        const logs = res.data || [];
        // 为旧记录添加默认字段
        const updatedLogs = logs.map(log => ({
          ...log,
          handlerType: log.handlerType || '',
          handler: log.handler || '',
          handledAt: log.handledAt || '',
          category: log.category || '未知',
          priority: log.priority || 'low',
          priorityColor: log.priorityColor || '#1890ff',
          recorder: log.recorder || log.editor || '未知记录人'
        }));
        // 按创建时间倒序排序
        updatedLogs.sort((a, b) => {
          return new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0);
        });
        wx.setStorageSync('logs', updatedLogs);
        this.setData({
          logs: updatedLogs,
          filteredLogs: updatedLogs
        });
      },
      fail: (err) => {
        console.error('获取日志失败:', err);
        // 失败时使用本地数据
        const logs = wx.getStorageSync('logs') || [];
        // 为旧记录添加默认字段
        const updatedLogs = logs.map(log => ({
          ...log,
          handlerType: log.handlerType || '',
          handler: log.handler || '',
          handledAt: log.handledAt || '',
          category: log.category || '未知',
          priority: log.priority || 'low',
          priorityColor: log.priorityColor || '#1890ff',
          recorder: log.recorder || log.editor || '未知记录人'
        }));
        // 按创建时间倒序排序
        updatedLogs.sort((a, b) => {
          return new Date(b.createdAt || b.date || 0) - new Date(a.createdAt || a.date || 0);
        });
        this.setData({
          logs: updatedLogs,
          filteredLogs: updatedLogs
        });
      }
    });
  },

  // 加载变电站列表
  loadSubstations() {
    const projects = wx.getStorageSync('projects') || [];
    const substations = projects.map(project => project.name);
    this.setData({
      substations
    });
  },

  // 跳转到新建缺陷页面
  openCreateLogModal() {
    const app = getApp();
    if (!app.checkLogin()) {
      app.forceLogin((success) => {
        if (success) {
          wx.navigateTo({
            url: '/pages/createDefect/createDefect'
          });
        }
      });
    } else {
      wx.navigateTo({
        url: '/pages/createDefect/createDefect'
      });
    }
  },

  // 处理复选框点击
  handleCheck(e) {
    const app = getApp();
    if (!app.checkLogin()) {
      app.forceLogin((success) => {
        if (success) {
          this.doHandleCheck(e);
        }
      });
    } else {
      this.doHandleCheck(e);
    }
  },
  
  // 执行处理缺陷
  doHandleCheck(e) {
    const id = e.currentTarget.dataset.id;
    const log = this.data.logs.find(item => item.id === id);
    if (!log) return;
    
    // 弹出确认对话框
    wx.showModal({
      title: '确认处理',
      content: '确定要处理该缺陷吗？',
      success: (res) => {
        if (res.confirm) {
          // 用户确认处理
          // 获取用户信息
          const userInfo = wx.getStorageSync('userInfo') || {};
          let handler = userInfo.nickName || '当前用户';
          
          // 直接使用已有的用户信息
          this.processDefectWithUser(id, handler, log);
        }
      }
    });
  },

  // 使用用户信息处理缺陷
  processDefectWithUser(id, handler, log) {
    // 获取用户信息，优先使用工作昵称
    const userInfo = wx.getStorageSync('userInfo') || {};
    let finalHandler = handler;
    if (userInfo.workNickname) {
      finalHandler = userInfo.workNickname;
    } else if (userInfo.nickName) {
      finalHandler = userInfo.nickName;
    }
    
    // 获取当前时间，精确到分钟，无时区
    const now = new Date();
    const handledAt = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const updatedLog = {
      ...log,
      status: 'closed',
      priorityColor: '#52c41a',
      handlerType: '操作人',
      handler: finalHandler,
      handledAt
    };
    
    const logs = this.data.logs.map(item => {
      if (item.id === id) {
        return updatedLog;
      }
      return item;
    });
    
    // 同步到云数据库
    const db = wx.cloud.database();
    db.collection('defectLogs').doc(id).update({
      data: {
        status: 'closed',
        priorityColor: '#52c41a',
        handlerType: '操作人',
        handler: finalHandler,
        handledAt
      },
      success: (res) => {
        console.log('同步到云端成功:', res);
      },
      fail: (err) => {
        console.error('同步到云端失败:', err);
      }
    });
    
    wx.setStorageSync('logs', logs);
    this.setData({
      logs,
      filteredLogs: logs
    });
    
    wx.showToast({
      title: '处理成功',
      icon: 'success'
    });
  },

  // 打开编辑缺陷模态框
  openEditLogModal(e) {
    const id = e.currentTarget.dataset.id;
    const log = this.data.logs.find(item => item.id === id);
    if (!log) return;
    
    const priorityIndex = ['low', 'medium', 'high'].indexOf(log.priority) || 0;
    const statusIndex = ['pending', 'processing', 'closed'].indexOf(log.status) || 0;
    const handlerTypeIndex = this.data.handlerTypes.indexOf(log.handlerType) || 0;
    
    this.setData({
      showEditModal: true,
      editForm: {
        id: log.id,
        substation: log.substation,
        device: log.device,
        description: log.description,
        priorityIndex,
        statusIndex,
        handlerTypeIndex,
        handler: log.handler || ''
      }
    });
  },

  // 关闭编辑缺陷模态框
  closeEditModal() {
    this.setData({
      showEditModal: false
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

  // 编辑优先级选择
  bindEditPriorityChange(e) {
    this.setData({
      [`editForm.priorityIndex`]: e.detail.value
    });
  },

  // 编辑状态选择
  bindEditStatusChange(e) {
    this.setData({
      [`editForm.statusIndex`]: e.detail.value
    });
  },

  // 编辑处理人员类型选择
  bindEditHandlerTypeChange(e) {
    this.setData({
      [`editForm.handlerTypeIndex`]: e.detail.value
    });
  },

  // 更新缺陷
  updateLog() {
    const { editForm } = this.data;
    const device = editForm.device;
    const description = editForm.description;
    const status = ['pending', 'processing', 'closed'][editForm.statusIndex];
    const priority = ['low', 'medium', 'high'][editForm.priorityIndex];
    const priorityColor = ['#1890ff', '#fa8c16', '#ff4d4f'][editForm.priorityIndex];
    const handlerType = this.data.handlerTypes[editForm.handlerTypeIndex];
    const handler = editForm.handler;
    
    // 获取记录人名称，优先级：输入 > 微信群个人名称 > 微信昵称 > 当前用户
    let recorder = '当前用户';
    // 实际项目中可以通过wx.getUserInfo获取微信昵称
    // 这里模拟获取微信群个人名称和微信昵称
    const wechatName = wx.getStorageSync('wechatName') || '';
    const groupName = wx.getStorageSync('groupName') || '';
    if (groupName) {
      recorder = groupName;
    } else if (wechatName) {
      recorder = wechatName;
    }
    
    if (!device || !description) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }
    
    const logs = this.data.logs.map(item => {
      if (item.id === editForm.id) {
        return {
          ...item,
          device,
          description,
          status,
          priority,
          priorityColor,
          handlerType,
          handler,
          recorder
        };
      }
      return item;
    });
    
    const updatedLog = logs.find(item => item.id === editForm.id);
    
    // 同步到云数据库
    const db = wx.cloud.database();
    db.collection('defectLogs').doc(editForm.id).update({
      data: {
        device,
        description,
        status,
        priority,
        priorityColor,
        handlerType,
        handler,
        recorder
      },
      success: (res) => {
        console.log('同步到云端成功:', res);
        // 同步成功后更新本地存储
        wx.setStorageSync('logs', logs);
        this.setData({
          logs,
          filteredLogs: logs,
          showEditModal: false
        });
        
        wx.showToast({
          title: '缺陷更新成功',
          icon: 'success'
        });
      },
      fail: (err) => {
        console.error('同步到云端失败:', err);
        // 失败时仍保存到本地
        wx.setStorageSync('logs', logs);
        this.setData({
          logs,
          filteredLogs: logs,
          showEditModal: false
        });
        
        wx.showToast({
          title: '缺陷更新成功',
          icon: 'success'
        });
      }
    });
  },

  // 打开筛选模态框
  openFilterModal() {
    this.setData({
      showFilterModal: true,
      filterForm: {
        statusIndex: 0,
        handlerTypeIndex: 0
      }
    });
  },

  // 关闭筛选模态框
  closeFilterModal() {
    this.setData({
      showFilterModal: false
    });
  },

  // 筛选状态选择
  bindFilterStatusChange(e) {
    this.setData({
      [`filterForm.statusIndex`]: e.detail.value
    });
  },

  // 筛选处理人员类型选择
  bindFilterHandlerTypeChange(e) {
    this.setData({
      [`filterForm.handlerTypeIndex`]: e.detail.value
    });
  },

  // 重置筛选
  resetFilter() {
    this.setData({
      filterForm: {
        statusIndex: 0,
        handlerTypeIndex: 0
      },
      filteredLogs: this.data.logs
    });
  },

  // 应用筛选
  applyFilter() {
    const { filterForm, logs, statuses, handlerTypes, filterStatuses, filterHandlerTypes } = this.data;
    const statusFilter = filterForm.statusIndex === 0 ? null : filterStatuses[filterForm.statusIndex];
    const handlerTypeFilter = filterForm.handlerTypeIndex === 0 ? null : filterHandlerTypes[filterForm.handlerTypeIndex];
    
    let filtered = logs;
    
    if (statusFilter && statusFilter !== '全部') {
      const statusValue = ['pending', 'processing', 'closed'][statuses.indexOf(statusFilter)];
      filtered = filtered.filter(item => item.status === statusValue);
    }
    
    if (handlerTypeFilter && handlerTypeFilter !== '全部') {
      filtered = filtered.filter(item => item.handlerType === handlerTypeFilter);
    }
    
    this.setData({
      filteredLogs: filtered,
      showFilterModal: false
    });
  },

  // 打开详情模态框
  openDetailModal(e) {
    const id = e.currentTarget.dataset.id;
    const log = this.data.logs.find(item => item.id === id);
    if (!log) return;
    
    const priorityName = ['low', 'medium', 'high'].map((p, i) => this.data.priorities[i])[['low', 'medium', 'high'].indexOf(log.priority)] || '低';
    const statusName = this.getStatusName(log.status);
    
    this.setData({
      showDetailModal: true,
      detailForm: {
        id: log.id,
        substation: log.substation,
        device: log.device,
        category: log.category,
        description: log.description,
        priority: priorityName,
        status: statusName,
        handlerType: log.handlerType,
        handler: log.handler,
        handledAt: log.handledAt,
        recorder: log.recorder,
        createdAt: log.createdAt
      }
    });
  },

  // 关闭详情模态框
  closeDetailModal() {
    this.setData({
      showDetailModal: false
    });
  },

  // 导出Excel功能
  exportExcel() {
    if (!this.data.isAdmin) {
      wx.showToast({
        title: '权限不足，只有管理员可以导出',
        icon: 'none'
      });
      return;
    }
    
    // 弹出确认对话框
    wx.showModal({
      title: '确认导出',
      content: '确定要导出缺陷记录吗？',
      success: (res) => {
        if (res.confirm) {
          // 用户确认导出
          this.doExportExcel();
        }
      }
    });
  },
  
  // 执行导出Excel操作
  doExportExcel() {
    wx.showLoading({ title: '正在导出...' });
    
    // 从云数据库获取所有缺陷记录
    const db = wx.cloud.database();
    db.collection('defectLogs').get({
      success: (res) => {
        const logs = res.data || [];
        
        // 准备CSV内容
        let csvContent = '序号,问题描述,处理情况,记录时间,处理时间,处理人员\n';
        
        // 统计数据
        const totalCount = logs.length;
        const completedCount = logs.filter(log => log.status === 'completed' || log.status === 'closed').length;
        const pendingCount = totalCount - completedCount;
        
        // 生成CSV数据行
        logs.forEach((log, index) => {
          const serialNumber = index + 1;
          const description = log.description || '';
          const status = log.status === 'completed' || log.status === 'closed' ? '已处理' : '待处理';
          const createTime = log.createdAt ? new Date(log.createdAt).toLocaleString() : '';
          const handleTime = log.handledAt ? new Date(log.handledAt).toLocaleString() : '';
          const handler = log.handler || '';
          
          // 处理CSV中的特殊字符
          const formattedDescription = description.replace(/"/g, '""').replace(/\n/g, ' ');
          
          csvContent += `${serialNumber},"${formattedDescription}",${status},${createTime},${handleTime},${handler}\n`;
        });
        
        // 添加统计信息
        csvContent += `\n,问题总数,${totalCount},\n`;
        csvContent += `,已处理,${completedCount},\n`;
        csvContent += `,待处理,${pendingCount},\n`;
        
        // 使用wx.getFileSystemManager代替Blob和URL.createObjectURL
        const fs = wx.getFileSystemManager();
        const tempFilePath = wx.env.USER_DATA_PATH + '/defect_logs.csv';
        
        // 写入文件
        fs.writeFile({
          filePath: tempFilePath,
          data: csvContent,
          encoding: 'utf8',
          success: () => {
            // 打开文件
            wx.openDocument({
              filePath: tempFilePath,
              success: (res) => {
                console.log('打开文件成功:', res);
                wx.showToast({
                  title: '导出成功',
                  icon: 'success'
                });
              },
              fail: (err) => {
                console.error('打开文件失败:', err);
                wx.showToast({
                  title: '导出失败',
                  icon: 'none'
                });
              },
              complete: () => {
                wx.hideLoading();
              }
            });
          },
          fail: (err) => {
            console.error('写入文件失败:', err);
            wx.hideLoading();
            wx.showToast({
              title: '导出失败',
              icon: 'none'
            });
          }
        });
      },
      fail: (err) => {
        console.error('获取缺陷记录失败:', err);
        wx.hideLoading();
        wx.showToast({
          title: '导出失败',
          icon: 'none'
        });
      }
    });
  },

  // 获取状态名称
  getStatusName(status) {
    const statuses = {
      'pending': '待处理',
      'processing': '处理中',
      'closed': '已处理'
    };
    return statuses[status] || status;
  },

  // 长按删除缺陷
  handleLongPress(e) {
    const id = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该缺陷记录吗？此操作不可恢复。',
      success: (res) => {
        if (res.confirm) {
          // 从logs数组中移除该缺陷
          const logs = this.data.logs.filter(item => item.id !== id);
          
          // 同步到云数据库
          const db = wx.cloud.database();
          db.collection('defectLogs').doc(id).remove({
            success: (res) => {
              console.log('从云端删除成功:', res);
            },
            fail: (err) => {
              console.error('从云端删除失败:', err);
            }
          });
          
          // 更新本地存储
          wx.setStorageSync('logs', logs);
          
          // 更新页面数据
          this.setData({
            logs: logs,
            filteredLogs: logs
          });
          
          // 显示成功提示
          wx.showToast({
            title: '缺陷记录已删除',
            icon: 'success'
          });
        }
      }
    });
  },

  // 导航到主页面
  goToHome() {
    wx.navigateTo({
      url: '/pages/index/index'
    });
  },

  // 打开小工具页面
  openTools() {
    wx.navigateTo({
      url: '/pages/tools/tools'
    });
  },

  // 打开我的菜单页面
  openMyMenu() {
    wx.navigateTo({
      url: '/pages/myMenu/myMenu'
    });
  }
})