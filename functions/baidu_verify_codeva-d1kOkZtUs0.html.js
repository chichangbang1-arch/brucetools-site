// 百度搜索资源平台站点验证文件（文件验证方式），直接返回内容，避免 Pages 的 .html 去后缀跳转
export function onRequest() {
  return new Response("9b7e47b02484577d1020ff64b489ab8b", {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}
