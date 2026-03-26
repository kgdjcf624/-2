Page({
  data: {
    shortCircuitSides: ['低压侧', '高压侧'],
    form: {
      connectionGroup: '',
      transformerRating: '',
      highVoltage: '',
      lowVoltage: '',
      shortCircuitImpedance: '',
      ctRatioHigh: '',
      ctRatioLow: '',
      testVoltage: '',
      shortCircuitSideIndex: 0
    },
    showResult: false,
    result: {},
    imageUrl: ''
  },

  // 处理输入
  handleInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`form.${field}`]: value
    });
  },



  // 短路侧选择
  bindShortCircuitSideChange(e) {
    this.setData({
      [`form.shortCircuitSideIndex`]: e.detail.value
    });
  },

  // 选择图片
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['original', 'compressed'],
      sourceType: ['album'],
      success: (res) => {
        this.setData({
          imageUrl: res.tempFilePaths[0]
        });
        this.recognizeImage(res.tempFilePaths[0]);
      }
    });
  },

  // 拍照
  takePhoto() {
    wx.chooseImage({
      count: 1,
      sizeType: ['original', 'compressed'],
      sourceType: ['camera'],
      success: (res) => {
        this.setData({
          imageUrl: res.tempFilePaths[0]
        });
        this.recognizeImage(res.tempFilePaths[0]);
      }
    });
  },

  // 识别图片
  recognizeImage(imagePath) {
    wx.showLoading({
      title: '正在识别图片...',
      mask: true
    });
    
    // 模拟OCR识别过程
    setTimeout(() => {
      wx.hideLoading();
      
      // 模拟识别结果
      const ocrResult = {
        transformerRating: '1000',
        highVoltage: '10',
        lowVoltage: '400'
      };
      
      // 更新表单数据
      this.setData({
        'form.transformerRating': ocrResult.transformerRating,
        'form.highVoltage': ocrResult.highVoltage,
        'form.lowVoltage': ocrResult.lowVoltage
      });
      
      wx.showToast({
        title: '识别成功，已自动填充参数',
        icon: 'success'
      });
    }, 1500);
    
    // 实际项目中，可以调用云函数或第三方OCR API
    /*
    wx.cloud.callFunction({
      name: 'ocr',
      data: {
        imagePath: imagePath
      },
      success: (res) => {
        wx.hideLoading();
        // 处理识别结果
        const ocrResult = res.result;
        // 更新表单数据
      },
      fail: (err) => {
        wx.hideLoading();
        wx.showToast({
          title: '识别失败，请手动输入参数',
          icon: 'none'
        });
      }
    });
    */
  },

  // 计算主变通流
  calculateMainTransformerCurrent() {
    const { form } = this.data;
    const connectionGroup = form.connectionGroup;
    const transformerRating = parseFloat(form.transformerRating) || 0;
    const highVoltage = parseFloat(form.highVoltage) || 0;
    const lowVoltage = parseFloat(form.lowVoltage) || 0;
    const shortCircuitImpedance = parseFloat(form.shortCircuitImpedance) || 0;
    const ctRatioHigh = parseFloat(form.ctRatioHigh) || 1;
    const ctRatioLow = parseFloat(form.ctRatioLow) || 1;
    const testVoltage = parseFloat(form.testVoltage) || 0;
    const shortCircuitSide = this.data.shortCircuitSides[form.shortCircuitSideIndex];
    
    // 计算变压器变比
    const transformerRatio = highVoltage * 1000 / lowVoltage;
    
    // 计算高压侧额定电流
    const highRatedCurrent = transformerRating * 1000 / (Math.sqrt(3) * highVoltage * 1000);
    
    // 计算高压侧一次电流（施加380V时），考虑短路阻抗
    const voltageRatio = testVoltage / (highVoltage * 1000);
    const highPrimaryCurrent = highRatedCurrent * voltageRatio * Math.sqrt(3) / (shortCircuitImpedance / 100);
    
    // 计算高压侧二次电流
    const highSecondaryCurrent = highPrimaryCurrent / (ctRatioHigh / 5);
    
    // 计算低压侧一次电流
    const lowPrimaryCurrent = highPrimaryCurrent * transformerRatio;
    
    // 计算低压侧二次电流
    const lowSecondaryCurrent = lowPrimaryCurrent / (ctRatioLow / 5);
    
    // 生成结果
    const result = {
      connectionGroup: connectionGroup,
      highPrimaryCurrent: `${highPrimaryCurrent.toFixed(2)}A`,
      highSecondaryCurrent: `${highSecondaryCurrent.toFixed(2)}A`,
      lowPrimaryCurrent: `${lowPrimaryCurrent.toFixed(2)}A`,
      lowSecondaryCurrent: `${lowSecondaryCurrent.toFixed(2)}A`,
      transformerRatio: `${transformerRatio.toFixed(2)}`,
      shortCircuitImpedance: `${shortCircuitImpedance.toFixed(2)}%`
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