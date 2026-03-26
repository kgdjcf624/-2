// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: 'cloudbase-3g56xawiced94d81'
})

const db = cloud.database()
const logsCollection = db.collection('defectLogs')

// 云函数入口函数
exports.main = async (event, context) => {
  const { action, data } = event
  
  try {
    switch (action) {
      case 'upload':
        // 上传缺陷记录
        const result = await logsCollection.add({
          data: {
            ...data,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        })
        return { success: true, data: result }
        
      case 'get':
        // 获取所有缺陷记录
        const logs = await logsCollection.orderBy('createdAt', 'desc').get()
        return { success: true, data: logs.data }
        
      case 'update':
        // 更新缺陷记录
        await logsCollection.doc(data.id).update({
          data: {
            ...data,
            updatedAt: new Date()
          }
        })
        return { success: true }
        
      case 'delete':
        // 删除缺陷记录
        await logsCollection.doc(data.id).remove()
        return { success: true }
        
      default:
        return { success: false, message: '未知操作' }
    }
  } catch (error) {
    console.error('云函数错误:', error)
    return { success: false, message: error.message }
  }
}