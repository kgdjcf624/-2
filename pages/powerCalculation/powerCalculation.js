Page({
  data: {
    form: {
      ua: '',
      uaAngle: '',
      ub: '',
      ubAngle: '',
      uc: '',
      ucAngle: '',
      ia: '',
      iaAngle: '',
      ib: '',
      ibAngle: '',
      ic: '',
      icAngle: ''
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

  // 计算正负功率
  calculatePower() {
    const { form } = this.data;
    
    // 电压
    const ua = parseFloat(form.ua) || 0;
    const uaAngle = parseFloat(form.uaAngle) || 0;
    const ub = parseFloat(form.ub) || 0;
    const ubAngle = parseFloat(form.ubAngle) || 0;
    const uc = parseFloat(form.uc) || 0;
    const ucAngle = parseFloat(form.ucAngle) || 0;
    
    // 电流
    const ia = parseFloat(form.ia) || 0;
    const iaAngle = parseFloat(form.iaAngle) || 0;
    const ib = parseFloat(form.ib) || 0;
    const ibAngle = parseFloat(form.ibAngle) || 0;
    const ic = parseFloat(form.ic) || 0;
    const icAngle = parseFloat(form.icAngle) || 0;
    
    // 计算有功功率和无功功率
    const pa = ua * ia * Math.cos((uaAngle - iaAngle) * Math.PI / 180);
    const pb = ub * ib * Math.cos((ubAngle - ibAngle) * Math.PI / 180);
    const pc = uc * ic * Math.cos((ucAngle - icAngle) * Math.PI / 180);
    
    const qa = ua * ia * Math.sin((uaAngle - iaAngle) * Math.PI / 180);
    const qb = ub * ib * Math.sin((ubAngle - ibAngle) * Math.PI / 180);
    const qc = uc * ic * Math.sin((ucAngle - icAngle) * Math.PI / 180);
    
    const totalP = pa + pb + pc;
    const totalQ = qa + qb + qc;
    
    // 生成结果
    const result = {
      pa: pa.toFixed(2),
      pb: pb.toFixed(2),
      pc: pc.toFixed(2),
      totalP: totalP.toFixed(2),
      qa: qa.toFixed(2),
      qb: qb.toFixed(2),
      qc: qc.toFixed(2),
      totalQ: totalQ.toFixed(2),
      isCorrectWiring: true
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