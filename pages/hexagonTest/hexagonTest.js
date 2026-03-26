Page({
  data: {
    angles: {
      highIa: 30,
      highIb: 150,
      highIc: 270,
      lowIa: 180,
      lowIb: 300,
      lowIc: 60
    },
    vectors: [],
    showVectors: true
  },

  onLoad() {
    this.drawHexagon();
  },

  // 清除向量
  clearVectors() {
    this.setData({
      vectors: [],
      showVectors: false
    });
    const ctx = wx.createCanvasContext('vectorCanvas');
    const width = 375;
    const height = 375;
    ctx.clearRect(0, 0, width, height);
    ctx.draw();
  },

  // 绘制六角图
  drawHexagon() {
    this.setData({
      showVectors: true
    });
    
    const ctx = wx.createCanvasContext('vectorCanvas');
    const width = 375;
    const height = 375;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = 160; // 圆的半径
    
    // 清空画布
    ctx.clearRect(0, 0, width, height);
    
    // 绘制圆形背景
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.setStrokeStyle('#ccc');
    ctx.setLineWidth(1);
    ctx.stroke();
    
    // 绘制同心圆刻度
    for (let i = 1; i <= 5; i++) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius * i / 5, 0, 2 * Math.PI);
      ctx.setStrokeStyle('#e0e0e0');
      ctx.setLineWidth(1);
      ctx.stroke();
    }
    
    // 绘制角度刻度和标签
    const angles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
    angles.forEach(angle => {
      const radians = angle * Math.PI / 180;
      const x1 = centerX + Math.cos(radians) * (radius - 10);
      const y1 = centerY - Math.sin(radians) * (radius - 10);
      const x2 = centerX + Math.cos(radians) * radius;
      const y2 = centerY - Math.sin(radians) * radius;
      
      // 绘制刻度线
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.setStrokeStyle('#666');
      ctx.setLineWidth(1);
      ctx.stroke();
      
      // 绘制角度标签
      ctx.setFillStyle('#666');
      ctx.setFontSize(12);
      ctx.setTextAlign('center');
      ctx.setTextBaseline('middle');
      const labelX = centerX + Math.cos(radians) * (radius + 10);
      const labelY = centerY - Math.sin(radians) * (radius + 10);
      ctx.fillText(angle.toString(), labelX, labelY);
    });
    
    // 绘制高侧电流向量
    if (this.data.showVectors) {
      const highColors = ['#fa8c16', '#52c41a', '#ff4d4f']; // a相橙色，b相绿色，c相红色
      const highAngles = [this.data.angles.highIa, this.data.angles.highIb, this.data.angles.highIc];
      const highLabels = ['高Ia', '高Ib', '高Ic'];
      
      highAngles.forEach((angle, index) => {
        const radians = angle * Math.PI / 180;
        const x = centerX + Math.cos(radians) * radius * 0.7;
        const y = centerY - Math.sin(radians) * radius * 0.7;
        
        // 绘制向量线
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.setStrokeStyle(highColors[index]);
        ctx.setLineWidth(2);
        ctx.stroke();
        
        // 绘制箭头
        const arrowSize = 8;
        const arrowAngle = Math.atan2(y - centerY, x - centerX);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(
          x - arrowSize * Math.cos(arrowAngle - Math.PI / 6),
          y - arrowSize * Math.sin(arrowAngle - Math.PI / 6)
        );
        ctx.lineTo(
          x - arrowSize * Math.cos(arrowAngle + Math.PI / 6),
          y - arrowSize * Math.sin(arrowAngle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.setFillStyle(highColors[index]);
        ctx.fill();
        
        // 绘制向量标签
        ctx.setFillStyle(highColors[index]);
        ctx.setFontSize(12);
        ctx.setTextAlign('center');
        ctx.setTextBaseline('middle');
        const labelX = centerX + Math.cos(radians) * (radius * 0.7 + 15);
        const labelY = centerY - Math.sin(radians) * (radius * 0.7 + 15);
        ctx.fillText(highLabels[index], labelX, labelY);
      });
      
      // 绘制低侧电流向量
      const lowColors = ['#fa8c16', '#52c41a', '#ff4d4f']; // a相橙色，b相绿色，c相红色
      const lowAngles = [this.data.angles.lowIa, this.data.angles.lowIb, this.data.angles.lowIc];
      const lowLabels = ['低Ia', '低Ib', '低Ic'];
      
      lowAngles.forEach((angle, index) => {
        const radians = angle * Math.PI / 180;
        const x = centerX + Math.cos(radians) * radius * 0.5;
        const y = centerY - Math.sin(radians) * radius * 0.5;
        
        // 绘制向量线
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(x, y);
        ctx.setStrokeStyle(lowColors[index]);
        ctx.setLineWidth(2);
        ctx.stroke();
        
        // 绘制箭头
        const arrowSize = 8;
        const arrowAngle = Math.atan2(y - centerY, x - centerX);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(
          x - arrowSize * Math.cos(arrowAngle - Math.PI / 6),
          y - arrowSize * Math.sin(arrowAngle - Math.PI / 6)
        );
        ctx.lineTo(
          x - arrowSize * Math.cos(arrowAngle + Math.PI / 6),
          y - arrowSize * Math.sin(arrowAngle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.setFillStyle(lowColors[index]);
        ctx.fill();
        
        // 绘制向量标签
        ctx.setFillStyle(lowColors[index]);
        ctx.setFontSize(12);
        ctx.setTextAlign('center');
        ctx.setTextBaseline('middle');
        const labelX = centerX + Math.cos(radians) * (radius * 0.5 + 15);
        const labelY = centerY - Math.sin(radians) * (radius * 0.5 + 15);
        ctx.fillText(lowLabels[index], labelX, labelY);
      });
    }
    
    ctx.draw();
  },

  // 处理角度输入
  bindAngleInput(e) {
    const angleKey = e.currentTarget.dataset.angle;
    const value = parseInt(e.detail.value) || 0;
    this.setData({
      [`angles.${angleKey}`]: value
    });
  },

  // 截图六角图
  screenshotHexagon() {
    wx.canvasToTempFilePath({
      canvasId: 'vectorCanvas',
      success: (res) => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            wx.showToast({
              title: '截图保存成功',
              icon: 'success'
            });
          },
          fail: (err) => {
            wx.showToast({
              title: '保存失败',
              icon: 'none'
            });
          }
        });
      },
      fail: (err) => {
        wx.showToast({
          title: '截图失败',
          icon: 'none'
        });
      }
    });
  }
})