var S=HARU.settings(),money=HARU.money,esc=HARU.esc,SHOP=HARU.LABEL;
var PRODUCTS=HARU.products().filter(function(p){return p.on;});
var CAKES=PRODUCTS.filter(function(p){return p.category!==HARU.GIFT;});
var GIFTS=S.giftbox_on?PRODUCTS.filter(function(p){return p.category===HARU.GIFT;}):[];
var FREE_SHIP=S.free_home_over;
var cart={},pickQty={};
function $(id){return document.getElementById(id);}
function each(sel,fn){[].forEach.call(document.querySelectorAll(sel),fn);}
function byId(id){return PRODUCTS.filter(function(p){return p.id===id;})[0];}

/* 後台「運送與金流設定」「最新消息」「禮盒專區」的內容 */
each("[data-free]",function(el){el.textContent=money(FREE_SHIP);});
each("[data-free-box]",function(el){el.hidden=!FREE_SHIP;});
each("[data-addr]",function(el){el.textContent=S.pickup_address;});
each("[data-phone]",function(el){el.textContent=S.phone;});
each("[data-tel]",function(el){el.href="tel:"+S.phone.replace(/[^0-9+]/g,"");});
each("[data-line]",function(el){el.textContent=S.line_id;});
if(S.line_id!=="@032qtwgg")each('a[href="https://lin.ee/BEBlapP"]',function(el){el.href="https://line.me/R/ti/p/"+encodeURIComponent(S.line_id);});
if(S.email){$("mail").textContent=S.email;$("mailBox").hidden=false;}
if(S.news_on&&HARU.newsLines(S.news_items).length){$("news").innerHTML=HARU.news(S.news_items);$("news").hidden=false;}
if(GIFTS.length){
 $("giftTitle").textContent=S.giftbox_title;$("giftDesc").textContent=S.giftbox_desc;
 $("giftGrid").innerHTML=GIFTS.map(function(p){return HARU.card(p);}).join("");$("gifts").hidden=false;
}
$("prodGrid").innerHTML=CAKES.map(function(p){return HARU.card(p);}).join("");
$("fProduct").innerHTML=CAKES.map(function(p){
 return '<option value="'+p.id+'"'+(p.id==="plum"?" selected":"")+'>'+esc(p.name)+' '+money(p.price)+'／'+esc(p.spec)+(p.award?"（得獎款）":"")+'</option>';
}).join("");
function chosen(){return byId($("fProduct").value)||{name:"",price:0};}
document.addEventListener("click",function(e){
 var b=e.target.closest("[data-pick],[data-add]");if(!b)return;
 if(b.dataset.add)addToCart(b.dataset.add,b);else pick(b.dataset.pick,+b.dataset.d);
});
function pick(id,d){
 pickQty[id]=Math.max(1,Math.min(99,byId(id).stock,(pickQty[id]||1)+d));$("pick-"+id).textContent=pickQty[id];
}
function addToCart(id,btn){
 var p=byId(id),n=Math.min(pickQty[id]||1,p.stock-(cart[id]||0));
 if(n<1)return toast(p.name+"的庫存只有 "+p.stock+" 盒");
 fly(btn);
 cart[id]=(cart[id]||0)+n;
 toast("已加入 "+p.name+" × "+n+" 盒");
 renderCart();bump();
}
function setQty(id,d){cart[id]=Math.min(byId(id).stock,(cart[id]||0)+d);if(cart[id]<=0)delete cart[id];renderCart();}
function cartTotals(){
 var count=0,sub=0;
 PRODUCTS.forEach(function(p){var q=cart[p.id]||0;count+=q;sub+=q*p.price;});
 return {count:count,sub:sub};
}
function renderCart(){
 var t=cartTotals();
 var badge=$("cartCount");
 badge.hidden=t.count===0;
 badge.textContent=t.count;
 var remain=FREE_SHIP-t.sub;
 var html;
 $("shipProgress").hidden=!FREE_SHIP;
 if(t.sub===0){html="滿 <b>"+money(FREE_SHIP)+"</b> 免運費，挑幾盒送給重要的人吧。";}
 else if(remain>0){html="再買 <b>"+money(remain)+"</b> 就免運！";}
 else{html="🎉 已達免運門檻，宅配免運費！";}
 var pct=Math.min(100,Math.round(t.sub/FREE_SHIP*100));
 $("shipProgress").innerHTML=html+'<div class="bar"><i style="width:'+pct+'%"></i></div>';
 var items=PRODUCTS.filter(function(p){return cart[p.id];});
 if(!items.length){
   $("cartItems").innerHTML='<div class="empty-cart"><span class="big">🧺</span>購物車還是空的<br>先挑一盒得獎的梅子鳳梨酥吧</div>';
 }else{
   $("cartItems").innerHTML=items.map(function(p){
     var q=cart[p.id];
     return '<div class="cart-item"><img src="'+esc(p.img)+'" alt="">'
     +'<div style="flex:1"><h4>'+esc(p.name)+'</h4><div class="unit">'+money(p.price)+'／'+esc(p.spec)+'</div>'
     +'<div class="row"><span class="mini-stepper">'
     +'<button type="button" aria-label="減少" onclick="setQty(\''+p.id+'\',-1)">−</button><output>'+q+'</output>'
     +'<button type="button" aria-label="增加" onclick="setQty(\''+p.id+'\',1)">＋</button></span>'
     +'<span class="line-total">'+money(p.price*q)+'</span></div></div></div>';
   }).join("");
 }
 $("subTotal").textContent=money(t.sub);
 $("shipFee").textContent=t.sub===0?"—":(FREE_SHIP&&t.sub>=FREE_SHIP?"宅配免運":"下一步計算");
 $("grandTotal").textContent=money(t.sub);
 $("checkoutBtn").disabled=t.count===0;
 $("checkoutBtn").style.opacity=t.count===0?.45:1;
}
function openDrawer(){$("toast").classList.remove("show");$("drawer").classList.add("show");$("overlay").classList.add("show");}
function closeDrawer(){$("drawer").classList.remove("show");$("overlay").classList.remove("show");}
$("openCart").addEventListener("click",openDrawer);
$("closeCart").addEventListener("click",closeDrawer);
$("overlay").addEventListener("click",closeAll);
function closeModal(){$("modal").classList.remove("show");$("checkout").classList.remove("show");}
function closeAll(){closeDrawer();closeModal();}
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeAll();});
each(".modal",function(m){m.addEventListener("click",function(e){if(e.target===m)closeAll();});});

/* 結帳：選項與運費都來自後台設定 */
function coQuote(){
 var sub=cartTotals().sub,ship=$("coShip").value,pay=$("coPay").value;
 var fee=ship?HARU.shipFee(S,ship,sub):0,cod=pay==="cod"?S.cod_fee:0;
 return {sub:sub,ship:ship,pay:pay,fee:fee+cod,total:sub+fee+cod};
}
function coRefresh(e){
 var ship=$("coShip").value;
 if(!e||e.target.id==="coShip"){
  $("coPay").innerHTML=["transfer","cod","cash"].filter(function(k){return S["enable_"+k]&&(k!=="cod"||ship==="home")&&(k!=="cash"||ship!=="home");}).map(function(k){return '<option value="'+k+'">'+esc(k==="cash"?S.cash_label:SHOP.pay[k])+'</option>';}).join("");
  $("coDetailBox").hidden=ship==="pickup";$("coDetail").required=ship!=="pickup";$("coDetail").value="";
  $("coDetailLabel").textContent=ship==="711"?"7-11 門市":"收件地址";
  $("coDetail").placeholder=ship==="711"?"例：學士門市":"例：台中市北區○○路 1 號";
 }
 var q=coQuote(),ok=q.ship&&q.pay;
 $("coSum").innerHTML=ok?"<div><span>商品小計</span><span>"+money(q.sub)+"</span></div><div><span>運費與手續費（示範金額）</span><span>"+(q.fee?money(q.fee):"免費")+"</span></div><div><b>合計</b><b>"+money(q.total)+"</b></div>"+(ship==="pickup"?"<span>取貨地址："+esc(S.pickup_address)+"</span>":"<span>"+esc(S.ship_days)+"</span>"):"目前沒有可用的取貨或付款方式，請改用 LINE 訂購。";
 $("coSubmit").disabled=!ok;
}
$("coShip").innerHTML=["711","home","pickup"].filter(function(k){return S["enable_"+k];}).map(function(k){return '<option value="'+k+'"'+(k==="home"?" selected":"")+'>'+SHOP.ship[k]+'</option>';}).join("");
$("coForm").addEventListener("change",coRefresh);
$("checkoutBtn").addEventListener("click",function(){
 if(!cartTotals().count)return;
 closeDrawer();coRefresh();
 $("checkout").classList.add("show");$("overlay").classList.add("show");
});
each("[data-close]",function(b){b.addEventListener("click",function(){closeModal();openDrawer();});});
$("coForm").addEventListener("submit",function(e){
 e.preventDefault();
 var q=coQuote(),t=cartTotals(),now=Date.now();if(!t.count||!q.ship||!q.pay)return;
 var items=PRODUCTS.filter(function(p){return cart[p.id];}).map(function(p){return {id:p.id,name:p.name,spec:p.spec,qty:cart[p.id],price:p.price};});
 var order={id:"w"+now,no:HARU.orderNo("HB",now),source:"web",at:now,name:$("coName").value.trim(),line:"",phone:$("coPhone").value.trim(),ship:q.ship,detail:q.ship==="pickup"?"":$("coDetail").value.trim(),pay:q.pay,last5:"",items:items,sub:q.sub,fee:q.fee,total:q.total,status:"unpaid",track:"",note:$("coNote").value.trim(),memo:"",paidAt:0,fromSite:true};
 HARU.push("orders",order);HARU.moveStock(items,-1);
 items.forEach(function(i){byId(i.id).stock-=i.qty;});
 $("modalText").textContent="訂單 "+order.no+"，共 "+t.count+" 盒、"+money(q.total)+"。正式版會在這裡串接金流與宅配，店家即時收到通知。現在想真的訂購，歡迎用官方 LINE 聯絡春の麥方。";
 cart={};renderCart();closeModal();this.reset();
 $("modal").classList.add("show");
});
$("closeModal").addEventListener("click",closeAll);
var toastTimer;
function toast(msg){
 var el=$("toast");el.textContent=msg;el.classList.add("show");
 clearTimeout(toastTimer);
 toastTimer=setTimeout(function(){el.classList.remove("show");},2400);
}
var FAQS=[
 ["鳳梨酥可以保存多久？需要冷藏嗎？","常溫保存 30 天，不需要冷藏，送禮、備貨都方便。開封後建議盡快享用，風味最好。"],
 ["滿多少免運費？",(FREE_SHIP?"單筆訂單滿 "+money(FREE_SHIP)+" 即享免運。":"運費依取貨方式計算，結帳時會顯示。")+"企業大量訂購也適用，歡迎先填詢價表單由專人協助。"],
 ["哪一款最推薦送禮？","招牌「梅子鳳梨酥」榮獲 2026 臺灣百大糕餅伴手禮優質獎，是送禮首選；喜歡茶香可以選烏龍茶鳳梨酥，經典原味則是老少咸宜。"],
 ["可以到門市購買嗎？","可以，門市位於"+esc(S.pickup_address)+"，電話 "+esc(S.phone)+"，出發前建議先來電或用 LINE 確認庫存。"],
 ["企業大量訂購怎麼進行？","填寫本頁企業訂購表單，或直接透過官方 LINE "+esc(S.line_id)+" 聯繫，告知盒數與希望到貨日期，專人會回覆確認。"]
];
$("faqList").innerHTML=FAQS.map(function(f){
 return '<div class="faq-item"><button type="button" class="faq-q" aria-expanded="false" onclick="toggleFaq(this)">'
 +f[0]+'<span class="arr">▾</span></button><div class="faq-a"><div><p>'+f[1]+'</p></div></div></div>';
}).join("");
function toggleFaq(btn){
 var item=btn.parentElement,open=item.classList.toggle("open");
 btn.setAttribute("aria-expanded",open);
}
function updateEstimate(){
 var price=chosen().price;
 var qty=Math.max(0,parseInt($("fQty").value,10)||0);
 var total=price*qty;
 var ship=!FREE_SHIP?"運費由專人報價":total>=FREE_SHIP?"已達免運門檻 🎉":"距免運還差 "+money(FREE_SHIP-total);
 $("estimate").innerHTML="預估金額：<b>"+money(total)+"</b>（"+qty+" 盒）・"+ship+"<br><span style='color:var(--muted);font-size:13px'>大量訂購優惠與交期由專人聯繫確認，此為示範試算。</span>";
}
$("fProduct").addEventListener("change",updateEstimate);
$("fQty").addEventListener("input",updateEstimate);
updateEstimate();
$("corpForm").addEventListener("submit",function(e){
 e.preventDefault();
 var price=chosen().price;
 var qty=parseInt($("fQty").value,10)||0;
 var name=chosen().name;
 var msg=$("formMsg");
 msg.innerHTML="✅ <b>示範送出成功！</b><br>"+esc($("fCompany").value)+" 的 "+esc($("fName").value)+" 您好，已收到詢價："+esc(name)+" × "+qty+" 盒，預估 "+money(price*qty)+"。正式版會即時通知店家並寄確認信給您；現在想直接聯繫，歡迎加官方 LINE "+esc(S.line_id)+"。";
 msg.innerHTML+='<br><a href="admin.html#inquiries" style="color:inherit;font-weight:700">看這筆詢價出現在後台示意 →</a>';
 HARU.push("inquiries",{id:"Q"+Date.now().toString().slice(-6),at:Date.now(),company:$("fCompany").value,name:$("fName").value,phone:$("fPhone").value,date:$("fDate").value,product:name,qty:qty,price:price,note:$("fNote").value,status:"新詢價",fromSite:true});
 msg.classList.add("show");
 msg.scrollIntoView({behavior:"smooth",block:"center"});
});
renderCart();

/* ---- 輕量動畫 ---- */
var calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
function bump(){var b=$("cartCount");b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump");}
function fly(btn){
 if(calm||!btn||!btn.animate)return;
 var img=btn.closest(".prod").querySelector("img"),a=img.getBoundingClientRect(),b=$("openCart").getBoundingClientRect();
 var x=a.left+a.width/2-32,y=Math.max(90,a.top+a.height/2-32),dx=b.left+b.width/2-32-x,dy=b.top+b.height/2-32-y;
 var f=document.createElement("img");f.src=img.src;f.alt="";f.className="flyer";f.style.left=x+"px";f.style.top=y+"px";
 document.body.appendChild(f);
 f.animate([{transform:"scale(1)"},{transform:"translate("+dx*.5+"px,"+(dy*.5-70)+"px) scale(.8)",offset:.5},{transform:"translate("+dx+"px,"+dy+"px) scale(.2)",opacity:.3}],{duration:700,easing:"ease-in-out"}).onfinish=function(){f.remove();};
}
document.querySelectorAll(".sec-head,.prod,.award-pic,.award-list li,.story-pic,.story-grid>div:last-child,.corp-points li,.form-card,.step,.faq-item,.contact-btns,.contact-info").forEach(function(el){
 el.classList.add("rv");
 el.style.setProperty("--i",Math.min(4,[].indexOf.call(el.parentElement.children,el)));
});
if("IntersectionObserver" in window){
 var seen=new IntersectionObserver(function(es){es.forEach(function(e){
  if(!e.isIntersecting)return;
  e.target.classList.add("in");seen.unobserve(e.target);
  setTimeout(function(){e.target.classList.remove("rv","in");},1300); /* 還原成元件自己的 hover 轉場 */
 });},{threshold:.1,rootMargin:"0px 0px -5% 0px"});
 document.querySelectorAll(".rv").forEach(function(el){seen.observe(el);});
 var links=[].slice.call(document.querySelectorAll(".nav-links a"));
 var spy=new IntersectionObserver(function(es){es.forEach(function(e){
  if(e.isIntersecting)links.forEach(function(a){a.classList.toggle("on",a.hash==="#"+e.target.id);});
 });},{rootMargin:"-45% 0px -50% 0px"});
 document.querySelectorAll("main section").forEach(function(s){spy.observe(s);});
}else document.querySelectorAll(".rv").forEach(function(el){el.classList.remove("rv");});
var ticking=false;
function progress(){var m=document.documentElement.scrollHeight-innerHeight;$("scrollLine").style.transform="scaleX("+(m>0?scrollY/m:0)+")";ticking=false;}
addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(progress);}},{passive:true});
