/* Dashboard behavior: tabs, weekly drilldown, and the daily trend chart.
   Reads sample data from js/data.js (global DT). Requires Chart.js 4.4.1 (js/vendor/chart.umd.js). */

// tabs (hash routed: #phase1, #scorecard, #agenda)
var VIEWS=['phase1','scorecard','agenda'];
function show(v){
  if(VIEWS.indexOf(v)<0) v='phase1';
  VIEWS.forEach(function(n){document.getElementById('v-'+n).classList.toggle('active',n===v);});
  document.querySelectorAll('.ptab').forEach(function(b){b.classList.toggle('active',b.dataset.view===v);});
  if(v==='phase1'&&chart){chart.resize();}
}
var chart=null;
document.querySelectorAll('[data-view]').forEach(function(b){b.addEventListener('click',function(){
  show(b.dataset.view); window.scrollTo(0,0);
  try{history.replaceState(null,'','#'+b.dataset.view);}catch(e){}
});});
window.addEventListener('hashchange',function(){show(location.hash.slice(1));});

// weekly drilldown
function setWeek(tr,open){tr.setAttribute('aria-expanded',open?'true':'false');
  document.querySelectorAll('tr.dd[data-w="'+tr.dataset.w+'"]').forEach(function(r){r.hidden=!open;});}
document.querySelectorAll('tr.wk').forEach(function(tr){
  function t(){setWeek(tr,tr.getAttribute('aria-expanded')!=='true');}
  tr.addEventListener('click',t); tr.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();t();}});});
var allOpen=false;
document.getElementById('ddAll').addEventListener('click',function(){allOpen=!allOpen;
  document.querySelectorAll('tr.wk').forEach(function(tr){setWeek(tr,allOpen);});
  this.textContent=allOpen?'Collapse all projects':'Expand all projects';});

// daily trend chart. CPS = spend / subscription starts. cpp = cost per paid subscriber, the secondary view.
function grad(a,b){return function(c){var ch=c.chart,ar=ch.chartArea;if(!ar){return a;}var g=ch.ctx.createLinearGradient(ar.left,0,ar.right,0);g.addColorStop(0,a);g.addColorStop(1,b);return g;};}
var mode='cpa',plat='all';function cur(){return DT.plat[plat];}
var goodZone={id:'goodZone',beforeDatasetsDraw:function(ch){var ar=ch.chartArea,ctx=ch.ctx,isCpa=mode==='cpa';
  var y0=ch.scales[isCpa?'yCpa':'yCpp'].getPixelForValue(isCpa?cur().avgCpa:cur().avgCpp);
  ctx.save();ctx.fillStyle='rgba(52,209,122,.07)';ctx.fillRect(ar.left,y0,ar.right-ar.left,ar.bottom-y0);
  ctx.fillStyle='rgba(52,209,122,.6)';ctx.font='600 10px -apple-system, BlinkMacSystemFont, sans-serif';ctx.textAlign='right';ctx.textBaseline='bottom';
  ctx.fillText(isCpa?'Better: CPS below average':'Better: cost per paid subscriber below average',ar.right-6,ar.bottom-4);ctx.restore();}};
// week labels under the date axis: a bracket and "WEEK n" for each 7-day span
var weekLbl={id:'weekLbl',afterDraw:function(ch){var x=ch.scales.x,ctx=ch.ctx,n=DT.labels.length,y=x.bottom+10;ctx.save();
  ctx.font='700 10px Inter, system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='top';
  for(var w=0;w*7<n;w++){var i0=w*7,i1=Math.min(i0+6,n-1),step=x.getPixelForValue(1)-x.getPixelForValue(0);
    var x0=x.getPixelForValue(i0)-step/2+4,x1=x.getPixelForValue(i1)+step/2-4;
    x0=Math.max(x0,ch.chartArea.left);x1=Math.min(x1,ch.chartArea.right);
    ctx.strokeStyle='rgba(255,255,255,0.28)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,y-4);ctx.lineTo(x0,y);ctx.lineTo(x1,y);ctx.lineTo(x1,y-4);ctx.stroke();
    ctx.fillStyle='#e6e7ea';ctx.fillText('WEEK '+(w+1),(x0+x1)/2,y+6);}
  ctx.restore();}};
var bands={id:'bands',afterDatasetsDraw:function(ch){var ar=ch.chartArea,ctx=ch.ctx,x=ch.scales.x;ctx.save();
  ctx.font='600 10px -apple-system, BlinkMacSystemFont, sans-serif';ctx.textBaseline='top';
  DT.bands.forEach(function(b,i){var x0=i===0?ar.left:(x.getPixelForValue(b[0]-1)+x.getPixelForValue(b[0]))/2;
    if(i>0){ctx.strokeStyle='rgba(255,255,255,.16)';ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(x0,ar.top);ctx.lineTo(x0,ar.bottom);ctx.stroke();}
    ctx.fillStyle='rgba(176,179,187,.9)';ctx.textAlign='left';ctx.fillText(b[2],x0+6,ar.top+2);});
  if(mode==='cpa'){var yg=ch.scales.yCpa.getPixelForValue(DT.target);ctx.fillStyle='#64d2ff';ctx.font='700 11px -apple-system, BlinkMacSystemFont, sans-serif';ctx.textAlign='right';ctx.textBaseline='bottom';ctx.fillText('Goal $'+DT.target,ar.right-6,yg-4);}
  ctx.restore();}};
function setTitle(){var P=cur(),c=mode==='cpa',w=c?P.wk.cpa:P.wk.cpp,sel=document.getElementById('wowSel'),keep=+sel.value,opts=[];
  for(var i=4;i>=1;i--){if(w[i]!==null&&w[i-1]!==null){opts.push(i);}}
  if(opts.indexOf(keep)<0||sel.dataset.auto!=='0'){keep=opts[0];}
  sel.innerHTML=opts.map(function(i){return '<option value="'+i+'"'+(i===keep?' selected':'')+'>'+DT.weeks[i]+' vs. '+DT.weeks[i-1]+'</option>';}).join('');
  var d=(w[keep]/w[keep-1]-1)*100,dn=d<0;
  document.getElementById('wowT').innerHTML=(c?'Cost per sub':'Cost per paid sub')+(dn?' improved':' increased')+' <span class="'+(dn?'good':'bad')+'"><span class="arw">'+(dn?'▼':'▲')+'</span>'+Math.abs(d).toFixed(1)+'%</span> WoW';}
document.getElementById('wowSel').addEventListener('change',function(){this.dataset.auto='0';setTitle();});
function setMode(m){mode=m;var isCpa=m==='cpa';
  setTitle();
  document.querySelectorAll('.dt-btn').forEach(function(b){b.setAttribute('aria-selected',b.dataset.m===m?'true':'false');});
  document.querySelectorAll('.dt-k').forEach(function(k){k.style.display=k.dataset.m===m?'inline-flex':'none';});
  if(!chart){return;}
  chart.data.datasets.forEach(function(d){if(d.yAxisID==='yCpa'){d.hidden=!isCpa;}if(d.yAxisID==='yCpp'){d.hidden=isCpa;}});
  chart.options.scales.yCpa.display=isCpa;chart.options.scales.yCpp.display=!isCpa;chart.update();}
document.querySelectorAll('.dt-btn').forEach(function(b){b.addEventListener('click',function(){setMode(b.dataset.m);});});
function money(v){return '$'+Math.round(v).toLocaleString('en-US');}
function tops(P){var nn=function(v){return v!==null;},a=Math.max.apply(null,P.cpa.filter(nn)),p=Math.max.apply(null,P.cpp.filter(nn));
  var ta=Math.max(100,Math.ceil(a/25)*25);if(ta>200){ta=Math.ceil(a/50)*50;}var tp=Math.max(200,Math.ceil(p/50)*50);return {a:ta,as:ta>200?50:25,p:tp,ps:tp>200?50:25};}
function build(){
  var el=document.getElementById('chartDayTrend'); if(!el||!window.Chart){return;}
  var g1=grad('#7c9cff','#b98cff'),g2=grad('#64d2ff','#30c8b4'),flat=function(v){return DT.labels.map(function(){return v;});},P=cur(),T=tops(P);
  var goalTick={color:function(c){return c.tick&&c.tick.value===DT.target?'#64d2ff':'#30c8b4';},font:function(c){return {weight:c.tick&&c.tick.value===DT.target?'700':'400'};},stepSize:T.as,callback:function(v){return '$'+v;}};
  chart=new Chart(el,{type:'line',data:{labels:DT.labels,datasets:[
    {label:'CPS',data:P.cpa,yAxisID:'yCpa',borderColor:g2,backgroundColor:g2,pointBackgroundColor:g2,pointBorderColor:g2,borderWidth:2.5,pointRadius:2.5,tension:.3},
    {label:'Cost per paid subscriber',data:P.cpp,yAxisID:'yCpp',hidden:true,borderColor:g1,backgroundColor:g1,pointBackgroundColor:g1,pointBorderColor:g1,borderWidth:2.5,pointRadius:2.5,tension:.3},
    {label:'Flight avg CPS',data:flat(P.avgCpa),yAxisID:'yCpa',borderColor:'rgba(243,244,247,.75)',borderWidth:1.5,pointRadius:0,pointHoverRadius:0},
    {label:'Flight avg cost per paid subscriber',data:flat(P.avgCpp),yAxisID:'yCpp',hidden:true,borderColor:'rgba(243,244,247,.75)',borderWidth:1.5,pointRadius:0,pointHoverRadius:0},
    {label:'Goal CPS',data:flat(DT.target),yAxisID:'yCpa',borderColor:'#64d2ff',borderDash:[6,4],borderWidth:2,pointRadius:0,pointHoverRadius:0},
    {label:'Spend',data:P.spend,yAxisID:'ySpend',borderColor:'#7c9cff',backgroundColor:'#7c9cff',borderWidth:2,borderDash:[5,4],pointRadius:2,tension:.3,fill:false}]},
   options:{responsive:true,maintainAspectRatio:false,animation:{duration:350},interaction:{mode:'index',intersect:false},layout:{padding:{top:6,bottom:30}},
    plugins:{legend:{display:false},tooltip:{callbacks:{
      title:function(it){var i=it[0].dataIndex;return DT.labels[i]+' ('+DT.dow[i]+')';},
      label:function(c){if(c.dataset.label.indexOf('avg')>=0||c.dataset.label==='Goal CPS'){return null;}
        if(c.parsed.y===null){return null;} return c.dataset.label+': '+(c.dataset.yAxisID==='ySpend'?money(c.parsed.y):'$'+c.parsed.y.toFixed(2));},
      afterBody:function(it){var i=it[0].dataIndex,out=[];if(plat==='all')Object.keys(DT.split).forEach(function(k){if(DT.split[k][i]>0){out.push(k+': '+money(DT.split[k][i]));}});
        if(mode==='cpp'&&cur().cpp[i]===null&&cur().spend[i]!==null){out.push('Cost per paid subscriber: cohort still in trial');} return out;}}}},
    scales:{x:{grid:{display:false},ticks:{color:'#b0b3bb',maxRotation:0,autoSkip:true,maxTicksLimit:12}},
     ySpend:{position:'right',beginAtZero:true,grid:{display:false},title:{display:true,text:'Spend ($K)',color:'#7c9cff'},ticks:{color:'#7c9cff',callback:function(v){return '$'+(v/1000)+'K';}}},
     yCpa:{position:'left',beginAtZero:true,max:T.a,grid:{color:'rgba(255,255,255,0.05)'},title:{display:true,text:'CPS ($)',color:'#30c8b4'},ticks:goalTick},
     yCpp:{position:'left',display:false,beginAtZero:true,max:T.p,grid:{color:'rgba(255,255,255,0.05)'},title:{display:true,text:'Cost per paid subscriber ($)',color:'#b98cff'},ticks:{color:'#b98cff',stepSize:T.ps,callback:function(v){return '$'+v;}}}}},
   plugins:[goodZone,bands,weekLbl]});
}
function setPlat(k){plat=k;var P=cur(),flat=function(v){return DT.labels.map(function(){return v;});},d=chart.data.datasets,T=tops(P),sc=chart.options.scales;
  d[0].data=P.cpa;d[1].data=P.cpp;d[2].data=flat(P.avgCpa);d[3].data=flat(P.avgCpp);d[5].data=P.spend;
  sc.yCpa.max=T.a;sc.yCpa.ticks.stepSize=T.as;sc.yCpp.max=T.p;sc.yCpp.ticks.stepSize=T.ps;
  document.querySelectorAll('.pf-btn').forEach(function(b){b.setAttribute('aria-selected',b.dataset.p===k?'true':'false');});
  document.getElementById('lgCpa').textContent='$'+P.avgCpa.toFixed(2);document.getElementById('lgCpp').textContent='$'+P.avgCpp.toFixed(2);
  document.getElementById('lgScope').textContent=P.label;setTitle();
  document.getElementById('pfNote').textContent=P.trail?'Shown as a '+P.trail+'-day trailing figure because daily volume is low.':'';
  chart.update();}
document.querySelectorAll('.pf-btn').forEach(function(b){b.addEventListener('click',function(){setPlat(b.dataset.p);});});
// daily performance table: one row per day, a subtotal per week, and a total
function buildDaily(){var tb=document.getElementById('dailyBody');if(!tb)return;
  var n=DT.labels.length,mxS=Math.max.apply(null,DT.spend),subs=DT.spend.map(function(s,i){return Math.round(s/DT.cpa[i]);}),mxU=Math.max.apply(null,subs);
  var paid=DT.spend.map(function(s,i){return DT.cpp[i]==null?null:Math.round(s/DT.cpp[i]);});
  var usd=function(v,d){return '$'+v.toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0});},num=function(v){return v.toLocaleString('en-US');};
  var tick=function(c){return c<=DT.target*0.8?'t-g':(c<=DT.target?'t-y':'t-r');};
  var vs=function(c){var p=(c-DT.avgCpa)/DT.avgCpa*100,up=p>0;return '<span class="'+(up?'bad':'good')+'"><span class="arw">'+(up?'&#x25B2;':'&#x25BC;')+'</span>'+(up?'+':'&minus;')+Math.abs(p).toFixed(0)+'%</span>';};
  var bar=function(v,m,cls){return '<span class="dbar"><i class="'+cls+'" style="width:'+(v/m*100).toFixed(1)+'%"></i></span>';};
  var pend='<span class="dim">Pending</span>',h='',T={s:0,u:0,p:0,ps:0,x:0};
  // Pro has no trial, so a Pro purchase is paid on the day it happens, even in a week whose Plus trials are still open
  var proOnly=function(v){return num(v)+' <span class="dim">Pro</span>';},pro=DT.pro||[];
  for(var w=0;w*7<n;w++){var a=w*7,b=Math.min(a+7,n),W={s:0,u:0,p:0,ps:0,x:0};
    for(var i=a;i<b;i++){var c=DT.spend[i]/subs[i];W.s+=DT.spend[i];W.u+=subs[i];if(paid[i]!=null){W.p+=paid[i];W.ps+=DT.spend[i];}else{W.x+=(pro[i]||0);}
      h+='<tr><td class="lead">'+DT.dow[i]+' '+DT.labels[i]+'</td><td>'+usd(DT.spend[i])+bar(DT.spend[i],mxS,'b-s')+'</td><td>'+num(subs[i])+bar(subs[i],mxU,'b-u')+'</td>'+
         '<td><span class="tk '+tick(c)+'"></span>'+usd(c,2)+'</td><td>'+vs(c)+'</td><td>'+(paid[i]==null?(pro.length?proOnly(pro[i]||0):pend):num(paid[i]))+'</td><td>'+(paid[i]==null?pend:usd(DT.cpp[i],2))+'</td></tr>';}
    var d=b-a,wc=W.s/W.u;T.s+=W.s;T.u+=W.u;T.p+=W.p;T.ps+=W.ps;T.x+=W.x;
    h+='<tr class="wsub"><td class="lead">Week '+(w+1)+' subtotal<small>'+DT.labels[a]+' to '+DT.labels[b-1]+' &middot; '+d+' days</small></td><td>'+usd(W.s)+'<small>'+usd(Math.round(W.s/d))+'/day</small></td><td>'+num(W.u)+'<small>'+num(Math.round(W.u/d))+'/day</small></td>'+
       '<td><span class="tk '+tick(wc)+'"></span>'+usd(wc,2)+'</td><td>'+vs(wc)+'</td><td>'+(W.p?num(W.p):(W.x?proOnly(W.x):pend))+'</td><td>'+(W.p?usd(W.ps/W.p,2):pend)+'</td></tr>';}
  h+='<tr class="total"><td class="lead">Total</td><td>'+usd(T.s)+'</td><td>'+num(T.u)+'</td><td>'+usd(T.s/T.u,2)+'</td><td></td><td>'+num(T.p+T.x)+'</td><td>'+usd(T.ps/T.p,2)+'</td></tr>';
  tb.innerHTML=h;}
buildDaily();
build();
show(location.hash.slice(1));
