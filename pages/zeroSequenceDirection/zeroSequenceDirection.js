Page({
  data: {
    form: {
      zeroSequenceCurrent: '',
      zeroSequenceCurrentAngle: '',
      zeroSequenceVoltage: '',
      zeroSequenceVoltageAngle: ''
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

  // 计算零序方向
  calculateZeroSequenceDirection() {
    const { form } = this.data;
    const zeroSequenceCurrent = parseFloat(form.zeroSequenceCurrent) || 0;
    const zeroSequenceCurrentAngle = parseFloat(form.zeroSequenceCurrentAngle) || 0;
    const zeroSequenceVoltage = parseFloat(form.zeroSequenceVoltage) || 0;
    const zeroSequenceVoltageAngle = parseFloat(form.zeroSequenceVoltageAngle) || 0;
    
    // 计算功率方向
    const angleDifference = zeroSequenceCurrentAngle - zeroSequenceVoltageAngle;
    const isForward = angleDifference >= -180 && angleDifference <= 0;
    const powerDirection = isForward ? '正向' : '反向';
    
    // 生成结果
    const result = {
      zeroSequenceCurrent: zeroSequenceCurrent.toFixed(2),
      zeroSequenceCurrentAngle: zeroSequenceCurrentAngle.toFixed(2),
      zeroSequenceVoltage: zeroSequenceVoltage.toFixed(2),
      zeroSequenceVoltageAngle: zeroSequenceVoltageAngle.toFixed(2),
      powerDirection,
      isCorrectWiring: isForward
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