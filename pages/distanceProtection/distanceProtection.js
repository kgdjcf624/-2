Page({
  data: {
    protectionTypes: ['距离保护', '接地距离保护'],
    settingTypes: ['95%定值', '105%定值'],
    form: {
      protectionModel: '',
      protectionTypeIndex: 0,
      settingImpedance: '',
      sensitiveAngle: '',
      settingTypeIndex: 0,
      testVoltage: ''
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

  // 处理选择器变化
  handlePickerChange(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`form.${field}`]: value
    });
  },

  // 计算距离保护
  calculateDistanceProtection() {
    const { form, protectionTypes, settingTypes } = this.data;
    const protectionModel = form.protectionModel;
    const protectionType = protectionTypes[form.protectionTypeIndex];
    const settingImpedance = parseFloat(form.settingImpedance) || 0;
    const sensitiveAngle = parseFloat(form.sensitiveAngle) || 0;
    const settingType = settingTypes[form.settingTypeIndex];
    const testVoltage = parseFloat(form.testVoltage) || 0;
    
    // 计算整定系数
    const settingFactor = settingType === '95%定值' ? 0.95 : 1.05;
    
    // 计算需要施加的电流
    const requiredCurrent = testVoltage / (settingImpedance * settingFactor);
    
    // 计算需要施加的角度（灵敏角度的相反数）
    const requiredAngle = -sensitiveAngle;
    
    // 生成结果
    const result = {
      protectionModel,
      protectionType,
      settingImpedance: settingImpedance.toFixed(2),
      sensitiveAngle: sensitiveAngle.toFixed(2),
      settingType,
      testVoltage: testVoltage.toFixed(2),
      requiredCurrent: requiredCurrent.toFixed(2),
      requiredAngle: requiredAngle.toFixed(2)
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