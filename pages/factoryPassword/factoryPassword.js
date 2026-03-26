Page({
  data: {
    passwords: [],
    showCreateModal: false,
    showEditModal: false,
    isEditMode: false,
    passwordForm: {
      factoryName: '',
      username: '',
      password: '',
      note: ''
    },
    editForm: {
      id: '',
      factoryName: '',
      username: '',
      password: '',
      note: ''
    }
  },

  onLoad() {
    this.loadPasswords();
  },

  // 加载密码列表
  loadPasswords() {
    const passwords = wx.getStorageSync('factoryPasswords') || [];
    this.setData({
      passwords
    });
  },

  // 打开创建密码模态框
  openCreatePasswordModal() {
    this.setData({
      showCreateModal: true,
      passwordForm: {
        factoryName: '',
        username: '',
        password: '',
        note: ''
      }
    });
  },

  // 关闭创建密码模态框
  closeCreateModal() {
    this.setData({
      showCreateModal: false
    });
  },

  // 切换编辑模式
  toggleEditMode() {
    this.setData({
      isEditMode: !this.data.isEditMode
    });
  },

  // 处理输入
  handleInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`passwordForm.${field}`]: value
    });
  },

  // 创建密码
  createPassword() {
    const { factoryName, username, password } = this.data.passwordForm;

    if (!factoryName || !username || !password) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    const newPassword = {
      id: Date.now().toString(),
      factoryName,
      username,
      password,
      note: this.data.passwordForm.note,
      createdAt: new Date().toISOString()
    };

    const passwords = [...this.data.passwords, newPassword];
    wx.setStorageSync('factoryPasswords', passwords);
    this.setData({
      passwords,
      showCreateModal: false
    });

    wx.showToast({
      title: '密码创建成功',
      icon: 'success'
    });
  },

  // 编辑密码
  editPassword(e) {
    const id = e.currentTarget.dataset.id;
    const password = this.data.passwords.find(p => p.id === id);
    if (!password) return;

    this.setData({
      showEditModal: true,
      editForm: {
        id: password.id,
        factoryName: password.factoryName,
        username: password.username,
        password: password.password,
        note: password.note
      }
    });
  },

  // 关闭编辑密码模态框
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

  // 更新密码
  updatePassword() {
    const { id, factoryName, username, password } = this.data.editForm;

    if (!factoryName || !username || !password) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      });
      return;
    }

    const passwords = this.data.passwords.map(p => {
      if (p.id === id) {
        return {
          ...p,
          factoryName,
          username,
          password,
          note: this.data.editForm.note
        };
      }
      return p;
    });

    wx.setStorageSync('factoryPasswords', passwords);
    this.setData({
      passwords,
      showEditModal: false,
      isEditMode: false
    });

    wx.showToast({
      title: '密码更新成功',
      icon: 'success'
    });
  },

  // 删除密码
  deletePassword(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '删除密码',
      content: '确定要删除这个厂家密码吗？',
      success: (res) => {
        if (res.confirm) {
          const passwords = this.data.passwords.filter(p => p.id !== id);
          wx.setStorageSync('factoryPasswords', passwords);
          this.setData({
            passwords,
            isEditMode: false
          });
          wx.showToast({
            title: '密码删除成功',
            icon: 'success'
          });
        }
      }
    });
  }
})