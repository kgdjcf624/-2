Page({
  data: {
    branchCounts: ['2', '3', '4', '5'],
    form: {
      branchCountIndex: 0,
      branches: [
        {
          ctRatio: '',
          ia: '',
          iaAngle: '',
          ib: '',
          ibAngle: '',
          ic: '',
          icAngle: ''
        },
        {
          ctRatio: '',
          ia: '',
          iaAngle: '',
          ib: '',
          ibAngle: '',
          ic: '',
          icAngle: ''
        }
      ]
    },
    showResult: false,
    result: {}
  },

  // 支路数量选择
  bindBranchCountChange(e) {
    const branchCountIndex = e.detail.value;
    const branchCount = parseInt(this.data.branchCounts[branchCountIndex]);
    const branches = [];
    
    for (let i = 0; i < branchCount; i++) {
      branches.push({
        ctRatio: '',
        ia: '',
        iaAngle: '',
        ib: '',
        ibAngle: '',
        ic: '',
        icAngle: ''
      });
    }
    
    this.setData({
      [`form.branchCountIndex`]: branchCountIndex,
      [`form.branches`]: branches
    });
  },

  // 处理支路输入
  handleBranchInput(e) {
    const index = e.currentTarget.dataset.index;
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    
    const branches = [...this.data.form.branches];
    branches[index][field] = value;
    
    this.setData({
      [`form.branches`]: branches
    });
  },

  // 计算母线差动
  calculateBusDiff() {
    const { branches } = this.data.form;
    let totalIa = 0, totalIb = 0, totalIc = 0;
    
    branches.forEach(branch => {
      const ctRatio = parseFloat(branch.ctRatio) || 1;
      const ia = parseFloat(branch.ia) || 0;
      const ib = parseFloat(branch.ib) || 0;
      const ic = parseFloat(branch.ic) || 0;
      
      totalIa += ia / ctRatio;
      totalIb += ib / ctRatio;
      totalIc += ic / ctRatio;
    });
    
    const diffIa = Math.abs(totalIa);
    const diffIb = Math.abs(totalIb);
    const diffIc = Math.abs(totalIc);
    
    const maxDiff = Math.max(diffIa, diffIb, diffIc);
    const isQualified = maxDiff < 0.5; // 0.5A为门槛
    
    // 生成结果
    const result = {
      diffCurrent: `Ia=${diffIa.toFixed(2)}A | Ib=${diffIb.toFixed(2)}A | Ic=${diffIc.toFixed(2)}A`,
      isQualified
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