export function formatToday(): string {
  const d = new Date()
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${weekdays[d.getDay()]}`
}

export function greeting(): string {
  const h = new Date().getHours()
  if (h < 12) return '早上好！☀️'
  if (h < 18) return '下午好！🌤️'
  return '晚上好！🌙'
}
