/* 官網與後台示意共用的資料。所有變更只存在瀏覽器的 localStorage，不會傳到任何伺服器。 */
var HARU = (function () {
  var PREFIX = "haru_demo_";
  var PRODUCTS = [
    { id: "original", name: "酥脆原味鳳梨酥", price: 480, tag: "經典款", tagClass: "green", img: "assets/original.jpg", alt: "切開的原味鳳梨酥露出鳳梨內餡", desc: "酥脆餅皮配台灣小農金鑽鳳梨餡，酸甜平衡，是認識春の麥方的第一口。" },
    { id: "plum", name: "梅子鳳梨酥", price: 550, tag: "🏆 得獎款", tagClass: "foil-tag", img: "assets/tea.jpg", alt: "梅子鳳梨酥與熱茶擺盤", desc: "榮獲 2026 臺灣百大糕餅伴手禮優質獎。梅子的甘酸讓鳳梨香更立體，第一次報名就獲獎的招牌。" },
    { id: "oolong", name: "烏龍茶鳳梨酥", price: 550, tag: "茶香款", tagClass: "green", img: "assets/oolong.jpg", alt: "帶茶香的烏龍茶鳳梨酥切面", desc: "烏龍茶香揉進酥皮，尾韻回甘不膩口，配茶剛剛好，是大人味的伴手禮選擇。" }
  ];
  var memory = {};
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return key in memory ? memory[key] : fallback;
    }
  }
  function write(key, value) {
    memory[key] = value;
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch (e) { /* 無痕模式等情況 */ }
  }
  function reset() {
    memory = {};
    try {
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf(PREFIX) === 0) localStorage.removeItem(k); });
    } catch (e) { /* 同上 */ }
  }
  function products() {
    var edits = read("products", {});
    return PRODUCTS.map(function (p) { return Object.assign({ on: true }, p, edits[p.id] || {}); });
  }
  function settings() { return Object.assign({ freeShip: 3500, notice: "" }, read("settings", {})); }
  function money(n) { return "NT$" + Number(n).toLocaleString("zh-TW"); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function push(key, item) { var list = read(key, []); list.unshift(item); write(key, list.slice(0, 50)); }
  return { PREFIX: PREFIX, read: read, write: write, reset: reset, products: products, settings: settings, money: money, esc: esc, push: push };
})();
