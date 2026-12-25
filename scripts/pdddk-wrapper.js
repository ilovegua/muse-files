// Loon wrapper: plugin Argument object -> Surge-style string $argument, then run upstream script.
(function () {
  var a = (typeof $argument === "object" && $argument) ? $argument : {};
  var tag = (typeof $script !== "undefined" && $script && $script.name) || "";
  var upstream = "https://raw.githubusercontent.com/Patato-H/rules/main/Surge/pdddk.js";
  var arg;
  if (tag.indexOf("检查状态") >= 0) {
    upstream = "https://raw.githubusercontent.com/Patato-H/rules/main/Surge/pdddk-status.js";
    arg = "capture=" + !!a.capture + "&coupon=" + !!a.coupon;
  } else if (tag.indexOf("消费券进度") >= 0) {
    arg = "mode=coupon";
  } else if (tag.indexOf("消费券回执") >= 0) {
    arg = "observe=" + !!a.coupon;
  } else if (tag.indexOf("每日打卡") >= 0 || tag.indexOf("手动打卡") >= 0) {
    arg = "coupon=" + !!a.coupon;
  } else {
    arg = "capture=" + !!a.capture + "&coupon=" + !!a.coupon;
  }
  globalThis.$argument = arg;
  $httpClient.get(upstream, function (err, res, body) {
    if (err || !body) {
      console.log("[拼多多 wrapper] 上游脚本下载失败: " + err);
      $done({});
      return;
    }
    try {
      new Function(body)();
    } catch (e) {
      console.log("[拼多多 wrapper] 执行错误: " + e.message);
      $done({});
    }
  });
})();
