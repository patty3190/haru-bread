/* 官網與後台示意共用的資料。所有變更只存在瀏覽器的 localStorage，不會傳到任何伺服器。 */
var HARU = (function () {
  var PREFIX = "haru_demo2_", GIFT = "禮盒";
  var PRODUCTS = [
    { id: "original", sort: 1, name: "酥脆原味鳳梨酥", spec: "10 入", category: "鳳梨酥", price: 480, stock: 86, award: false, on: true, tag: "經典款", img: "assets/original.jpg", desc: "酥脆餅皮配台灣小農金鑽鳳梨餡，酸甜平衡，是認識春の麥方的第一口。" },
    { id: "plum", sort: 2, name: "梅子鳳梨酥", spec: "10 入", category: "鳳梨酥", price: 550, stock: 124, award: true, on: true, tag: "", img: "assets/tea.jpg", desc: "榮獲 2026 臺灣百大糕餅伴手禮優質獎。梅子的甘酸讓鳳梨香更立體，第一次報名就獲獎的招牌。" },
    { id: "oolong", sort: 3, name: "烏龍茶鳳梨酥", spec: "10 入", category: "鳳梨酥", price: 550, stock: 8, award: false, on: true, tag: "茶香款", img: "assets/oolong.jpg", desc: "烏龍茶香揉進酥皮，尾韻回甘不膩口，配茶剛剛好，是大人味的伴手禮選擇。" },
    { id: "gift1", sort: 1, name: "春節雙味禮盒（範例）", spec: "原味 5 入＋梅子 5 入", category: GIFT, price: 580, stock: 40, award: false, on: true, tag: "", img: "assets/plum.jpg", desc: "一盒吃到經典與得獎口味，過年送禮不用猶豫。" },
    { id: "gift2", sort: 2, name: "陳炳臣聯名禮盒", spec: "款式與內容請洽門市", category: GIFT, price: 0, stock: 0, award: false, on: true, tag: "", img: "assets/closeup.jpg", desc: "與金獎藝術家陳炳臣聯名，把台灣風景與美味一起送到對方手上。" }
  ];
  var SETTINGS = {
    enable_711: true, enable_home: true, enable_pickup: true, fee_711: 65, fee_home: 130, fee_pickup: 0, free_711_over: 3500, free_home_over: 3500,
    pickup_address: "台中市北區學士路 196 巷 8 號", ship_days: "付款後 3 個工作天內出貨",
    enable_transfer: true, enable_cod: true, enable_cash: true, cod_fee: 0, cash_label: "現金（取貨時付款）", transfer_days: 3,
    notify_email: "", ecpay_stage: true, ecpay_merchant_id: "", ecpay_subtype: "UNIMARTC2C", liff_id: "",
    line_id: "@032qtwgg", phone: "04-2235-9835", email: "",
    giftbox_on: false, giftbox_title: "春節禮盒", giftbox_desc: "一盒裝滿春天的心意，數量有限，售完為止。",
    news_on: false, news_items: "🧧 春節禮盒開始預購\n🚚 單筆滿 NT$3,500 免運費\n🏆 梅子鳳梨酥榮獲 2026 臺灣百大糕餅伴手禮優質獎",
    admins: ["owner@example.com", "staff@example.com"]
  };
  var LABEL = {
    ship: { "711": "7-11 取貨", home: "宅配到府", pickup: "門市自取" },
    pay: { transfer: "銀行轉帳", cod: "貨到付款", cash: "現金" },
    source: { web: "官網", line: "LINE", myship: "賣貨便", other: "電話／現場" },
    status: { unpaid: "待付款", paid: "待出貨", shipped: "已出貨", done: "已完成", cancelled: "已取消" }
  };
  var memory = {};
  function read(key, fallback) {
    if (key in memory) return memory[key];
    try { var raw = localStorage.getItem(PREFIX + key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  /* 存不下時（無痕模式、空間滿了）只留在這個分頁，並回傳 false */
  function write(key, value) {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); delete memory[key]; return true; } catch (e) { memory[key] = value; return false; }
  }
  function reset() {
    memory = {};
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("haru_demo") === 0) localStorage.removeItem(k); }); } catch (e) { /* 同上 */ }
  }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function products() {
    return clone(read("catalog", PRODUCTS)).filter(function (p) { return /^[\w-]+$/.test(p.id); }).sort(function (a, b) { return a.sort - b.sort; });
  }
  function settings() { return Object.assign(clone(SETTINGS), read("settings", {})); }
  function money(n) { return "NT$" + Number(n).toLocaleString("zh-TW"); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function push(key, item) { var list = read(key, []); list.unshift(item); return write(key, list); }
  /* dir = -1 扣庫存、+1 加回庫存 */
  function moveStock(items, dir) {
    var list = products();
    items.forEach(function (i) { list.forEach(function (p) { if (p.id === i.id) p.stock = Math.max(0, p.stock + dir * i.qty); }); });
    write("catalog", list);
  }
  function orderNo(prefix, t, n) {
    var d = new Date(t);
    return prefix + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + String(n == null ? Math.floor(Math.random() * 9000) + 1000 : n).padStart(4, "0");
  }
  function shipFee(s, method, sub) {
    var over = method === "711" ? s.free_711_over : method === "home" ? s.free_home_over : 0;
    return over && sub >= over ? 0 : s["fee_" + method];
  }
  /* 官網與後台預覽共用的卡片、跑馬燈 */
  function card(p, preview) {
    var tag = p.award ? '<span class="prod-tag foil-tag">🏆 得獎款</span>' : p.tag ? '<span class="prod-tag green">' + esc(p.tag) + "</span>" : "";
    var buy = !p.price ? '<a class="btn btn-line" href="#contact">用 LINE 詢問</a>' : p.stock < 1 ? '<button type="button" class="btn btn-gold add-btn" disabled>暫時售完</button>'
      : '<span class="stepper"><button type="button" aria-label="減少數量" data-pick="' + p.id + '" data-d="-1">−</button><output id="pick-' + p.id + '">1</output><button type="button" aria-label="增加數量" data-pick="' + p.id + '" data-d="1">＋</button></span><button type="button" class="btn btn-gold add-btn" data-add="' + p.id + '">加入購物車</button>';
    return '<article class="prod"><div class="prod-img">' + (p.img ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '"' + (preview ? "" : ' loading="lazy"') + ">" : '<div class="no-img">' + esc(p.name.slice(0, 1)) + "</div>") + tag + '</div><div class="prod-body"><h3>' + esc(p.name) + "</h3><p>" + esc(p.desc) + '</p><div class="prod-meta">'
      + (p.price ? '<span class="price">' + money(p.price) + '</span><span class="per">／' + esc(p.spec) + (p.category === GIFT ? "" : "・常溫 30 天") + "</span>" : '<span class="price ask">價格請洽 LINE</span><span class="per">' + esc(p.spec) + "</span>") + '</div><div class="qty-row">' + buy + "</div></div></article>";
  }
  function newsLines(text) { return String(text || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }
  function news(text) {
    var lines = newsLines(text); if (!lines.length) return "";
    var one = lines.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join(""), many = one;
    while (many.length && (many.match(/<span>/g).length < 8)) many += one;
    return '<b class="news-label">最新消息</b><div class="news-track"><div class="news-move" style="--dur:' + many.match(/<span>/g).length * 5 + 's"><div>' + many + '</div><div aria-hidden="true">' + many + "</div></div></div>";
  }
  return { PREFIX: PREFIX, GIFT: GIFT, LABEL: LABEL, read: read, write: write, reset: reset, products: products, settings: settings, money: money, esc: esc, push: push, moveStock: moveStock, orderNo: orderNo, shipFee: shipFee, card: card, news: news, newsLines: newsLines };
})();
