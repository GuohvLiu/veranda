// 数字和时间的口径都在这一个文件里，组件别各自 toLocaleString

export function fmtCount(n: number): string {
  if (n >= 100000000) return `${(n / 100000000).toFixed(2)} 亿`;
  if (n >= 10000) return `${(n / 10000).toFixed(1)} 万`;
  return n.toLocaleString("zh-CN");
}

export function fmtAxis(n: number): string {
  if (n >= 1000) {
    const k = n / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return String(Math.round(n));
}

export function fmtPct(ratio: number, digits = 2): string {
  return `${(ratio * 100).toFixed(digits)}%`;
}

export function fmtClock(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function fmtAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const d = new Date(iso);
  return `${d.getMonth() + 1}-${d.getDate()}`;
}

export function fmtWhen(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const clock = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  if (d.toDateString() === now.toDateString()) return `今天 ${clock}`;
  return `${d.getMonth() + 1}-${d.getDate()} ${clock}`;
}

// KPI 要原样看数，不缩成"万"
export function fmtNum(n: number): string {
  return n.toLocaleString("zh-CN");
}

export function fmtDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}-${d.getDate()}`;
}
