// omaps-cn 静态资源入口：html_handling=none 保持 /insights/<slug>.html 直链
// （与迁移前 URL 契约一致，canonical 同指向 .html），并补根路径与目录 index 映射。
// 2026-11-30 纠正 CF assets 默认去后缀行为：无后缀历史 URL 301 归位 .html。
// 主机名收敛：非 www 主机（apex omaps.cn、workers.dev 预览域）一律 301 到 www，
// 避免双入口重复内容稀释搜索引擎收录（对齐 xomaps.com 模式；apex 绑定 Custom Domain 后自动生效）。
const CANONICAL_HOST = "www.omaps.cn";

// 无后缀历史 URL（CF assets auto-trailing-slash 时期被 307 收录）301 归位
const REDIRECTS = {
  "/insights/how-to-choose-point-management-software":
    "/insights/how-to-choose-point-management-software.html",
  "/insights/outdoor-advertising-workflow":
    "/insights/outdoor-advertising-workflow.html",
  "/insights/point-management-pitfalls":
    "/insights/point-management-pitfalls.html",
  "/insights/when-to-replace-excel": "/insights/when-to-replace-excel.html",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname !== CANONICAL_HOST) {
      return Response.redirect(
        "https://" + CANONICAL_HOST + url.pathname + url.search,
        301,
      );
    }
    const target = REDIRECTS[url.pathname];
    if (target) {
      return Response.redirect(
        "https://" + CANONICAL_HOST + target + url.search,
        301,
      );
    }
    // html_handling=none 关闭了 index.html 的默认映射，这里显式补上。
    // 用干净的 Request（不继承浏览器导航头 Sec-Fetch-Mode: navigate），
    // 避免 ASSETS.fetch 对导航型子请求套用 assets-first 的 404 兜底。
    if (url.pathname === "/") {
      return env.ASSETS.fetch(
        new Request(new URL("/index.html", url.origin), {
          method: request.method,
        }),
      );
    }
    if (url.pathname === "/insights" || url.pathname === "/insights/") {
      return env.ASSETS.fetch(
        new Request(new URL("/insights/index.html", url.origin), {
          method: request.method,
        }),
      );
    }
    // 更多功能页（/capabilities/）与 insights 列表同样以 index.html 承接
    if (url.pathname === "/capabilities" || url.pathname === "/capabilities/") {
      return env.ASSETS.fetch(
        new Request(new URL("/capabilities/index.html", url.origin), {
          method: request.method,
        }),
      );
    }
    return env.ASSETS.fetch(request);
  },
};
