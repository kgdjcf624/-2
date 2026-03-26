Page({
  data: {
    protectionTypes: ['主变差动', '母线差动', '距离保护', '零序保护'],
    operationModes: ['正常运行', '最大运行方式', '最小运行方式'],
    form: {
      protectionTypeIndex: 0,
      settingValue: '',
      operationModeIndex: 0
    },
    showResult: false,
    result: {}
  },

  // 处理输入
  handleInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`form.${field}`]: value
    });
  },

  // 保护类型选择
  bindProtectionTypeChange(e) {
    this.setData({
      [`form.protectionTypeIndex`]: e.detail.value
    });
  },

  // 运行方式选择
  bindOperationModeChange(e) {
    this.setData({
      [`form.operationModeIndex`]: e.detail.value
    });
  },

  // 校验定值
  checkSetting() {
    const { form } = this.data;
    const protectionType = this.data.protectionTypes[form.protectionTypeIndex];
    const settingValue = form.settingValue;
    const operationMode = this.data.operationModes[form.operationModeIndex];
    
    // 模拟校验结果
    let checkResult = '规程依据：GB/T 14285-2006《继电保护和安全自动装置技术规程》\n校验结果：定值设置合理，符合规程要求。';
    
    // 生成结果
    const result = {
      protectionType,
      settingValue,
      operationMode,
      checkResult
    };
    
    this.setData({
      showResult: true,
      result
    });
  },

  // 返回
  navigateBack() {
    wx.navigateBack();
  }
})