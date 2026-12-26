// OSM node IDs. 137 is the approximate southbound Puerta del Sol stop.
export const stopsById: Record<number, [string, string]> = {
  137: ['Puerta del Sol South', '太阳门南站'],
  11885299512: ['631 VDC', 'VDC 宿舍 631 站'],
  11885299514: ['Puerta del Sol North', '太阳门北站'],
  11885299515: ['University Center North', '大学中心北站'],
  11885299516: ['Campus & California', '校园路与加州大道站'],
  11885665099: ['Campus & Cornell', '校园路与康奈尔路站'],
  11885665100: ['Plaza Verde · Campus', '绿荫广场校园路站'],
  11885665101: ['University Center South', '大学中心南站'],
  11885672701: ['Arroyo Vista', '阿罗约维斯塔站'],
  11885722185: ['VDC Norte #3', '北区 VDC 三号站'],
  11885722186: ['Plaza Verde · California', '绿荫广场加州大道站'],
  11885733935: ['East Campus Housing', '东校区宿舍站'],
  11885733936: ['California & Adobe Circle', '加州大道与阿多比环路站'],
  11885733937: ['Palo Verde', '帕洛维德站'],
  11885733938: ['Engineering', '工程学院站'],
  11885733939: ['Physical Sciences / MSTB', '物理科学站'],
  11885741476: ['West Peltason & Bison', '西佩尔塔森与拜森站'],
  11885741477: ['West Peltason & Academy', '西佩尔塔森与学院路站'],
  11885741478: ['Bren Events Center', '布伦活动中心站'],
  11885741479: ['Humanities & Arts South', '人文与艺术南站'],
}
export const parking: Record<number, [string, string]> = {
  1181829377: ['HSPS', '健康科学停车楼'],
  171169299: ['APS', '食蚁兽停车楼'],
  1035108328: ['ECPS', '东校区停车楼'],
  1176122917: ['VPS', '维拉诺停车楼'],
  171169300: ['SCPS', '学生中心停车楼'],
  171169301: ['MPS', '梅萨停车楼'],
  171194279: ['SSPS', '社会科学停车楼'],
  861002594: ['PVPS', '绿荫广场停车楼'],
}
export const busMap = 'https://shuttle.uci.edu/wp-content/uploads/2025/10/all-routes.pdf#page=9'
