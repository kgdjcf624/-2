Page({
  data: {
    searchQuery: '',
    showTools: false,
    recentDefects: [],
    filterStatus: 'pending',
    currentCount: 0,
    totalCount: 0,
    showDefectList: true,
    userInfo: {
      nickName: '',
      avatarUrl: ''
    },
    showDetailModal: false,
    showDropdown: false,
    searchType: 'record', // 默认搜索类型：record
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
    }
  },

  onLoad() {
    const userInfo = wx.getStorageSync('userInfo') || { nickName: '微信用户', avatarUrl: '' };
    this.setData({ userInfo });
    
    // 检查用户是否已登录
    const app = getApp();
    if (!app.checkLogin()) {
      app.forceLogin((success) => {
        if (success) {
          // 登录成功后加载数据
          this.loadUserInfo();
          this.loadRecentDefects();
        }
      });
    } else {
      // 已登录，直接加载数据
      this.loadUserInfo();
      this.loadRecentDefects();
    }
  },

  // 加载用户信息
  loadUserInfo() {
    const app = getApp();
    // 从本地存储获取最新信息
    const userInfo = wx.getStorageSync('userInfo') || {};
    // 更新全局数据
    app.globalData.userInfo = userInfo;
    // 更新页面数据
    this.setData({
      userInfo: {
        nickName: userInfo.nickName || '',
        avatarUrl: userInfo.avatarUrl || ''
      }
    });
  },

  // 获取头像文本
  getAvatarText(nickName) {
    if (!nickName) return '登';
    return nickName.charAt(0).toUpperCase();
  },

  onShow() {
    // 每次页面显示时重新加载用户信息和缺陷记录
    this.loadUserInfo();
    this.loadRecentDefects();
  },

  // 加载最近的缺陷记录
  loadRecentDefects() {
    // 直接使用云数据库API
    const db = wx.cloud.database();
    db.collection('defectLogs').orderBy('createdAt', 'desc').get({
      success: (res) => {
        let logs = res.data || [];
        
        // 为记录添加日期显示
        const logsWithDates = logs.map(log => {
          // 计算日期显示
          let date = '';
          if (log.status === 'completed' || log.status === 'closed') {
            if (log.handledAt) {
              const handledDate = new Date(log.handledAt);
              date = `${(handledDate.getMonth() + 1).toString().padStart(2, '0')}-${handledDate.getDate().toString().padStart(2, '0')}`;
            }
          } else {
            if (log.createdAt) {
              const createdDate = new Date(log.createdAt);
              date = `${(createdDate.getMonth() + 1).toString().padStart(2, '0')}-${createdDate.getDate().toString().padStart(2, '0')}`;
            }
          }
          
          return {
            ...log,
            createdAt: log.createdAt || new Date().toISOString(),
            handledAt: log.handledAt || (log.status === 'completed' || log.status === 'closed' ? new Date().toISOString() : ''),
            date: date
          };
        });
        
        // 计算事件个数
        this.calculateCounts(logsWithDates);
        
        // 按创建时间排序，从最近到最早
        const sortedLogs = logsWithDates.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        // 根据筛选状态过滤缺陷
        const filteredLogs = this.filterDefectsByStatus(sortedLogs);
        this.setData({
          recentDefects: filteredLogs
        });
      },
      fail: (err) => {
        console.error('获取缺陷记录失败:', err);
        // 失败时显示空数据
        this.setData({
          recentDefects: []
        });
        this.calculateCounts([]);
      }
    });
  },

  // 计算事件个数
  calculateCounts(logs) {
    const totalCount = logs.length;
    let currentCount = 0;
    const { filterStatus } = this.data;
    
    if (filterStatus === 'pending') {
      // 待处理：包括pending和processing状态
      currentCount = logs.filter(log => log.status === 'pending' || log.status === 'processing').length;
    } else if (filterStatus === 'completed') {
      // 已处理：包括completed和closed状态
      currentCount = logs.filter(log => log.status === 'completed' || log.status === 'closed').length;
    } else if (filterStatus === 'all') {
      // 显示所有事件
      currentCount = totalCount;
    }
    
    this.setData({
      currentCount,
      totalCount
    });
  },

  // 根据状态筛选缺陷
  filterDefectsByStatus(logs) {
    const { filterStatus } = this.data;
    if (filterStatus === 'pending') {
      // 待处理：包括pending和processing状态
      return logs.filter(log => log.status === 'pending' || log.status === 'processing');
    } else if (filterStatus === 'completed') {
      // 已处理：包括completed和closed状态
      return logs.filter(log => log.status === 'completed' || log.status === 'closed');
    } else if (filterStatus === 'all') {
      // 显示所有事件
      return logs;
    }
    return logs;
  },

  // 按状态筛选
  filterByStatus(e) {
    const status = e.currentTarget.dataset.status;
    this.setData({ filterStatus: status });
    this.loadRecentDefects();
  },

  // 点击最新缺陷显示所有事件
  toggleDefectList() {
    this.setData({ 
      showDefectList: true, // 确保显示缺陷列表
      filterStatus: 'all' // 设置为显示所有事件
    });
    this.loadRecentDefects();
  },

  // 获取状态名称
  getStatusName(status) {
    const statusMap = {
      'pending': '待处理',
      'processing': '处理中',
      'completed': '已完成'
    };
    return statusMap[status] || status;
  },

  // 打开缺陷详情模态框
  openDefectDetail(e) {
    const id = e.currentTarget.dataset.id;
    const log = this.data.recentDefects.find(item => item.id === id);
    if (!log) return;
    
    const priorityName = ['low', 'medium', 'high'].map((p, i) => ['低', '中', '高'][i])[['low', 'medium', 'high'].indexOf(log.priority)] || '低';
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

  // 关闭缺陷详情模态框
  closeDetailModal() {
    this.setData({
      showDetailModal: false
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 切换下拉菜单
  toggleDropdown() {
    this.setData({
      showDropdown: !this.data.showDropdown
    });
  },

  // 选择搜索类型
  selectSearchType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      searchType: type,
      showDropdown: false
    });
  },

  // 打开菜单
  openMenu() {
    wx.showToast({
      title: '菜单功能待实现',
      icon: 'none'
    });
  },

  // 刷新页面
  refreshPage() {
    this.loadRecentDefects();
    wx.showToast({
      title: '页面已刷新',
      icon: 'success'
    });
  },

  // 打开我的项目
  openMyProjects() {
    wx.navigateTo({
      url: '/pages/myProjects/myProjects'
    });
  },

  // 打开厂密码页面
  openFactoryPassword() {
    wx.navigateTo({
      url: '/pages/factoryPassword/factoryPassword'
    });
  },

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

  // 打开问题日志
  openProblemLog() {
    wx.navigateTo({
      url: '/pages/problemLog/problemLog'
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

  // 处理搜索输入
  handleSearchInput(e) {
    this.setData({
      searchQuery: e.detail.value
    });
  },

  // 执行搜索
  performSearch() {
    const query = this.data.searchQuery.trim();
    if (!query) {
      wx.showToast({
        title: '请输入搜索内容',
        icon: 'none'
      });
      return;
    }

    const searchType = this.data.searchType;

    switch (searchType) {
      case 'password':
        this.searchPasswords(query);
        break;
      case 'record':
        this.searchRecords(query);
        break;
      case 'ai':
        this.searchAI(query);
        break;
      default:
        this.searchRecords(query);
    }
  },

  // 搜索厂家密码
  searchPasswords(query) {
    wx.showLoading({ title: '搜索中...' });
    
    // 从云数据库获取厂家密码
    const db = wx.cloud.database();
    db.collection('factoryPasswords').get({
      success: (res) => {
        wx.hideLoading();
        const factoryPasswords = res.data || [];
        const matchingPasswords = factoryPasswords.filter(password => 
          password.factoryName.includes(query) || 
          password.username.includes(query) || 
          password.password.includes(query) ||
          (password.note && password.note.includes(query))
        );

        if (matchingPasswords.length > 0) {
          let resultMessage = '搜索结果：\n\n厂家密码：\n';
          matchingPasswords.forEach(pwd => {
            resultMessage += `${pwd.factoryName}: ${pwd.username}/${pwd.password}\n`;
          });
          
          wx.showModal({
            title: '搜索结果',
            content: resultMessage,
            showCancel: false
          });
        } else {
          wx.showToast({
            title: '没有找到匹配的厂家密码',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.error('获取厂家密码失败:', err);
        wx.hideLoading();
        // 失败时使用本地数据
        const factoryPasswords = wx.getStorageSync('factoryPasswords') || [];
        const matchingPasswords = factoryPasswords.filter(password => 
          password.factoryName.includes(query) || 
          password.username.includes(query) || 
          password.password.includes(query) ||
          (password.note && password.note.includes(query))
        );

        if (matchingPasswords.length > 0) {
          let resultMessage = '搜索结果：\n\n厂家密码：\n';
          matchingPasswords.forEach(pwd => {
            resultMessage += `${pwd.factoryName}: ${pwd.username}/${pwd.password}\n`;
          });
          
          wx.showModal({
            title: '搜索结果',
            content: resultMessage,
            showCancel: false
          });
        } else {
          wx.showToast({
            title: '没有找到匹配的厂家密码',
            icon: 'none'
          });
        }
      }
    });
  },

  // 搜索缺陷记录
  searchRecords(query) {
    wx.showLoading({ title: '搜索中...' });
    
    // 从云数据库获取缺陷记录
    const db = wx.cloud.database();
    db.collection('defectLogs').get({
      success: (res) => {
        wx.hideLoading();
        const logs = res.data || [];
        const matchingLogs = logs.filter(log => 
          log.device.includes(query) || 
          log.description.includes(query) || 
          (log.substation && log.substation.includes(query)) ||
          (log.category && log.category.includes(query))
        );

        if (matchingLogs.length > 0) {
          let resultMessage = '搜索结果：\n\n缺陷记录：\n';
          matchingLogs.forEach(log => {
            resultMessage += `${log.device}: ${log.description}\n`;
          });
          
          wx.showModal({
            title: '搜索结果',
            content: resultMessage,
            showCancel: false
          });
        } else {
          wx.showToast({
            title: '没有找到匹配的缺陷记录',
            icon: 'none'
          });
        }
      },
      fail: (err) => {
        console.error('获取缺陷记录失败:', err);
        wx.hideLoading();
        // 失败时使用本地数据
        const logs = wx.getStorageSync('logs') || [];
        const matchingLogs = logs.filter(log => 
          log.device.includes(query) || 
          log.description.includes(query) || 
          (log.substation && log.substation.includes(query)) ||
          (log.category && log.category.includes(query))
        );

        if (matchingLogs.length > 0) {
          let resultMessage = '搜索结果：\n\n缺陷记录：\n';
          matchingLogs.forEach(log => {
            resultMessage += `${log.device}: ${log.description}\n`;
          });
          
          wx.showModal({
            title: '搜索结果',
            content: resultMessage,
            showCancel: false
          });
        } else {
          wx.showToast({
            title: '没有找到匹配的缺陷记录',
            icon: 'none'
          });
        }
      }
    });
  },

  // AI搜索
  async searchAI(query) {
    wx.showLoading({ title: 'AI正在思考...' });
    
    try {
      // 使用微信云开发 + 腾讯混元大模型
      const model = wx.cloud.extend.AI.createModel('hunyuan-exp');
      const res = await model.generateText({
        model: 'hunyuan-turbos-latest',
        messages: [{ role: 'user', content: `搜索：${query}` }]
      });
      
      const result = res.choices[0].message.content;
      
      wx.hideLoading();
      wx.showModal({
        title: 'AI回答',
        content: `问题：${query}\n\n回答：${result}`,
        showCancel: false
      });
    } catch (e) {
      console.error('AI搜索失败:', e);
      wx.hideLoading();
      wx.showToast({
        title: '搜索失败，请重试',
        icon: 'none'
      });
    }
  },

  // 打开新建缺陷页面
  openCreateDefect() {
    const app = getApp();
    if (!app.checkLogin()) {
      app.forceLogin((success) => {
        if (success) {
          this.doOpenCreateDefect();
        }
      });
    } else {
      this.doOpenCreateDefect();
    }
  },
  
  // 执行打开新建缺陷页面
  doOpenCreateDefect() {
    console.log('openCreateDefect called');
    wx.redirectTo({
      url: '/pages/createDefect/createDefect',
      success: function(res) {
        console.log('redirectTo success:', res);
      },
      fail: function(err) {
        console.log('redirectTo fail:', err);
      }
    });
  },

  // 切换小工具显示/隐藏
  toggleTools() {
    this.setData({
      showTools: !this.data.showTools
    });
  },

  // 关闭小工具
  closeTools() {
    this.setData({
      showTools: false
    });
  },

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

  // 打开我的菜单二级菜单
  openMyMenu() {
    // 导航到我的菜单页面
    wx.switchTab({
      url: '/pages/myMenu/myMenu'
    });
  },

  // 打开小工具页面
  openTools() {
    wx.switchTab({
      url: '/pages/tools/tools'
    });
  },

  // 导航到主页面
  goToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 格式化时间
  formatTime(timeString) {
    if (!timeString) return '未知';
    
    const date = new Date(timeString);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  },

  // 格式化日期（只显示月份和日期）
  formatDate(dateString) {
    console.log('formatDate called with:', dateString);
    if (!dateString) {
      console.log('dateString is empty');
      return '';
    }
    
    try {
      const date = new Date(dateString);
      console.log('date object:', date);
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      const result = `${month}-${day}`;
      console.log('formatDate result:', result);
      return result;
    } catch (error) {
      console.error('formatDate error:', error);
      return '';
    }
  },

  // 处理缺陷
  processDefect(e) {
    const app = getApp();
    if (!app.checkLogin()) {
      app.forceLogin((success) => {
        if (success) {
          this.doProcessDefect(e);
        }
      });
    } else {
      this.doProcessDefect(e);
    }
  },
  
  // 执行处理缺陷
  doProcessDefect(e) {
    const id = e.currentTarget.dataset.id;
    
    // 弹出确认对话框
    wx.showModal({
      title: '确认处理',
      content: '确定要处理该缺陷吗？',
      success: (res) => {
        if (res.confirm) {
          // 用户确认处理
          // 获取用户信息
          const userInfo = wx.getStorageSync('userInfo') || {};
          let userName = userInfo.nickName || '当前用户';
          
          // 直接使用已有的用户信息
          this.processDefectWithUser(id, userName);
        }
      }
    });
  },

  // 使用用户信息处理缺陷
  processDefectWithUser(id, userName) {
    // 获取用户信息，优先使用工作昵称
    const userInfo = wx.getStorageSync('userInfo') || {};
    let handler = userName;
    if (userInfo.workNickname) {
      handler = userInfo.workNickname;
    } else if (userInfo.nickName) {
      handler = userInfo.nickName;
    }
    
    // 获取当前时间
    const handledAt = new Date().toISOString();
    
    // 计算处理日期
    const handledDate = new Date(handledAt);
    const date = `${(handledDate.getMonth() + 1).toString().padStart(2, '0')}-${handledDate.getDate().toString().padStart(2, '0')}`;
    
    // 直接使用云数据库API
    const db = wx.cloud.database();
    db.collection('defectLogs').where({ id: id }).update({
      data: {
        status: 'completed',
        handler: handler,
        handlerType: '操作人',
        handledAt: handledAt,
        date: date
      },
      success: (res) => {
        console.log('更新云数据库成功:', res);
        // 重新加载缺陷列表
        this.loadRecentDefects();
        
        // 显示成功提示
        wx.showToast({
          title: '处理成功',
          icon: 'success'
        });
      },
      fail: (err) => {
        console.error('更新云数据库失败:', err);
        // 显示失败提示
        wx.showToast({
          title: '处理失败，请重试',
          icon: 'none'
        });
      }
    });
  },

  // 导出Excel功能
  exportExcel() {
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
        
        // 将CSV内容转换为Blob
        const csvBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const csvUrl = URL.createObjectURL(csvBlob);
        
        // 下载文件
        wx.downloadFile({
          url: csvUrl,
          success: (res) => {
            if (res.statusCode === 200) {
              wx.saveFile({
                tempFilePath: res.tempFilePath,
                success: (saveRes) => {
                  wx.showToast({
                    title: '导出成功',
                    icon: 'success'
                  });
                  
                  // 打开文件
                  wx.openDocument({
                    filePath: saveRes.savedFilePath,
                    success: (openRes) => {
                      console.log('打开文件成功:', openRes);
                    },
                    fail: (err) => {
                      console.error('打开文件失败:', err);
                    }
                  });
                },
                fail: (err) => {
                  console.error('保存文件失败:', err);
                  wx.showToast({
                    title: '导出失败',
                    icon: 'none'
                  });
                }
              });
            } else {
              wx.showToast({
                title: '导出失败',
                icon: 'none'
              });
            }
          },
          fail: (err) => {
            console.error('下载文件失败:', err);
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
        console.error('获取缺陷记录失败:', err);
        wx.hideLoading();
        wx.showToast({
          title: '导出失败',
          icon: 'none'
        });
      }
    });
  }
})