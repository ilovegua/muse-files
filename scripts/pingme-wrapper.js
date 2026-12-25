// Loon wrapper: provide Egern ctx API shim, then run upstream PingMe scripts.
(function () {
  var a = (typeof $argument === "object" && $argument) ? $argument : {};
  var tag = (typeof $script !== "undefined" && $script && $script.name) || "";
  var isCapture = tag.indexOf("获取") >= 0;
  var upstream = isCapture
    ? "https://raw.githubusercontent.com/mickeu/Egern/main/pingme_capture.js"
    : "https://raw.githubusercontent.com/mickeu/Egern/main/PingMeSignin.js";

  var ctx = {
    env: { PINGME_CAPTURE: a.capture === false ? "false" : "true" },
    storage: {
      get: function (k) { return $persistentStore.read(k); },
      set: function (k, v) { return $persistentStore.write(v, k); }
    },
    notify: function (o) {
      $notification.post(o.title || "PingMe", "", o.body || "");
    },
    http: {
      get: function (url, opts) {
        return new Promise(function (resolve, reject) {
          $httpClient.get({ url: url, headers: (opts && opts.headers) || {}, timeout: 30000 }, function (err, res, body) {
            if (err || !res) return reject(new Error(String(err || "no response")));
            resolve({
              status: res.status,
              headers: res.headers || {},
              body: body,
              json: function () { return Promise.resolve(JSON.parse(body)); },
              text: function () { return Promise.resolve(body); }
            });
          });
        });
      }
    }
  };
  if (typeof $request !== "undefined" && $request) {
    ctx.request = { url: $request.url, headers: $request.headers || {}, method: $request.method };
  }

  $httpClient.get(upstream, function (err, res, body) {
    if (err || !body) {
      console.log("[PingMe wrapper] 上游脚本下载失败: " + err);
      $done({});
      return;
    }
    try {
      var code = body.replace(/export\s+default\s+async\s+function\s*\(\s*ctx\s*\)/, "async function __main(ctx)");
      var fn = new Function(code + "\nreturn __main;");
      var main = fn();
      Promise.resolve(main(ctx)).then(
        function () { $done({}); },
        function (e) { console.log("[PingMe wrapper] 执行错误: " + (e && e.message)); $done({}); }
      );
    } catch (e) {
      console.log("[PingMe wrapper] 执行错误: " + e.message);
      $done({});
    }
  });
})();
