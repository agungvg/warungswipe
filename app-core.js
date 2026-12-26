/* WarungSwipe core logic — pure, testable in Node and browser (UMD). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.WarungCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var MENU = [
    { id:"nasi-campur", name:"Nasi Campur Bali", stall:"Warung Bu Sari", pricePi:0.85, kcal:640, tag:"Best seller", emoji:"🍛", hue:"#c0392b", desc:"Rice, ayam betutu, sambal matah, egg, lawar." },
    { id:"sate-ayam", name:"Sate Ayam Madura", stall:"Sate Pak Haji", pricePi:0.70, kcal:520, tag:"Grilled to order", emoji:"🍢", hue:"#b9770e", desc:"10 skewers, peanut sauce, lontong, shallots." },
    { id:"bakso", name:"Bakso Sapi Komplit", stall:"Bakso Mantap", pricePi:0.55, kcal:480, tag:"Rainy-day hero", emoji:"🍜", hue:"#117a65", desc:"Beef balls, noodles, broth, sambal on side." },
    { id:"gado-gado", name:"Gado-Gado Jakarta", stall:"Dapur Nenek", pricePi:0.60, kcal:430, tag:"Veggie", emoji:"🥗", hue:"#1e8449", desc:"Blanched veg, tofu, egg, peanut dressing." },
    { id:"rendang", name:"Nasi Rendang Padang", stall:"RM Sederhana Rasa", pricePi:1.10, kcal:780, tag:"Slow-cooked 6h", emoji:"🍚", hue:"#7d3c0a", desc:"Beef rendang, cassava leaves, sambal ijo." },
    { id:"mie-goreng", name:"Mie Goreng Jawa", stall:"Bakmi Pakde", pricePi:0.65, kcal:610, tag:"Wok hei", emoji:"🍝", hue:"#935116", desc:"Charred noodles, chicken, cabbage, crackers." },
    { id:"ayam-geprek", name:"Ayam Geprek Sambal Bawang", stall:"Geprek Juara", pricePi:0.75, kcal:690, tag:"Spice level 5", emoji:"🍗", hue:"#922b21", desc:"Smashed crispy chicken, raw chili garlic." },
    { id:"soto-ayam", name:"Soto Ayam Lamongan", stall:"Soto Cak Budi", pricePi:0.50, kcal:390, tag:"Light + warm", emoji:"🍲", hue:"#b7950b", desc:"Turmeric broth, shredded chicken, koya." },
    { id:"es-teh", name:"Es Teh Manis Jumbo", stall:"Warung Bu Sari", pricePi:0.12, kcal:120, tag:"Add-on", emoji:"🧋", hue:"#6e5100", desc:"Sweet iced tea, the warung classic." },
    { id:"pisang-goreng", name:"Pisang Goreng Keju", stall:"Gorengan Sore", pricePi:0.25, kcal:340, tag:"Snack", emoji:"🍌", hue:"#9a7d0a", desc:"Fried banana, cheese, condensed milk." },
    { id:"nasi-uduk", name:"Nasi Uduk Betawi", stall:"Uduk Mpok Ani", pricePi:0.80, kcal:660, tag:"Breakfast", emoji:"🍙", hue:"#145a32", desc:"Coconut rice, semur, bihun, sambal kacang." },
    { id:"bubur-ayam", name:"Bubur Ayam Cirebon", stall:"Bubur Pagi Hari", pricePi:0.45, kcal:360, tag:"Morning", emoji:"🥣", hue:"#7e5109", desc:"Chicken congee, cakwe, crackers, soy egg." }
  ];
  function roundPi(n){ return Math.round(n*100)/100; }
  function cartTotal(items){ return roundPi(items.reduce(function(s,i){return s+i.pricePi*(i.qty||1);},0)); }
  function swipeDecision(dx, threshold){
    threshold = threshold || 110;
    if (dx >= threshold) return "add";
    if (dx <= -threshold) return "skip";
    return "snapback";
  }
  function addToTray(tray, dish){
    var next = tray.map(function(i){return Object.assign({},i);});
    var found = next.filter(function(i){return i.id===dish.id;})[0];
    if (found) found.qty += 1;
    else next.push({id:dish.id,name:dish.name,stall:dish.stall,pricePi:dish.pricePi,qty:1});
    return next;
  }
  /* Streak: pure date logic. lastDate/today are YYYY-MM-DD strings. */
  function nextStreak(state, today){
    if (!state || !state.lastDate) return {count:1,lastDate:today,changed:true};
    if (state.lastDate === today) return {count:state.count,lastDate:today,changed:false};
    var prev = new Date(state.lastDate+"T00:00:00Z"), cur = new Date(today+"T00:00:00Z");
    var diffDays = Math.round((cur-prev)/86400000);
    if (diffDays === 1) return {count:state.count+1,lastDate:today,changed:true};
    return {count:1,lastDate:today,changed:true};
  }
  function questProgress(swipesToday, goal){ goal=goal||5; return {done:Math.min(swipesToday,goal),goal:goal,complete:swipesToday>=goal}; }
  function formatPi(n){ return roundPi(n).toFixed(2)+" Pi"; }
  return {MENU:MENU,cartTotal:cartTotal,swipeDecision:swipeDecision,addToTray:addToTray,nextStreak:nextStreak,questProgress:questProgress,formatPi:formatPi,roundPi:roundPi};
});
