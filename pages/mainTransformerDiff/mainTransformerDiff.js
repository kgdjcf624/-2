Page({
  data: {
    connectionGroups: ['Yd11', 'Yd1', 'Yy0', 'Dd0'],
    referenceSides: ['高压侧', '低压侧'],
    form: {
      connectionGroupIndex: 0,
      ctRatioHigh: '',
      ctRatioLow: '',
      ptRatio: '',
      referenceSideIndex: 0,
      highIa: '',
      highIaAngle: '',
      highIb: '',
      highIbAngle: '',
      highIc: '',
      highIcAngle: '',
      lowIa: '',
      lowIaAngle: '',
      lowIb: '',
      lowIbAngle: '',
      lowIc: '',
      lowIcAngle: ''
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

  // 接线组别选择
  bindConnectionGroupChange(e) {
    this.setData({
      [`form.connectionGroupIndex`]: e.detail.value
    });
  },

  // 基准侧选择
  bindReferenceSideChange(e) {
    this.setData({
      [`form.referenceSideIndex`]: e.detail.value
    });
  },

  // 计算主变差动
  calculateMainTransformerDiff() {
    const { form } = this.data;
    const connectionGroup = this.data.connectionGroups[form.connectionGroupIndex];
    const ctRatioHigh = parseFloat(form.ctRatioHigh) || 1;
    const ctRatioLow = parseFloat(form.ctRatioLow) || 1;
    const referenceSide = this.data.referenceSides[form.referenceSideIndex] === '高压侧' ? 'high' : 'low';
    
    // 高压侧电流
    const highIa = parseFloat(form.highIa) || 0;
    const highIaAngle = parseFloat(form.highIaAngle) || 0;
    const highIb = parseFloat(form.highIb) || 0;
    const highIbAngle = parseFloat(form.highIbAngle) || 0;
    const highIc = parseFloat(form.highIc) || 0;
    const highIcAngle = parseFloat(form.highIcAngle) || 0;
    
    // 低压侧电流
    const lowIa = parseFloat(form.lowIa) || 0;
    const lowIaAngle = parseFloat(form.lowIaAngle) || 0;
    const lowIb = parseFloat(form.lowIb) || 0;
    const lowIbAngle = parseFloat(form.lowIbAngle) || 0;
    const lowIc = parseFloat(form.lowIc) || 0;
    const lowIcAngle = parseFloat(form.lowIcAngle) || 0;
    
    // 归算到基准侧
    let highIaRef, highIbRef, highIcRef, highIaAngleRef, highIbAngleRef, highIcAngleRef;
    let lowIaRef, lowIbRef, lowIcRef, lowIaAngleRef, lowIbAngleRef, lowIcAngleRef;
    
    if (referenceSide === 'high') {
      // 高压侧作为基准，低压侧归算
      const ratio = ctRatioLow / ctRatioHigh;
      highIaRef = highIa;
      highIaAngleRef = highIaAngle;
      highIbRef = highIb;
      highIbAngleRef = highIbAngle;
      highIcRef = highIc;
      highIcAngleRef = highIcAngle;
      
      // 根据接线组别调整角度
      if (connectionGroup === 'Yd11') {
        lowIaRef = lowIa * ratio;
        lowIaAngleRef = lowIaAngle - 30;
        lowIbRef = lowIb * ratio;
        lowIbAngleRef = lowIbAngle - 30;
        lowIcRef = lowIc * ratio;
        lowIcAngleRef = lowIcAngle - 30;
      } else {
        lowIaRef = lowIa * ratio;
        lowIaAngleRef = lowIaAngle;
        lowIbRef = lowIb * ratio;
        lowIbAngleRef = lowIbAngle;
        lowIcRef = lowIc * ratio;
        lowIcAngleRef = lowIcAngle;
      }
    } else {
      // 低压侧作为基准，高压侧归算
      const ratio = ctRatioHigh / ctRatioLow;
      lowIaRef = lowIa;
      lowIaAngleRef = lowIaAngle;
      lowIbRef = lowIb;
      lowIbAngleRef = lowIbAngle;
      lowIcRef = lowIc;
      lowIcAngleRef = lowIcAngle;
      
      // 根据接线组别调整角度
      if (connectionGroup === 'Yd11') {
        highIaRef = highIa * ratio;
        highIaAngleRef = highIaAngle + 30;
        highIbRef = highIb * ratio;
        highIbAngleRef = highIbAngle + 30;
        highIcRef = highIc * ratio;
        highIcAngleRef = highIcAngle + 30;
      } else {
        highIaRef = highIa * ratio;
        highIaAngleRef = highIaAngle;
        highIbRef = highIb * ratio;
        highIbAngleRef = highIbAngle;
        highIcRef = highIc * ratio;
        highIcAngleRef = highIcAngle;
      }
    }
    
    // 计算差动电流和制动电流
    const diffIa = Math.abs(highIaRef - lowIaRef);
    const diffIb = Math.abs(highIbRef - lowIbRef);
    const diffIc = Math.abs(highIcRef - lowIcRef);
    
    const brakeIa = (highIaRef + lowIaRef) / 2;
    const brakeIb = (highIbRef + lowIbRef) / 2;
    const brakeIc = (highIcRef + lowIcRef) / 2;
    
    // 计算不平衡度
    const maxDiff = Math.max(diffIa, diffIb, diffIc);
    const maxBrake = Math.max(brakeIa, brakeIb, brakeIc);
    const unbalance = maxBrake > 0 ? (maxDiff / maxBrake) * 100 : 0;
    
    // 判断差流是否超门槛
    const threshold = 0.5; // 门槛电流
    const isOverThreshold = maxDiff > threshold;
    
    // 生成结果
    const result = {
      highSide: `Ia=${highIaRef.toFixed(2)}A, 角度=${highIaAngleRef.toFixed(2)}° | Ib=${highIbRef.toFixed(2)}A, 角度=${highIbAngleRef.toFixed(2)}° | Ic=${highIcRef.toFixed(2)}A, 角度=${highIcAngleRef.toFixed(2)}°`,
      lowSide: `Ia=${lowIaRef.toFixed(2)}A, 角度=${lowIaAngleRef.toFixed(2)}° | Ib=${lowIbRef.toFixed(2)}A, 角度=${lowIbAngleRef.toFixed(2)}° | Ic=${lowIcRef.toFixed(2)}A, 角度=${lowIcAngleRef.toFixed(2)}°`,
      diffCurrent: `Ia=${diffIa.toFixed(2)}A | Ib=${diffIb.toFixed(2)}A | Ic=${diffIc.toFixed(2)}A`,
      brakeCurrent: `Ia=${brakeIa.toFixed(2)}A | Ib=${brakeIb.toFixed(2)}A | Ic=${brakeIc.toFixed(2)}A`,
      unbalance: unbalance.toFixed(2),
      isOverThreshold
    };
    
    this.setData({
      showResult: true,
      result
    });
  },

  // 跳转到测六角图
  gotoHexagonTest() {
    wx.navigateTo({
      url: '/pages/hexagonTest/hexagonTest'
    });
  },

  // 返回
  navigateBack() {
    wx.navigateBack();
  }
})