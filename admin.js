/* 春の麥方 後台示意：選單與功能比照正式商家後台，資料只存在瀏覽器 */
(function () {
  var money = HARU.money, esc = HARU.esc, L = HARU.LABEL, GIFT = HARU.GIFT;
  var $ = function (id) { return document.getElementById(id); };
  var NAV = [["orders", "訂單管理"], ["inquiries", "企業詢價"], ["products", "商品與庫存"], ["gifts", "禮盒專區"], ["news", "最新消息"], ["customers", "顧客名單"], ["reports", "銷售報表"], ["settings", "運送與金流設定"], ["backup", "備份與還原"]];
  var INQ_ST = ["新詢價", "已聯繫", "已報價", "已成交"];
  var st = { tab: "all", q: "", src: "all", sel: null, show: 25, ctab: "all", csel: null, range: "30d", out: false };
  var DAY = 864e5;
  function midnight(ago) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ago); return d.getTime(); }
  function two(n) { return String(n).padStart(2, "0"); }
  function when(t) { var d = new Date(t); return (d.getMonth() + 1) + "/" + d.getDate() + " " + two(d.getHours()) + ":" + two(d.getMinutes()); }
  function date(t) { var d = new Date(t); return d.getFullYear() + "/" + (d.getMonth() + 1) + "/" + d.getDate(); }
  function full(t) { return date(t) + " " + when(t).split(" ")[1]; }
  function sum(a, f) { return a.reduce(function (t, x) { return t + f(x); }, 0); }
  function counted(o) { return o.status !== "cancelled"; }
  function find(a, id) { return a.filter(function (x) { return x.id === id; })[0]; }
  function chip(c, t) { return '<span class="chip ' + c + '">' + t + "</span>"; }
  function badge(s) { return chip("t-" + s, L.status[s]); }
  function srcChip(s) { return chip("c-" + s, L.source[s]); }
  function safe(v, map, d) { return Object.prototype.hasOwnProperty.call(map, v) ? v : d; }

  /* ---------- 範例資料：固定亂數種子，日期跟著今天走 ---------- */
  var SAMPLE = (function () {
    var seed = 20261, list = [], people = [], n = 0;
    function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function of(a) { return a[Math.floor(r() * a.length)]; }
    var last = "林陳黃張李王吳劉蔡楊許鄭謝郭洪邱曾廖賴周".split(""), end = "妤廷安瑜翔涵宇庭萱豪婷傑".split("");
    var base = { original: ["酥脆原味鳳梨酥", 480], plum: ["梅子鳳梨酥", 550], oolong: ["烏龍茶鳳梨酥", 550] };
    var spots = { "711": ["學士門市", "中友門市", "北平門市", "一中門市"], home: ["台中市北區範例路 12 號", "台中市西屯區示範街 8 號", "台北市大安區範例路 100 號", "高雄市左營區示範路 56 號"], pickup: [""] };
    function add(p, day) {
      var at = midnight(day), src = r() < .65 ? p.src : of(["web", "web", "line", "myship", "other"]);
      at = day ? at + (9 + r() * 12) * 36e5 : at + (.1 + r() * .85) * (Date.now() - at);
      var ids = ["plum", "original", "oolong"].filter(function (k) { return r() < (k === "plum" ? .8 : .45); }); if (!ids.length) ids = ["plum"];
      var items = ids.map(function (k) { return { id: k, name: base[k][0], spec: "10 入", price: base[k][1], qty: 1 + Math.floor(r() * 3) }; });
      var ship = src === "myship" ? "711" : src === "other" ? "pickup" : of(["home", "home", "711", "pickup"]);
      var pay = src === "myship" ? "cash" : ship === "home" ? of(["transfer", "transfer", "cod"]) : of(["transfer", "cash"]);
      var sub = sum(items, function (i) { return i.qty * i.price; }), fee = ship === "pickup" || sub >= 3500 ? 0 : ship === "home" ? 130 : 65, x = r();
      var status = x < .04 && day > 1 ? "cancelled" : day < 1 ? (x < .55 ? "unpaid" : "paid") : day < 3 ? (x < .2 ? "unpaid" : x < .7 ? "paid" : "shipped") : day < 8 ? "shipped" : "done";
      list.push({ id: "s" + (++n), at: at, source: src, name: p.name, line: src === "line" ? p.name.slice(0, 1) + "小編好友" : "", phone: p.phone, email: "", ship: ship, detail: of(spots[ship]), pay: pay,
        last5: pay === "transfer" && (status !== "unpaid" || r() < .5) ? String(10000 + Math.floor(r() * 89999)) : "", items: items, sub: sub, fee: fee, total: sub + fee, status: status,
        track: status === "shipped" || status === "done" ? (ship === "pickup" ? "" : "DEMO" + String(100000 + Math.floor(r() * 899999))) : "", note: r() < .12 ? of(["請幫忙附提袋", "要送長輩，麻煩包漂亮一點", "平日白天可收貨"]) : "", memo: "", paidAt: status === "unpaid" || status === "cancelled" ? 0 : Math.min(Date.now(), at + 36e5 * 3) });
    }
    for (var i = 0; i < 92; i++) people.push({ name: of(last) + "○" + of(end), phone: "09" + (10 + i % 89) + "-555-" + String(100 + i * 7).padStart(3, "0"), src: of(["web", "web", "web", "line", "line", "myship", "other"]) });
    people.forEach(function (p, i) {
      var c, k;
      if (i < 8) for (c = 5 + Math.floor(r() * 4), k = 0; k < c; k++) add(p, Math.floor(k ? r() * 330 : r() * 25));
      else if (i < 32) for (c = 2 + Math.floor(r() * 2), k = 0; k < c; k++) add(p, Math.floor(k ? r() * 200 : r() * 90));
      else if (i < 70) add(p, i < 36 ? 0 : i < 41 ? 1 + i % 2 : Math.floor(2 + r() * 38));
      else for (c = 1 + Math.floor(r() * 2), k = 0; k < c; k++) add(p, Math.floor(125 + r() * 235));
    });
    list.sort(function (a, b) { return a.at - b.at; });
    list.forEach(function (o, i) { o.no = HARU.orderNo({ web: "HB", line: "LN", myship: "MH", other: "OT" }[o.source], o.at, i + 1); });
    return list;
  })();
  var SAMPLE_INQ = [
    { id: "Q1003", at: midnight(1) + 36e5 * 14, company: "範例科技有限公司", name: "周小姐", phone: "0912-555-018", product: "梅子鳳梨酥", qty: 60, price: 550, note: "年節員工禮，需分送兩個地址", status: "新詢價" },
    { id: "Q1002", at: midnight(3) + 36e5 * 11, company: "示意設計工作室", name: "何先生", phone: "0928-555-106", product: "烏龍茶鳳梨酥", qty: 20, price: 550, note: "客戶答謝禮，附賀卡", status: "已聯繫" },
    { id: "Q1001", at: midnight(8) + 36e5 * 16, company: "樣本貿易股份有限公司", name: "趙小姐", phone: "0935-555-077", product: "酥脆原味鳳梨酥", qty: 100, price: 480, note: "", status: "已報價" }
  ];
  function patched(list) { var p = HARU.read("patch", {}); return list.map(function (o) { return Object.assign({}, o, p[o.id]); }); }
  function patch(id, d) { var p = HARU.read("patch", {}); p[id] = Object.assign({}, p[id], d); return HARU.write("patch", p); }
  function orders() { return patched(HARU.read("orders", []).concat(SAMPLE)).sort(function (a, b) { return b.at - a.at; }); }
  function inquiries() { return patched(HARU.read("inquiries", []).concat(SAMPLE_INQ)); }
  function saveSettings(d) { return saved(HARU.write("settings", Object.assign({}, HARU.read("settings", {}), d))); }
  function saved(ok) { if (!ok) toast("瀏覽器空間不足，這次變更關掉分頁後會消失"); return ok; }

  /* ---------- 外框 ---------- */
  function page() { var h = location.hash.slice(1); return NAV.some(function (n) { return n[0] === h; }) ? h : "orders"; }
  function head(t, sub, btns) { return '<div class="top"><div><h1>' + t + "</h1><p>" + sub + "</p></div>" + (btns ? '<div class="btns">' + btns + "</div>" : "") + "</div>"; }
  function btn(act, t, c, extra) { return '<button type="button" class="btn ' + (c || "") + '" data-act="' + act + '"' + (extra || "") + ">" + t + "</button>"; }
  function kpis(a) { return '<div class="kpis">' + a.map(function (k) { return '<div class="panel">' + k[0] + '<div class="num">' + k[1] + "</div></div>"; }).join("") + "</div>"; }
  function render(quiet) {
    if (st.out) return login();
    var p = page(), os = orders(), n1 = os.filter(function (o) { return o.status === "unpaid" || o.status === "paid"; }).length, n2 = inquiries().filter(function (q) { return q.status === "新詢價"; }).length;
    var old = document.querySelector(".side"), left = old ? old.scrollLeft : 0;
    $("root").innerHTML = '<div class="app"><nav class="side" aria-label="後台選單"><div class="logo"><span class="mark">春</span><div><b>春の麥方</b><span>商家後台</span></div></div>'
      + NAV.map(function (n) { var b = n[0] === "orders" ? n1 : n[0] === "inquiries" ? n2 : 0; return '<a href="#' + n[0] + '"' + (n[0] === p ? ' class="on" aria-current="page"' : "") + ">" + n[1] + (b ? '<span class="badge">' + b + "</span>" : "") + "</a>"; }).join("")
      + '<div class="who">owner@example.com</div><button type="button" data-act="logout">登出</button><a class="site" href="index.html" target="_blank" rel="noopener">查看前台</a></nav><main id="main"><div' + (quiet ? "" : ' class="view"') + ">" + PAGES[p](os) + "</div></main></div>";
    var bar = document.querySelector(".side"), on = bar.querySelector(".on");
    bar.scrollLeft = quiet ? left : on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
    if (p === "news") newsPreview(); if (p === "gifts") giftPreview();
  }
  function login() {
    $("root").innerHTML = '<div class="panel login"><span class="mark" style="color:#f3e3ba">春</span><h1>春の麥方 商家後台</h1><p class="muted">只有加入管理員名單的 Google 帳號可以登入。</p>' + btn("login", "用 Google 帳號登入（示意）") + '<p class="muted sm">示意畫面不會連到 Google，按下就直接進入後台。</p><a class="lk" href="index.html">回到前台網站</a></div>';
  }

  /* ---------- 訂單 ---------- */
  function shown(os) {
    var q = st.q.toLowerCase();
    return os.filter(function (o) { return (st.tab === "all" || o.status === st.tab) && (st.src === "all" || o.source === st.src) && (!q || (o.no + o.name + o.phone + o.phone.replace(/\D/g, "")).toLowerCase().indexOf(q) >= 0); });
  }
  function orderRows(os) {
    var rows = shown(os);
    return '<div class="scroll"><table class="ord"><thead><tr><th>訂單編號</th><th>通路</th><th>顧客</th><th>付款與取貨</th><th class="r">金額</th><th>狀態</th></tr></thead><tbody>' + rows.slice(0, st.show).map(function (o) {
      return '<tr class="' + (o.id === st.sel ? "sel" : "") + '"><td><button type="button" class="lk" data-sel="' + esc(o.id) + '">' + esc(o.no) + "</button>" + (o.fromSite ? '<span class="new">官網試下單</span>' : "") + "<small>" + when(o.at) + "</small></td><td>" + srcChip(o.source) + "</td><td>" + esc(o.name) + (o.line ? "<small>LINE：" + esc(o.line) + "</small>" : "") + "</td><td>" + (o.pay === "cod" ? chip("t-paid", L.pay.cod) : L.pay[o.pay]) + "<small>" + L.ship[o.ship] + (o.last5 && o.status === "unpaid" ? "・已回報" : "") + '</small></td><td class="r">' + money(o.total) + "</td><td>" + badge(o.status) + "</td></tr>";
    }).join("") + "</tbody></table></div>" + (rows.length ? rows.length > st.show ? '<p style="text-align:center;padding-top:12px">' + btn("more", "再顯示 25 筆（還有 " + (rows.length - st.show) + " 筆）", "alt") + "</p>" : "" : '<p class="empty">沒有符合的訂單，換個關鍵字或狀態試試。</p>');
  }
  function orderDetail(o) {
    if (!o) return '<p class="muted">點訂單編號看明細</p>';
    var stBtn = function (s, t, c) { return '<button type="button" class="btn ' + c + '" data-st="' + s + '">' + t + "</button>"; };
    return '<div class="row"><h2>' + esc(o.no) + "</h2>" + badge(o.status) + '</div><p class="muted sm">' + full(o.at) + "　" + srcChip(o.source) + "</p><hr><div><b>收件人</b><p>" + esc(o.name) + "　" + esc(o.phone) + "</p>" + (o.line ? "<p>LINE：" + esc(o.line) + "</p>" : "") + "<p>" + L.ship[o.ship] + (o.detail ? "：" + esc(o.detail) : "") + "</p></div><hr><div><b>購買商品</b>"
      + o.items.map(function (i) { return '<div class="row"><span>' + esc(i.name) + " " + esc(i.spec) + " × " + Number(i.qty) + '</span><span class="nw">' + money(i.price * i.qty) + "</span></div>"; }).join("") + '<div class="row muted"><span>運費</span><span>' + money(o.fee) + '</span></div><div class="row tot"><span>合計</span><span>' + money(o.total) + "</span></div></div><hr><div><b>付款</b>：" + L.pay[o.pay]
      + (o.pay === "cod" ? '<p class="warn">寄件時請填代收貨款 ' + money(o.total) + "</p>" : "") + (o.paidAt ? '<p class="muted sm">收款確認：' + full(o.paidAt) + "</p>" : "") + "</div>" + (o.note ? "<hr><div><b>顧客備註</b><p>" + esc(o.note) + "</p></div>" : "") + '<hr class="np">'
      + (o.pay === "transfer" ? '<label class="np">匯款末五碼<input id="last5" inputmode="numeric" maxlength="5" value="' + esc(o.last5) + '" placeholder="例：12345"></label>' : "")
      + '<label class="np">物流單號<input id="track" maxlength="40" value="' + esc(o.track) + '" placeholder="出貨後填寫"></label><label class="np">內部備註（顧客看不到）<textarea id="memo" rows="2" maxlength="300">' + esc(o.memo) + '</textarea></label><div class="btns np">' + btn("saveOrder", "儲存單號與備註", "alt")
      + (o.status === "unpaid" ? stBtn("paid", "確認已收款", "") : "") + (o.status === "paid" ? stBtn("shipped", "標記已出貨", "gold") : "") + (o.status === "shipped" ? stBtn("done", "標記顧客已取貨", "") : "")
      + (o.status === "unpaid" && o.pay !== "transfer" ? stBtn("shipped", o.pay === "cod" ? "已出貨（貨到收款）" : "先出貨（取貨時收現）", "gold") : "") + btn("print", "列印出貨單", "alt")
      + (o.status !== "cancelled" && o.status !== "done" ? stBtn("cancelled", "取消訂單（庫存會加回）", "danger") : "") + (o.status === "cancelled" ? stBtn("unpaid", "恢復訂單", "alt") : "") + "</div>";
  }
  function orderForm() {
    return { track: $("track").value.trim(), memo: $("memo").value.trim(), last5: $("last5") ? $("last5").value.replace(/\D/g, "") : "" };
  }
  function saveOrder(status) {
    var o = find(orders(), st.sel), d = orderForm(); if (!o) return;
    if (d.last5 && d.last5.length !== 5) { toast("匯款末五碼要剛好 5 個數字"); return $("last5").focus(); }
    if (status) {
      if (status === "cancelled" && !confirm("確定要取消訂單 " + o.no + "？")) return;
      d.status = status;
      if (status === "paid" || status === "done") d.paidAt = o.paidAt || Date.now();
      if (status === "unpaid") d.paidAt = 0;
      if (status === "cancelled") HARU.moveStock(o.items, 1);
      if (o.status === "cancelled") HARU.moveStock(o.items, -1);
    }
    if (saved(patch(o.id, d))) toast(status ? { paid: "已確認收款", shipped: "已標記出貨", done: "訂單完成", cancelled: "訂單已取消，庫存已加回", unpaid: "訂單已恢復" }[status] : "已儲存");
    render(true);
  }
  function exportCsv() {
    var rows = [["訂單編號", "通路", "下單時間", "狀態", "姓名", "LINE 名稱", "電話", "取貨方式", "門市或地址", "付款方式", "匯款末五碼", "商品", "小計", "運費", "合計", "物流單號", "顧客備註", "內部備註"]];
    shown(orders()).forEach(function (o) { rows.push([o.no, L.source[o.source], full(o.at), L.status[o.status], o.name, o.line, o.phone, L.ship[o.ship], o.detail, L.pay[o.pay], o.last5, o.items.map(function (i) { return i.name + "(" + i.spec + ")x" + i.qty; }).join("、"), o.sub, o.fee, o.total, o.track, o.note, o.memo]); });
    /* 開頭是 = + - @ 的文字前面加 '，避免 Excel 當成公式 */
    var csv = "\ufeff" + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); if (/^[=+\-@]/.test(c)) c = "'" + c; return '"' + c.replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
    download(new Blob([csv], { type: "text/csv;charset=utf-8" }), "春の麥方訂單_" + stamp() + ".csv"); toast("已匯出 " + (rows.length - 1) + " 筆訂單");
  }
  function options(map, sel) { return Object.keys(map).map(function (k) { return '<option value="' + k + '"' + (k === sel ? " selected" : "") + ">" + esc(map[k]) + "</option>"; }).join(""); }
  function newOrder() {
    var S = HARU.settings();
    $("box").innerHTML = '<div class="row"><h2>新增訂單</h2>' + btn("closeModal", "關閉", "alt") + '</div><form id="newForm" class="sec"><div class="g2"><label>訂單來源<select class="in" name="source">' + options({ line: "LINE", myship: "賣貨便", other: "電話／現場" }) + '</select></label><label>訂單編號<input name="no" maxlength="24" placeholder="留空會自動產生"></label><label>姓名<input name="name" required maxlength="30"></label><label>電話<input name="phone" required maxlength="20"></label><label>取貨方式<select class="in" name="ship">' + options(L.ship, "711") + '</select></label><label>門市或地址<input name="detail" maxlength="80"></label><label>付款方式<select class="in" name="pay">' + options(L.pay) + '</select></label><label>目前狀態<select class="in" name="status">' + options({ unpaid: "待付款", paid: "已付款，待出貨", shipped: "已出貨", done: "已完成" }) + '</select></label></div><b>商品數量</b><div class="g2">'
      + HARU.products().filter(function (p) { return p.price; }).map(function (p) { return '<label>' + esc(p.name) + "（" + money(p.price) + '，庫存 ' + p.stock + '）<input type="number" min="0" max="999" value="0" data-pid="' + p.id + '"></label>'; }).join("") + '</div><div class="g2"><label>運費<input type="number" name="fee" min="0" value="' + S.fee_711 + '"></label><label class="pick"><input type="checkbox" name="deduct" checked>從庫存扣掉這些數量</label></div><label>內部備註<textarea name="memo" rows="2" maxlength="300"></textarea></label><p class="err" id="newErr" hidden></p><div><button class="btn">建立訂單</button></div></form>';
    $("modal").hidden = false; document.querySelector('#newForm [name="name"]').focus();
  }
  function createOrder(f) {
    var e = f.elements, bad = function (t) { $("newErr").textContent = t; $("newErr").hidden = false; }, list = HARU.products(), now = Date.now(), src = e.source.value;
    var items = [].map.call(f.querySelectorAll("[data-pid]"), function (i) { var p = find(list, i.dataset.pid); return { id: p.id, name: p.name, spec: p.spec, price: p.price, qty: parseInt(i.value, 10) || 0 }; }).filter(function (i) { return i.qty > 0; });
    if (!items.length) return bad("請至少填一樣商品數量");
    if (e.deduct.checked && items.some(function (i) { return i.qty > find(list, i.id).stock; })) return bad("有商品的數量超過庫存，請調整數量或取消扣庫存");
    var no = e.no.value.trim().toUpperCase() || HARU.orderNo({ line: "LN", myship: "MH", other: "OT" }[src], now);
    if (orders().some(function (o) { return o.no === no; })) return bad("這個訂單編號已經存在");
    var sub = sum(items, function (i) { return i.qty * i.price; }), fee = parseInt(e.fee.value, 10) || 0, s = e.status.value, id = "m" + now;
    var ok = HARU.push("orders", { id: id, no: no, source: src, at: now, name: e.name.value.trim(), line: "", phone: e.phone.value.trim(), ship: e.ship.value, detail: e.detail.value.trim(), pay: e.pay.value, last5: "", items: items, sub: sub, fee: fee, total: sub + fee, status: s, track: "", note: "", memo: e.memo.value.trim(), paidAt: s === "unpaid" ? 0 : now });
    if (e.deduct.checked) HARU.moveStock(items, -1);
    closeModal(); st.sel = id; st.tab = "all"; st.q = ""; st.src = "all"; if (saved(ok)) toast("訂單已建立"); render(true);
  }

  /* ---------- 顧客 ---------- */
  function customers(os) {
    var m = {};
    os.forEach(function (o) {
      var k = o.phone.replace(/\D/g, "") || o.name, c = m["k" + k] || (m["k" + k] = { key: "k" + k, phone: o.phone, name: o.name, n: 0, spent: 0, last: o.at, first: o.at, items: {}, src: {}, list: [] });
      c.list.push(o); c.src[o.source] = 1; c.first = Math.min(c.first, o.at); c.last = Math.max(c.last, o.at);
      if (counted(o)) { c.n++; c.spent += o.total; o.items.forEach(function (i) { c.items[i.name] = (c.items[i.name] || 0) + i.qty; }); }
    });
    return Object.keys(m).map(function (k) {
      var c = m[k]; c.tag = c.spent >= 10000 || c.n >= 5 ? "VIP" : Date.now() - c.last > 120 * DAY ? "沉睡客" : c.n >= 2 ? "回購客" : "新客";
      c.fav = Object.keys(c.items).sort(function (a, b) { return c.items[b] - c.items[a]; }).join("、") || "無"; return c;
    }).sort(function (a, b) { return b.spent - a.spent; });
  }
  var TAG = { VIP: "t-paid", "回購客": "t-done", "新客": "t-shipped", "沉睡客": "t-cancelled" };
  function tabs(key, cur, list) { return '<div class="tabs">' + list.map(function (t) { return '<button type="button" data-' + key + '="' + t[0] + '" aria-pressed="' + (cur === t[0]) + '"' + (cur === t[0] ? ' class="on"' : "") + ">" + t[1] + "</button>"; }).join("") + "</div>"; }
  function sw(name, on, t, d) { return '<label class="sw"><span>' + t + "<small>" + d + '</small></span><input type="checkbox" name="' + name + '"' + (on ? " checked" : "") + "></label>"; }
  function pic(p, cls) { return p.img ? '<img class="' + cls + '" src="' + esc(p.img) + '" alt="">' : cls ? '<span class="' + cls + '"></span>' : "還沒有照片"; }
  function upload(id) { return '<label class="btn alt">上傳照片<input type="file" accept="image/*" data-upload="' + id + '"></label>'; }

  var PAGES = {
    orders: function (os) {
      var c = function (s) { return os.filter(function (o) { return o.status === s; }).length; }, now = new Date();
      var month = sum(os.filter(function (o) { var d = new Date(o.at); return counted(o) && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear(); }), function (o) { return o.total; });
      if (!find(os, st.sel)) st.sel = os[0].id;
      return head("訂單管理", "官網訂單會自動進來，LINE、賣貨便的訂單可以手動新增。", btn("csv", "匯出 Excel（CSV）", "alt") + btn("newOrder", "新增訂單"))
        + kpis([["今日新訂單", os.filter(function (o) { return o.at >= midnight(0); }).length], ["待付款", c("unpaid")], ["待出貨", c("paid")], ["本月營業額", money(month)]])
        + '<div class="tools">' + tabs("tab", st.tab, [["all", "全部 " + os.length]].concat(Object.keys(L.status).map(function (s) { return [s, L.status[s] + " " + c(s)]; }))) + '</div><div class="tools"><input id="q" type="search" placeholder="搜尋訂單編號、姓名、電話" aria-label="搜尋訂單" value="' + esc(st.q) + '"><select class="in" id="src" aria-label="通路"><option value="all">全部通路</option>' + options(L.source, st.src) + '</select></div><div class="split"><section class="panel list" id="rows">' + orderRows(os) + '</section><section class="panel detail" id="detail">' + orderDetail(find(os, st.sel)) + "</section></div>";
    },
    inquiries: function () {
      return head("企業詢價", "官網企業訂購表單送出後會出現在這裡。") + '<section class="panel"><table class="stack"><thead><tr><th>公司</th><th class="r">預估金額</th><th>需求</th><th>備註</th><th>狀態</th></tr></thead><tbody>' + inquiries().map(function (q) {
        return "<tr><td><b>" + esc(q.company) + "</b>" + (q.fromSite ? '<span class="new">官網送出</span>' : "") + "<small>" + esc(q.name) + "・" + esc(q.phone) + "</small><small>" + when(q.at) + '</small></td><td class="r"><b>' + money(q.qty * q.price) + '</b></td><td class="wide">' + esc(q.product) + " × " + Number(q.qty) + " 盒" + (q.date ? "<small>希望 " + esc(q.date) + " 到貨</small>" : "") + '</td><td class="wide">' + (esc(q.note) || '<span class="muted">無備註</span>') + '</td><td class="wide"><select class="st s' + INQ_ST.indexOf(q.status) + '" data-inq="' + esc(q.id) + '" aria-label="' + esc(q.company) + ' 狀態">' + INQ_ST.map(function (s) { return "<option" + (s === q.status ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></td></tr>";
      }).join("") + "</tbody></table></section>";
    },
    products: function () {
      var P = HARU.products().filter(function (p) { return p.category !== GIFT; }), on = P.filter(function (p) { return p.on; });
      var f = function (p, k, l, type, w, extra) { return '<td data-l="' + l + '"' + (extra || "") + '><input data-k="' + k + '" type="' + type + '" aria-label="' + l + '" value="' + esc(p[k]) + '"' + (type === "number" ? ' min="0" max="99999"' : ' maxlength="150"') + ' style="width:' + w + 'px"></td>'; };
      var ck = function (p, k, l) { return '<td data-l="' + l + '"><input data-k="' + k + '" type="checkbox" aria-label="' + l + '"' + (p[k] ? " checked" : "") + "></td>"; };
      return head("商品與庫存", "改完一列按「儲存」，官網重新整理後就會更新。關掉「上架」的商品，前台就看不到。", btn("newProduct", "新增商品"))
        + kpis([["上架中", on.length], ["庫存偏低（少於 10）", on.filter(function (p) { return p.stock > 0 && p.stock < 10; }).length], ["已售完", on.filter(function (p) { return !p.stock; }).length]])
        + '<section class="panel scroll"><table class="edit"><thead><tr><th>照片</th><th>名稱與介紹</th><th>規格</th><th>分類</th><th>售價</th><th>庫存</th><th>排序</th><th>得獎標</th><th>上架</th><th></th></tr></thead><tbody>' + P.map(function (p) {
          return '<tr data-row="' + p.id + '"><td data-l="照片" class="wide"><div class="btns" style="align-items:center;flex-wrap:nowrap">' + pic(p, "th") + upload(p.id) + "</div></td>" + f(p, "name", "名稱與介紹", "text", 200, ' class="wide"').replace("</td>", '<input data-k="desc" type="text" aria-label="介紹" placeholder="商品介紹" maxlength="150" value="' + esc(p.desc) + '" style="width:200px;margin-top:6px"></td>') + f(p, "spec", "規格", "text", 76) + f(p, "category", "分類", "text", 86) + f(p, "price", "售價", "number", 82) + f(p, "stock", p.stock < 10 ? "庫存（偏低）" : "庫存", "number", 76) + f(p, "sort", "排序", "number", 62) + '<td data-l="得獎標"><input data-k="award" type="checkbox" aria-label="得獎標"' + (p.award ? " checked" : "") + "></td>" + ck(p, "on", "上架") + '<td class="wide"><button type="button" class="btn" data-save="' + p.id + '">儲存</button></td></tr>';
        }).join("") + '</tbody></table></section><p class="muted sm" style="margin-top:12px">照片會自動縮小。建議用正方形或 4:3、背景乾淨的照片。</p>';
    },
    gifts: function () {
      var S = HARU.settings(), G = HARU.products().filter(function (p) { return p.category === GIFT; });
      var f = function (p, k, l, type) { return "<label>" + l + '<input data-k="' + k + '" type="' + (type || "text") + '" value="' + esc(p[k]) + '"' + (type ? ' min="0" max="99999"' : ' maxlength="150"') + "></label>"; };
      return head("禮盒專區", "打開開關，官網的商品區上方就會出現禮盒區塊（至少要有一個上架的禮盒）。", btn("newGift", "新增禮盒"))
        + '<form class="panel sec" id="giftForm">' + sw("giftbox_on", S.giftbox_on, "在首頁顯示禮盒區塊", "目前" + (S.giftbox_on ? "顯示中" : "關閉") + "，上架中的禮盒 " + G.filter(function (p) { return p.on; }).length + " 個") + '<div class="g2"><label>區塊標題<input name="giftbox_title" required maxlength="30" value="' + esc(S.giftbox_title) + '"></label><label>區塊說明<input name="giftbox_desc" maxlength="80" value="' + esc(S.giftbox_desc) + '"></label></div><div><button class="btn">儲存區塊設定</button></div></form>'
        + (G.map(function (p) { return '<section class="panel sec gift" data-row="' + p.id + '"><div><div class="pic">' + pic(p, "") + "</div>" + upload(p.id) + '</div><div><div class="g2">' + f(p, "name", "禮盒名稱") + f(p, "spec", "內容／規格") + '</div><div class="g2">' + f(p, "price", "售價（0 = 價格請洽 LINE）", "number") + f(p, "stock", "庫存", "number") + "</div>" + f(p, "desc", "介紹（選填）") + '<div class="row"><label class="pick"><input data-k="on" type="checkbox"' + (p.on ? " checked" : "") + '>上架</label><div class="btns"><button type="button" class="btn danger" data-del="' + p.id + '">刪除</button><button type="button" class="btn" data-save="' + p.id + '">儲存</button></div></div></div></section>'; }).join("") || '<section class="panel sec"><p class="empty">還沒有禮盒，按「新增禮盒」開始。</p></section>')
        + '<section class="panel sec"><div><h2>預覽</h2><p class="muted sm">官網上看起來的樣子，邊打字邊更新，還沒儲存也看得到。</p></div><p class="warn" id="giftNote" hidden></p><iframe id="giftPrev" title="禮盒區塊預覽" style="height:420px"></iframe></section>';
    },
    news: function () {
      var S = HARU.settings();
      return head("最新消息", "打開開關，官網最上方會出現紅底白字的跑馬燈，消息會一則接一則捲動。")
        + '<form class="panel sec" id="newsForm">' + sw("news_on", S.news_on, "在首頁顯示跑馬燈", "目前" + (S.news_on ? "顯示中" : "關閉") + "，共 " + HARU.newsLines(S.news_items).length + " 則消息") + '<label>消息內容（一行一則，按 Enter 換下一則）<textarea id="newsItems" name="news_items" rows="7" maxlength="1000">' + esc(S.news_items) + '</textarea></label><p class="hint">想暫時拿掉某一則，直接刪掉那一行再儲存就好。</p><div><button class="btn">儲存</button></div></form><section class="panel sec"><div><h2>預覽</h2><p class="muted sm">邊打字邊更新，還沒儲存也看得到。</p></div><iframe id="newsPrev" title="跑馬燈預覽" style="height:46px"></iframe></section>';
    },
    customers: function (os) {
      var all = customers(os), list = all.filter(function (c) { return st.ctab === "all" || c.tag === st.ctab; }), c = list.filter(function (x) { return x.key === st.csel; })[0] || list[0];
      return head("顧客名單", "依訂單自動整理，同一支電話算同一位顧客。VIP 是累積 NT$10,000 或 5 筆以上，沉睡客是超過 4 個月沒買。")
        + '<div class="tools">' + tabs("ctab", st.ctab, [["all", "全部 " + all.length]].concat(Object.keys(TAG).map(function (t) { return [t, t + " " + all.filter(function (x) { return x.tag === t; }).length]; }))) + '</div><div class="split"><section class="panel list scroll"><table><thead><tr><th>顧客</th><th>標籤</th><th class="r">訂單數</th><th class="r">累積消費</th><th>最近購買</th></tr></thead><tbody>' + list.map(function (x) {
          return '<tr class="' + (x === c ? "sel" : "") + '"><td><button type="button" class="lk" data-csel="' + esc(x.key) + '">' + esc(x.name) + "</button><small>" + esc(x.phone) + "</small></td><td>" + chip(TAG[x.tag], x.tag) + '</td><td class="r">' + x.n + '</td><td class="r">' + money(x.spent) + "</td><td>" + date(x.last) + "</td></tr>";
        }).join("") + "</tbody></table>" + (list.length ? "" : '<p class="empty">這個分類還沒有顧客。</p>') + '</section><section class="panel detail" id="detail">' + (c ? '<div class="row"><h2>' + esc(c.name) + "</h2>" + chip(TAG[c.tag], c.tag) + '</div><p class="muted">' + esc(c.phone) + '</p><div class="row"><div>累積消費<div class="num" style="font-size:22px">' + money(c.spent) + '</div></div><div>訂單數<div class="num" style="font-size:22px">' + c.n + " 筆</div></div></div><hr><p><b>常買：</b>" + esc(c.fav) + "</p><p><b>來源：</b>" + Object.keys(c.src).map(function (s) { return L.source[s]; }).join("、") + "</p><p><b>第一次購買：</b>" + date(c.first) + "</p><hr><b>歷史訂單</b>" + c.list.map(function (o) { return '<div class="row"><button type="button" class="lk" data-go="' + esc(o.id) + '">' + esc(o.no) + '</button><span class="nw">' + money(o.total) + " " + badge(o.status) + "</span></div>"; }).join("") : '<p class="muted">點顧客名字看詳細資料</p>') + "</section></div>";
    },
    reports: function (os) {
      var R = { "7d": [7, "近 7 天每日營業額"], "30d": [30, "近 30 天每日營業額"], "12m": [12, "近 12 個月每月營業額"] }[st.range], now = new Date(), B = [], i, a, b, d, my = st.range === "12m";
      for (i = R[0] - 1; i >= 0; i--) {
        if (my) { d = new Date(now.getFullYear(), now.getMonth() - i, 1); a = d.getTime(); b = new Date(now.getFullYear(), now.getMonth() - i + 1, 1).getTime(); } else { a = midnight(i); b = midnight(i - 1); d = new Date(a); }
        var x = os.filter(function (o) { return counted(o) && o.at >= a && o.at < b; });
        B.push({ label: my ? (d.getMonth() + 1) + "月" : (d.getMonth() + 1) + "/" + d.getDate(), v: sum(x, function (o) { return o.total; }), n: x.length, start: a });
      }
      var mine = os.filter(function (o) { return counted(o) && o.at >= B[0].start; }), tot = sum(B, function (b) { return b.v; }), step = my ? 20000 : 4000, max = Math.max(step, Math.ceil(Math.max.apply(null, B.map(function (b) { return b.v; })) / step) * step), every = B.length > 14 ? 5 : B.length > 7 ? 2 : 1;
      var buyers = {}, times = {}, prod = {}, src = {};
      os.filter(counted).forEach(function (o) { times[o.phone] = (times[o.phone] || 0) + 1; });
      mine.forEach(function (o) { buyers[o.phone] = 1; src[o.source] = (src[o.source] || 0) + o.total; o.items.forEach(function (i) { prod[i.name] = (prod[i.name] || 0) + i.qty; }); });
      var who = Object.keys(buyers), rep = who.filter(function (p) { return times[p] >= 2; }).length, top = Object.keys(prod).sort(function (a, b) { return prod[b] - prod[a]; }).slice(0, 6);
      return head("銷售報表", "只計算未取消的訂單，含待付款。") + '<div class="tools">' + tabs("range", st.range, [["7d", "7 天"], ["30d", "30 天"], ["12m", "12 個月"]]) + "</div>"
        + kpis([["營業額", money(tot)], ["訂單數", mine.length], ["平均客單價", money(mine.length ? Math.round(tot / mine.length) : 0)], ["回購顧客比例", (who.length ? Math.round(rep / who.length * 100) : 0) + "%"]])
        + '<div class="two"><section class="panel"><h2>' + R[1] + '</h2><div class="chart" id="chart"><span class="cap" style="top:0">' + money(max) + '</span><span class="cap" style="top:50%">' + money(max / 2) + "</span>" + B.map(function (b, i) { return '<button type="button" data-tip="' + b.label + "　" + money(b.v) + "・" + b.n + ' 筆" aria-label="' + b.label + " " + money(b.v) + '"><i style="height:' + b.v / max * 100 + "%;animation-delay:" + i * 15 + 'ms"></i></button>'; }).join("") + '<div class="tip" hidden></div></div><div class="xl rep" aria-hidden="true">' + B.map(function (b, i) { return "<span>" + (i % every ? "" : b.label) + "</span>"; }).join("") + "</div><details><summary>看表格數字</summary><table><tr><th>" + (my ? "月份" : "日期") + '</th><th class="r">訂單</th><th class="r">營業額</th></tr>' + B.map(function (b) { return "<tr><td>" + b.label + '</td><td class="r">' + b.n + '</td><td class="r">' + money(b.v) + "</td></tr>"; }).join("") + "</table></details></section>"
        + '<section class="panel"><h2 style="margin-bottom:14px">熱賣商品</h2>' + (top.map(function (n) { return '<div class="hb"><div><b>' + esc(n) + "</b><span>" + prod[n] + ' 盒</span></div><i style="width:' + prod[n] / prod[top[0]] * 100 + '%"></i></div>'; }).join("") || '<p class="muted">這段期間還沒有銷售</p>') + '<h2 style="margin:22px 0 8px">銷售通路</h2>' + Object.keys(L.source).map(function (s) { return '<div class="row" style="padding:7px 0;border-top:1px solid var(--line)"><span>' + L.source[s] + "</span><b>" + money(src[s] || 0) + (tot ? "（" + Math.round((src[s] || 0) / tot * 100) + "%）" : "") + "</b></div>"; }).join("") + "</section></div>";
    },
    settings: function () {
      var S = HARU.settings(), soon = '<span class="soon">正式版啟用</span>';
      var f = function (k, l, type, ph) { return "<label>" + l + '<input name="' + k + '" type="' + (type || "text") + '" value="' + esc(S[k]) + '"' + (type === "number" ? ' min="0" max="999999" step="1" required' : ' maxlength="80"') + (ph ? ' placeholder="' + ph + '"' : "") + "></label>"; };
      return head("運送與金流設定", "改完按最下面的「儲存設定」，官網結帳頁重新整理後就會跟著改。") + '<form id="setForm" style="max-width:920px">'
        + '<section class="panel sec"><h2>運送方式</h2>' + sw("enable_711", S.enable_711, "7-11 取貨", "顧客填門市名稱，你到 7-11 寄件") + sw("enable_home", S.enable_home, "宅配到府", "顧客填地址") + sw("enable_pickup", S.enable_pickup, "門市自取", "顯示下面的自取地址") + '<div class="g2">' + f("fee_711", "7-11 運費", "number") + f("fee_home", "宅配運費", "number") + f("fee_pickup", "自取費用", "number") + f("free_711_over", "超商滿額免運（0 = 不提供）", "number") + f("free_home_over", "宅配滿額免運（0 = 不提供）", "number") + '</div><div class="g2">' + f("pickup_address", "門市地址（自取）") + f("ship_days", "出貨時間說明") + "</div></section>"
        + '<section class="panel sec"><h2>付款方式</h2>' + sw("enable_transfer", S.enable_transfer, "銀行轉帳", "顧客透過 LINE 索取帳號，匯款後回報末五碼") + sw("enable_cod", S.enable_cod, "貨到付款（宅配）", "由宅配代收貨款，只有選宅配時才會出現") + sw("enable_cash", S.enable_cash, "現金", "超商取貨或自取時付現") + '<div class="g2">' + f("cod_fee", "貨到付款手續費（0 = 不另收）", "number") + f("cash_label", "現金選項的名稱") + f("transfer_days", "幾天內要匯款", "number") + "</div></section>"
        + '<section class="panel sec"><h2>新訂單 Email 通知' + soon + '</h2><p class="muted sm">官網有新訂單時，自動寄通知信到這個信箱。</p>' + f("notify_email", "通知信箱", "email", "例：orders@example.com") + "<div>" + btn("testMail", "寄一封測試信", "alt") + "</div></section>"
        + '<section class="panel sec"><h2>後台管理員（Google 登入）' + soon + '</h2><p class="muted sm">名單內的 Google 帳號可以登入後台，移除後立刻失去權限。</p>' + S.admins.map(function (a, i) { return '<div class="row"><span>' + esc(a) + (i ? "" : " " + chip("t-done", "你")) + '</span><button type="button" class="btn alt" data-deladm="' + i + '"' + (i ? "" : ' disabled title="至少要保留一個管理員"') + ">移除</button></div>"; }).join("") + '<div class="tools" style="margin:0"><input id="admEmail" type="email" placeholder="例：someone@example.com" aria-label="管理員 Email">' + btn("addAdmin", "加入名單") + "</div></section>"
        + '<section class="panel sec"><h2>綠界 7-11 選門市' + soon + '</h2><p class="muted sm">正式版填入特店編號後，結帳選 7-11 時會用官方地圖選門市。示意版請不要填真的編號。</p>' + sw("ecpay_stage", S.ecpay_stage, "測試模式", "開著時使用綠界測試環境") + '<div class="g2">' + f("ecpay_merchant_id", "綠界特店編號") + '<label>物流類型<select class="in" name="ecpay_subtype">' + options({ UNIMARTC2C: "7-11 店到店（C2C）", UNIMART: "7-11 大宗寄倉（B2C）" }, S.ecpay_subtype) + "</select></label></div></section>"
        + '<section class="panel sec"><h2>LINE 圖文選單連結官網（LIFF）' + soon + '</h2><p class="muted sm">客人從 LINE 圖文選單點進官網下單，訂單會記下 LINE 名稱。</p>' + f("liff_id", "LIFF ID") + "</section>"
        + '<section class="panel sec"><h2>聯絡資訊（顯示在網站下方）</h2><div class="g2">' + f("line_id", "LINE 官方帳號 ID（要含 @）") + f("phone", "電話") + f("email", "Email", "email") + '</div></section><p class="err sec" id="setErr" hidden></p><button class="btn">儲存設定</button></form>';
    },
    backup: function (os) {
      return head("備份與還原", "把訂單、商品和店家設定存成一個 Excel 檔，資料被刪掉或改壞時可以救回來。")
        + '<section class="panel sec"><h2>下載備份</h2><p class="muted">目前有 ' + os.length + " 筆訂單、" + HARU.products().length + ' 個商品。建議每週下載一次，存在電腦或雲端硬碟。</p><div>' + btn("backup", "下載 Excel 備份") + '</div><p class="hint">檔案裡有訂單、訂單明細、商品（含價格與庫存）和店家設定。自己上傳的照片不在檔案裡。</p></section>'
        + '<section class="panel sec"><h2>從備份還原</h2><p class="muted">選一個之前下載的備份檔。還原前會先自動下載一份現在的資料，萬一還原錯了還能救回來。</p><div><label class="btn alt">選擇備份檔（.xlsx）<input type="file" id="bkFile" accept=".xlsx"></label></div><div id="bkBox"></div></section>'
        + '<section class="panel sec"><h2>每天自動備份到 Google 試算表<span class="soon">正式版啟用</span></h2><p class="muted">設定一次之後，每天凌晨自動把訂單、商品、設定和顧客名單抄到店家的 Google 試算表，並保留 30 天的每日副本。</p><p>上次自動備份：<b>尚未啟用</b></p></section>';
    }
  };

  /* ---------- 商品 ---------- */
  function catalog(fn) { var list = HARU.products(); list = fn(list) || list; return saved(HARU.write("catalog", list)); }
  function rowData(el) {
    var d = {}; [].forEach.call(el.querySelectorAll("[data-k]"), function (i) { d[i.dataset.k] = i.type === "checkbox" ? i.checked : i.type === "number" ? Math.max(0, parseInt(i.value, 10) || 0) : i.value.trim(); }); return d;
  }
  function saveProduct(id) {
    var d = rowData(document.querySelector('[data-row="' + id + '"]')); if (!d.name) return toast("名稱不能空白");
    if (catalog(function (l) { Object.assign(find(l, id), d); })) toast("已儲存，官網重新整理後生效"); render(true);
  }
  function addProduct(gift) {
    catalog(function (l) { l.push({ id: "p" + Date.now(), sort: 99, name: gift ? "新禮盒" : "新商品", spec: gift ? "" : "10 入", category: gift ? GIFT : "鳳梨酥", price: 0, stock: 0, award: false, on: false, tag: "", img: "", desc: "" }); });
    toast("已新增一個（預設未上架），填好後按儲存"); render(true);
  }
  function uploadImg(id, file) {
    if (!file) return; var img = new Image(), url = URL.createObjectURL(file);
    img.onerror = function () { URL.revokeObjectURL(url); toast("讀不到這張圖片，請換一張 JPG 或 PNG"); };
    img.onload = function () {
      var k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement("canvas"), g; c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      var row = document.querySelector('[data-row="' + id + '"]'), d = row ? rowData(row) : {};
      if (catalog(function (l) { Object.assign(find(l, id), d, { img: c.toDataURL("image/jpeg", .8) }); })) toast("照片已更新"); render(true);
    };
    img.src = url;
  }

  /* ---------- 預覽：直接用官網的樣式 ---------- */
  function preview(body) { return '<!DOCTYPE html><html lang="zh-Hant"><head><base href="' + esc(new URL("./", location.href).href) + '"><link href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@700;900&family=Noto+Sans+TC:wght@400;500;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="site.css?v=3"><style>a,button{pointer-events:none}#gifts{padding:34px 0}</style></head><body>' + body + "</body></html>"; }
  function newsPreview() { $("newsPrev").srcdoc = preview(HARU.news($("newsItems").value) ? '<div class="news-bar">' + HARU.news($("newsItems").value) + "</div>" : '<p style="padding:9px 16px">還沒有消息，跑馬燈不會顯示。</p>'); }
  function giftPreview() {
    var f = $("giftForm").elements, all = HARU.products(), G = [].map.call(document.querySelectorAll(".gift"), function (r) { return Object.assign(find(all, r.dataset.row), rowData(r)); }).filter(function (p) { return p.on; });
    var note = !f.giftbox_on.checked ? "開關目前是關的，官網不會顯示。下面是打開後的樣子。" : !G.length ? "目前沒有上架的禮盒，官網不會顯示這個區塊。" : ""; $("giftNote").textContent = note; $("giftNote").hidden = !note;
    var fr = $("giftPrev"); fr.onload = function () { try { fr.style.height = fr.contentDocument.documentElement.scrollHeight + 2 + "px"; } catch (e) { /* 保留預設高度 */ } };
    fr.srcdoc = preview('<section id="gifts"><div class="wrap"><div class="sec-head"><span class="kicker">禮盒專區</span><h2>' + esc(f.giftbox_title.value) + "</h2><p>" + esc(f.giftbox_desc.value) + '</p></div><div class="prod-grid gift-grid">' + G.map(function (p) { return HARU.card(p, true); }).join("") + "</div></div></section>");
  }

  /* ---------- 備份 ---------- */
  var SHEETS = ["訂單", "訂單明細", "商品", "設定"], xl, bk;
  function lib() {
    if (!xl) xl = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "vendor/xlsx.full.min.js"; s.onload = function () { ok(window.XLSX); }; s.onerror = function () { xl = null; no(new Error("Excel 工具載入失敗，請檢查網路後再試一次")); }; document.head.appendChild(s); });
    return xl;
  }
  function stamp() { var d = new Date(); return d.getFullYear() + two(d.getMonth() + 1) + two(d.getDate()) + "_" + two(d.getHours()) + two(d.getMinutes()); }
  function download(blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1e4); }
  function backup(prefix) {
    return lib().then(function (X) {
      var wb = X.utils.book_new(), os = orders(), items = [], S = HARU.settings();
      os.forEach(function (o) { o.items.forEach(function (i) { items.push(Object.assign({ order: o.id }, i)); }); });
      var data = [os.map(function (o) { o = Object.assign({}, o); delete o.items; return o; }), items, HARU.products().map(function (p) { if (p.img.indexOf("data:") === 0) p.img = ""; return p; }), Object.keys(S).map(function (k) { return { key: k, value: JSON.stringify(S[k]) }; })];
      X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet([["春の麥方後台備份（示意資料）"], ["備份時間", full(Date.now())], ["請不要修改其他分頁的欄位名稱，改了可能無法還原。"]]), "說明");
      SHEETS.forEach(function (n, i) { X.utils.book_append_sheet(wb, X.utils.json_to_sheet(data[i]), n); });
      download(new Blob([X.write(wb, { bookType: "xlsx", type: "array" })]), prefix + "_" + stamp() + ".xlsx"); return os.length;
    });
  }
  function readBackup(file) {
    if (!file) return; bk = null;
    Promise.all([lib(), file.arrayBuffer()]).then(function (r) {
      var X = r[0], wb = X.read(r[1]), miss = SHEETS.filter(function (n) { return !wb.Sheets[n]; });
      if (miss.length) throw new Error("這不是春の麥方的備份檔（缺少分頁：" + miss.join("、") + "）");
      var d = SHEETS.map(function (n) { return X.utils.sheet_to_json(wb.Sheets[n], { defval: "" }); }), by = {};
      var str = function (v) { return String(v == null ? "" : v); }, num = function (v) { return Math.max(0, Number(v) || 0); };
      d[1].forEach(function (i) { (by["o" + i.order] = by["o" + i.order] || []).push({ id: str(i.id), name: str(i.name), spec: str(i.spec), price: num(i.price), qty: num(i.qty) }); });
      bk = {
        orders: d[0].filter(function (o) { return o.id && o.no; }).map(function (o) { return { id: str(o.id), no: str(o.no), source: safe(o.source, L.source, "other"), at: num(o.at), name: str(o.name), line: str(o.line), phone: str(o.phone), ship: safe(str(o.ship), L.ship, "home"), detail: str(o.detail), pay: safe(o.pay, L.pay, "transfer"), last5: str(o.last5), items: by["o" + o.id] || [], sub: num(o.sub), fee: num(o.fee), total: num(o.total), status: safe(o.status, L.status, "unpaid"), track: str(o.track), note: str(o.note), memo: str(o.memo), paidAt: num(o.paidAt), fromSite: !!o.fromSite }; }),
        products: d[2].filter(function (p) { return /^[\w-]+$/.test(p.id); }).map(function (p) { return { id: str(p.id), sort: num(p.sort), name: str(p.name), spec: str(p.spec), category: str(p.category), price: num(p.price), stock: num(p.stock), award: p.award === true, on: p.on === true, tag: str(p.tag), img: /^assets\/[\w.-]+$/.test(p.img) ? p.img : "", desc: str(p.desc) }; }), settings: {}
      };
      var now = HARU.settings(); d[3].forEach(function (s) { if (Object.prototype.hasOwnProperty.call(now, s.key)) { var v = JSON.parse(s.value); if (typeof v === typeof now[s.key] && Array.isArray(v) === Array.isArray(now[s.key])) bk.settings[s.key] = v; } });
      $("bkBox").innerHTML = '<div class="sec"><p><b>' + esc(file.name) + "</b><br>裡面有 " + bk.orders.length + " 筆訂單、" + bk.products.length + ' 個商品。</p><label class="pick"><input type="radio" name="bkMode" value="add" checked><span><b>只補回不見的資料（建議）</b>現在的訂單、價格、庫存都不動，只把不見的訂單或商品加回來。</span></label><label class="pick"><input type="radio" name="bkMode" value="over"><span><b>以備份檔為準覆蓋</b>檔案裡有的訂單、商品、設定全部改回備份當時的樣子，之後新增的會保留。</span></label><div>' + btn("restore", "開始還原") + "</div></div>";
    }).catch(function (e) { $("bkBox").innerHTML = '<p class="err">' + esc(e.message || "讀不到這個檔案") + "</p>"; });
  }
  function restore() {
    var over = document.querySelector('[name="bkMode"]:checked').value === "over";
    if (!bk || !confirm(over ? "確定要以備份檔為準覆蓋嗎？會先自動下載一份現在的資料。" : "確定要把不見的資料補回來嗎？會先自動下載一份現在的資料。")) return;
    backup("還原前自動備份").then(function () {
      var have = {}, added = [], p = HARU.read("patch", {}), nP = 0; orders().forEach(function (o) { have[o.id] = 1; });
      bk.orders.forEach(function (o) { if (!have[o.id]) added.push(o); if (over || !have[o.id]) p[o.id] = o; });
      /* 範例訂單的日期會跟著今天走，補回時只需要保存差異 */
      var ok = HARU.write("orders", added.concat(HARU.read("orders", []))) && HARU.write("patch", p);
      ok = catalog(function (l) { bk.products.forEach(function (b) { var c = find(l, b.id); if (!c) { l.push(b); nP++; } else if (over) Object.assign(c, b, { img: b.img || c.img }); }); }) && ok;
      if (over) ok = HARU.write("settings", bk.settings) && ok;
      var n = bk.orders.length; bk = null; render(true);
      $("bkBox").innerHTML = '<p class="warn"><b>還原完成</b>　補回 ' + added.length + " 筆訂單、" + nP + " 個商品" + (over ? "，並覆蓋 " + (n - added.length) + " 筆訂單和店家設定" : "") + "。</p>"; if (saved(ok)) toast("還原完成");
    }).catch(function (e) { toast(e.message); });
  }

  /* ---------- 事件 ---------- */
  var timer, deb;
  function toast(m) { $("toast").textContent = m; $("toast").classList.add("show"); clearTimeout(timer); timer = setTimeout(function () { $("toast").classList.remove("show"); }, 2400); }
  function closeModal() { $("modal").hidden = true; $("box").innerHTML = ""; }
  function showDetail() { if (innerWidth <= 1180) $("detail").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  var ACT = {
    csv: exportCsv, newOrder: newOrder, saveOrder: function () { saveOrder(); }, print: function () { window.print(); }, closeModal: closeModal, more: function () { st.show += 25; $("rows").innerHTML = orderRows(orders()); },
    newProduct: function () { addProduct(false); }, newGift: function () { addProduct(true); }, restore: restore, backup: function () { toast("正在準備備份檔"); backup("春の麥方備份").then(function (n) { toast("已下載，共 " + n + " 筆訂單"); }).catch(function (e) { toast(e.message); }); },
    testMail: function () { toast("示意版不會寄信，正式版會寄到通知信箱"); }, logout: function () { st.out = true; render(); }, login: function () { st.out = false; render(); },
    addAdmin: function () { var i = $("admEmail"), v = i.value.trim().toLowerCase(), a = HARU.settings().admins; if (!v || !i.checkValidity()) return toast("請輸入正確的 Email"); if (a.indexOf(v) >= 0) return toast("這個 Email 已經在名單上了"); keepForm(function () { saveSettings({ admins: a.concat(v) }); }); toast("已加入名單"); }
  };
  /* 增減管理員時保留表單裡還沒儲存的內容 */
  function keepForm(fn) {
    var old = {}; [].forEach.call($("setForm").elements, function (i) { if (i.name) old[i.name] = i.type === "checkbox" ? i.checked : i.value; }); fn(); render(true);
    [].forEach.call($("setForm").elements, function (i) { if (i.name in old) { if (i.type === "checkbox") i.checked = old[i.name]; else i.value = old[i.name]; } });
  }
  document.addEventListener("click", function (e) {
    if (e.target === $("modal")) return closeModal();
    var b = e.target.closest("button"); if (!b) return; var d = b.dataset;
    if (b.id === "reset") { if (confirm("確定要還原成示意資料嗎？你在這台裝置上的修改都會清掉。")) { HARU.reset(); Object.assign(st, { tab: "all", q: "", src: "all", sel: null, ctab: "all", csel: null }); render(); toast("已還原成示意資料"); } }
    else if (d.act) ACT[d.act]();
    else if (d.tab) { st.tab = d.tab; st.show = 25; render(true); }
    else if (d.sel) { st.sel = d.sel; render(true); showDetail(); }
    else if (d.st) saveOrder(d.st);
    else if (d.ctab) { st.ctab = d.ctab; render(true); }
    else if (d.csel) { st.csel = d.csel; render(true); showDetail(); }
    else if (d.go) { Object.assign(st, { sel: d.go, tab: "all", q: "", src: "all" }); location.hash = "orders"; }
    else if (d.range) { st.range = d.range; render(); }
    else if (d.save) saveProduct(d.save);
    else if (d.del) { var p = find(HARU.products(), d.del); if (confirm("確定要刪除「" + p.name + "」？已經成立的訂單不受影響。")) { catalog(function (l) { return l.filter(function (x) { return x.id !== d.del; }); }); render(true); toast("已刪除"); } }
    else if (d.deladm) keepForm(function () { var a = HARU.settings().admins; a.splice(+d.deladm, 1); saveSettings({ admins: a }); toast("已移除"); });
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault(); var f = e.target, d = {};
    if (f.id === "newForm") return createOrder(f);
    [].forEach.call(f.elements, function (i) { if (i.name) d[i.name] = i.type === "checkbox" ? i.checked : i.type === "number" ? parseInt(i.value, 10) || 0 : i.value.trim(); });
    if (f.id === "setForm") {
      var bad = !d.enable_711 && !d.enable_home && !d.enable_pickup ? "至少要開一種運送方式" : !d.enable_transfer && !d.enable_cod && !d.enable_cash ? "至少要開一種付款方式" : !/^@[\w.-]+$/.test(d.line_id) ? "LINE 官方帳號 ID 要以 @ 開頭" : "";
      $("setErr").textContent = bad; $("setErr").hidden = !bad; if (bad) return;
    }
    if (saveSettings(d)) toast("已儲存，官網重新整理後生效"); render(true);
  });
  document.addEventListener("change", function (e) {
    var t = e.target; if (t.dataset.upload) uploadImg(t.dataset.upload, t.files[0]); else if (t.id === "bkFile") { readBackup(t.files[0]); t.value = ""; }
    else if (t.id === "src") { st.src = t.value; st.show = 25; $("rows").innerHTML = orderRows(orders()); }
    else if (t.dataset.inq) { if (saved(patch(t.dataset.inq, { status: t.value }))) toast("已改為「" + t.value + "」"); render(true); }
    else if (t.name === "ship" && t.form.id === "newForm") t.form.elements.fee.value = HARU.settings()["fee_" + t.value];
    else live();
  });
  function live() { clearTimeout(deb); deb = setTimeout(function () { if ($("newsPrev")) newsPreview(); if ($("giftPrev")) giftPreview(); }, 300); }
  function typed(e) { if (e.target.id === "q") { st.q = e.target.value.trim(); st.show = 25; $("rows").innerHTML = orderRows(orders()); } else live(); }
  document.addEventListener("input", function (e) { if (!e.isComposing) typed(e); });
  document.addEventListener("compositionend", typed);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("modal").hidden) closeModal(); });
  function tip(e, on) {
    var b = e.target.closest && e.target.closest("[data-tip]"), c = $("chart"); if (!b || !c) return;
    var t = c.querySelector(".tip"); t.hidden = !on; if (!on) return; t.textContent = b.dataset.tip; var h = t.offsetWidth / 2;
    t.style.left = Math.max(h, Math.min(c.clientWidth - h, b.offsetLeft + b.offsetWidth / 2)) + "px";
  }
  ["mouseover", "focusin"].forEach(function (n) { document.addEventListener(n, function (e) { tip(e, true); }); });
  ["mouseout", "focusout"].forEach(function (n) { document.addEventListener(n, function (e) { tip(e, false); }); });
  addEventListener("hashchange", function () { render(); scrollTo(0, 0); });
  /* 官網那個分頁送出訂單或詢價時，列表頁自動更新 */
  addEventListener("storage", function (e) { if (!st.out && $("modal").hidden && e.key && e.key.indexOf(HARU.PREFIX) === 0 && /^(orders|inquiries|customers|reports)$/.test(page()) && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) render(true); });
  render();
})();
