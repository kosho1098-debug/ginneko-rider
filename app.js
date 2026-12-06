const KEY='ginneko-rider-v01';
let db=JSON.parse(localStorage.getItem(KEY)||'{"vehicles":[],"records":[],"expenses":[],"maintenance":[]}');

const $=id=>document.getElementById(id);
const yen=n=>'¥'+Math.round(n||0).toLocaleString('ja-JP');
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());

['rDate','eDate','mDate'].forEach(id=>$(id).value=today());

const panel=$('totalSales').closest('.panel');
const filter=document.createElement('div');
filter.innerHTML=`
<div class="grid">
<div><label>集計期間</label>
<select id="period">
<option value="all">全期間</option>
<option value="day">日別</option>
<option value="week">週間</option>
<option value="month">月間</option>
<option value="year">年間</option>
</select></div>
<div><label>基準日</label>
<input type="date" id="baseDate"></div>
</div>`;
panel.insertBefore(filter,panel.querySelector('.stats'));
$('baseDate').value=today();
$('period').onchange=render;
$('baseDate').onchange=render;

function inPeriod(date){
const p=$('period').value;
const b=$('baseDate').value||today();
if(p==='all')return true;
if(p==='day')return date===b;
if(p==='month')return date.slice(0,7)===b.slice(0,7);
if(p==='year')return date.slice(0,4)===b.slice(0,4);
if(p==='week'){
const d=new Date(b+'T00:00:00Z');
d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
const start=d.toISOString().slice(0,10);
d.setUTCDate(d.getUTCDate()+6);
return date>=start&&date<=d.toISOString().slice(0,10);
}
return true;
}

const forms={
vehicles:{tab:'vehicle',list:'vehicleList',fields:{name:'vName',cc:'vCc',memo:'vMemo'},numbers:['cc']},
records:{tab:'record',list:'recordList',fields:{vehicle:'rVehicle',date:'rDate',sales:'rSales',hours:'rHours',km:'rKm'},numbers:['sales','hours','km']},
expenses:{tab:'expense',list:'expenseList',fields:{vehicle:'eVehicle',date:'eDate',amount:'eAmount',category:'eCategory',memo:'eMemo'},numbers:['amount']},
maintenance:{tab:'maintenance',list:'maintenanceList',fields:{vehicle:'mVehicle',date:'mDate',odo:'mOdo',detail:'mDetail'},numbers:['odo']}
};

const editing={};

function save(){
localStorage.setItem(KEY,JSON.stringify(db));
render();
}

function esc(s){
return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function vehicleName(id){
return db.vehicles.find(v=>v.id===id)?.name||'車両不明';
}

function openTab(tab){
document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
['dashboard','vehicle','record','expense','maintenance','backup'].forEach(id=>$(id).classList.toggle('hidden',id!==tab));
}

function totals(id){
const r=db.records.filter(x=>(!id||x.vehicle===id)&&inPeriod(x.date));
const e=db.expenses.filter(x=>(!id||x.vehicle===id)&&inPeriod(x.date));
return {
sales:r.reduce((a,x)=>a+Number(x.sales||0),0),
hours:r.reduce((a,x)=>a+Number(x.hours||0),0),
km:r.reduce((a,x)=>a+Number(x.km||0),0),
expense:e.reduce((a,x)=>a+Number(x.amount||0),0)
};
}

function saveButton(type){
return $(forms[type].tab).querySelector('button');
}

const labels={
vehicles:'車両を登録',
records:'記録を保存',
expenses:'経費を保存',
maintenance:'整備履歴を保存'
};

function resetForm(type){
const f=forms[type];
delete editing[type];
Object.entries(f.fields).forEach(([key,id])=>{
if(key==='vehicle'||key==='category')return;
$(id).value=key==='date'?today():'';
});
saveButton(type).textContent=labels[type];
$('cancel-'+type).hidden=true;
}

function saveForm(type){
const f=forms[type];
const data={};

for(const [key,id] of Object.entries(f.fields)){
const value=$(id).value.trim();
if(f.numbers.includes(key)){
const n=Number(value);
if(!Number.isFinite(n)||n<0){
alert('数値を正しく入力してください');
return;
}
data[key]=n;
}else{
data[key]=value;
}
}

if(type==='vehicles'&&!data.name){
return alert('車両名を入力してください');
}

if(type!=='vehicles'){
if(!db.vehicles.some(v=>v.id===data.vehicle)){
return alert('車両を選択してください');
}
if(!data.date)return alert('日付を入力してください');
}

if(type==='maintenance'&&!data.detail){
return alert('整備内容を入力してください');
}

if(editing[type]){
const i=db[type].findIndex(x=>x.id===editing[type]);
if(i<0)return alert('対象の記録が見つかりません');
db[type][i]={...db[type][i],...data};
}else{
db[type].push({id:crypto.randomUUID(),...data});
}

resetForm(type);
save();
}

function addVehicle(){saveForm('vehicles')}
function addRecord(){saveForm('records')}
function addExpense(){saveForm('expenses')}
function addMaintenance(){saveForm('maintenance')}

function editItem(type,id){
const x=db[type].find(v=>v.id===id);
if(!x)return;
const f=forms[type];
editing[type]=id;
Object.entries(f.fields).forEach(([key,field])=>{
$(field).value=x[key]??'';
});
saveButton(type).textContent='変更を保存';
$('cancel-'+type).hidden=false;
openTab(f.tab);
$(f.tab).scrollIntoView({block:'start'});
}

function removeItem(type,id){
if(!confirm('この記録を削除しますか？'))return;
db[type]=db[type].filter(x=>x.id!==id);
if(editing[type]===id)resetForm(type);
save();
}

function removeVehicle(id){
if(!confirm('この車両と関連する記録を削除しますか？'))return;
db.vehicles=db.vehicles.filter(v=>v.id!==id);
['records','expenses','maintenance'].forEach(k=>{
db[k]=db[k].filter(x=>x.vehicle!==id);
});
Object.keys(forms).forEach(resetForm);
save();
}

function item(type,x,content){
const row=document.createElement('div');
row.className='item';
const info=document.createElement('span');
info.innerHTML=content;
const actions=document.createElement('div');
const edit=document.createElement('button');
edit.textContent='編集';
edit.onclick=()=>editItem(type,x.id);
const del=document.createElement('button');
del.textContent='削除';
del.className='danger';
del.onclick=()=>type==='vehicles'?removeVehicle(x.id):removeItem(type,x.id);
actions.append(edit,del);
row.append(info,actions);
$(forms[type].list).append(row);
}

function render(){
const t=totals();
$('totalSales').textContent=yen(t.sales);
$('totalExpense').textContent=yen(t.expense);
$('totalProfit').textContent=yen(t.sales-t.expense);
$('totalKm').textContent=t.km.toLocaleString('ja-JP')+' km';

$('vehicleSummary').innerHTML=db.vehicles.length?db.vehicles.map(v=>{
const x=totals(v.id);
return `<div class="item"><div><b>${esc(v.name)}</b><div class="muted">${x.km} km / 時給 ${yen(x.hours?x.sales/x.hours:0)}</div></div><div><b>${yen(x.sales-x.expense)}</b><div class="muted">売上 ${yen(x.sales)}・経費 ${yen(x.expense)}</div></div></div>`;
}).join(''):'車両を登録してください。';

['rVehicle','eVehicle','mVehicle'].forEach(id=>{
const el=$(id);
const old=el.value;
el.replaceChildren();
db.vehicles.forEach(v=>el.add(new Option(v.name,v.id)));
if(!db.vehicles.length)el.add(new Option('車両なし',''));
if(db.vehicles.some(v=>v.id===old))el.value=old;
});

Object.values(forms).forEach(f=>$(f.list).replaceChildren());

db.vehicles.forEach(v=>item('vehicles',v,
`<b>${esc(v.name)}</b><div class="muted">${esc(v.cc||'—')} cc ${esc(v.memo)}</div>`));

db.records.slice().reverse().forEach(x=>item('records',x,
`${esc(x.date)}・${yen(x.sales)}<div class="muted">${esc(vehicleName(x.vehicle))}</div><div class="muted">${esc(x.hours)}時間 / ${esc(x.km)}km</div>`));

db.expenses.slice().reverse().forEach(x=>item('expenses',x,
`${esc(x.date)}・${esc(x.category)} ${yen(x.amount)}<div class="muted">${esc(vehicleName(x.vehicle))}</div><div class="muted">${esc(x.memo)}</div>`));

db.maintenance.slice().reverse().forEach(x=>item('maintenance',x,
`${esc(x.date)}・${esc(x.detail)}<div class="muted">${esc(vehicleName(x.vehicle))} / ${esc(x.odo)} km</div>`));
renderEfficiency();

}

function downloadFile(content,name,type){
const blob=new Blob([content],{type});
const a=document.createElement('a');
a.href=URL.createObjectURL(blob);
a.download=name;
a.click();
setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}

function exportData(){
downloadFile(
JSON.stringify({version:1,exportedAt:new Date().toISOString(),data:db},null,2),
'ginneko-rider-backup-'+today()+'.json',
'application/json'
);
}

function importData(){
const f=$('restoreFile').files[0];
if(!f)return alert('ファイルを選択してください');
const r=new FileReader();
r.onload=()=>{
try{
const x=JSON.parse(r.result);
if(!x.data||!['vehicles','records','expenses','maintenance'].every(k=>Array.isArray(x.data[k])))throw Error();
if(!confirm('現在の記録をバックアップ内容で置き換えますか？'))return;
db=x.data;
Object.keys(forms).forEach(resetForm);
save();
alert('復元しました');
}catch(e){
alert('バックアップファイルを読み込めませんでした');
}
};
r.readAsText(f);
}

function csvCell(value){
let s=String(value??'');
if(typeof value==='string'&&/^[\s]*[=+\-@]/.test(s))s="'"+s;
return '"'+s.replace(/"/g,'""')+'"';
}

function exportCSV(){
const rows=[['種類','日付','車両','売上','経費','稼働時間','走行距離','総走行距離','分類','内容']];

db.records.filter(x=>inPeriod(x.date)).forEach(x=>{
rows.push(['売上',x.date,vehicleName(x.vehicle),x.sales,'',x.hours,x.km,'','','']);
});

db.expenses.filter(x=>inPeriod(x.date)).forEach(x=>{
rows.push(['経費',x.date,vehicleName(x.vehicle),'',x.amount,'','','',x.category,x.memo]);
});

db.maintenance.filter(x=>inPeriod(x.date)).forEach(x=>{
rows.push(['整備',x.date,vehicleName(x.vehicle),'','','','',x.odo,'',x.detail]);
});

const csv='\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
downloadFile(csv,'ginneko-rider-'+$('period').value+'-'+today()+'.csv','text/csv;charset=utf-8');
}

Object.keys(forms).forEach(type=>{
const cancel=document.createElement('button');
cancel.id='cancel-'+type;
cancel.className='secondary';
cancel.textContent='編集をキャンセル';
cancel.hidden=true;
cancel.onclick=()=>resetForm(type);
saveButton(type).after(cancel);
});

const csvButton=document.createElement('button');
csvButton.className='secondary';
csvButton.textContent='CSVファイルを書き出す';
csvButton.onclick=exportCSV;
$('backup').append(csvButton);

const csvNote=document.createElement('p');
csvNote.className='note';
csvNote.textContent='CSVは選択中の集計期間の売上・経費・整備記録を出力します。';
$('backup').append(csvNote);

document.querySelectorAll('[data-tab]').forEach(b=>{
b.addEventListener('click',()=>openTab(b.dataset.tab));
});

render();

// ===== GINNEKO RIDER 収支グラフ =====
const graphPanel = document.createElement('div');
graphPanel.className = 'panel';

graphPanel.innerHTML = `
<h2>収支グラフ</h2>
<label>対象車両</label>
<select id="graphVehicle"></select>
<div id="incomeGraph"></div>
`;

$('dashboard').append(graphPanel);

function renderIncomeGraph(){
  const select = $('graphVehicle');
  const old = select.value;

  select.replaceChildren();
  select.add(new Option('全車両',''));

  db.vehicles.forEach(v=>{
    select.add(new Option(v.name,v.id));
  });

  if(db.vehicles.some(v=>v.id===old)){
    select.value=old;
  }

  const t=totals(select.value);
  const profit=t.sales-t.expense;

  const max=Math.max(
    t.sales,t.expense,Math.abs(profit),1
  );

  const rows=[
    ['売上',t.sales,'#39ce85'],
    ['経費',t.expense,'#f06464'],
    ['利益',profit,
      profit>=0?'#ffd323':'#f06464']
  ];

  $('incomeGraph').innerHTML=rows.map(
    ([label,value,color])=>`
    <div style="margin:18px 0">
      <div style="
        display:flex;
        justify-content:space-between;
        margin-bottom:8px">
        <b>${label}</b>
        <b>${yen(value)}</b>
      </div>
      <div style="
        background:#30363d;
        height:24px;
        border-radius:6px;
        overflow:hidden">
        <div style="
          width:${Math.abs(value)/max*100}%;
          height:100%;
          background:${color};
          border-radius:6px">
        </div>
      </div>
    </div>
  `).join('');
}

$('graphVehicle').onchange=renderIncomeGraph;

const originalRender=render;

render=function(){
  originalRender();
  renderIncomeGraph();
};

$('period').onchange=render;
$('baseDate').onchange=render;

renderIncomeGraph();
// ===== 収支グラフここまで =====

// ===== 収支推移グラフ =====
const trendPanel=document.createElement('div');
trendPanel.className='panel';

trendPanel.innerHTML=`
<h2>収支推移グラフ</h2>
<label>表示単位</label>
<select id="trendMode">
<option value="month">月別（12か月）</option>
<option value="day">日別（30日間）</option>
</select>
<div style="display:flex;gap:12px;
flex-wrap:wrap;margin:16px 0">
<span style="color:#39ce85">● 売上</span>
<span style="color:#f06464">● 経費</span>
<span style="color:#ffd323">● 利益</span>
</div>
<div id="trendChart"
style="overflow-x:auto"></div>
<p class="note">
基準日・対象車両に連動します。
</p>
`;

graphPanel.after(trendPanel);

function renderTrend(){
  const mode=$('trendMode').value;
  const vehicle=$('graphVehicle').value;
  const base=$('baseDate').value||today();
  const count=mode==='day'?30:12;
  const rows=[];

  for(let i=count-1;i>=0;i--){
    const d=new Date(base+'T00:00:00Z');

    if(mode==='day'){
      d.setUTCDate(d.getUTCDate()-i);
    }else{
      d.setUTCDate(1);
      d.setUTCMonth(d.getUTCMonth()-i);
    }

    const key=d.toISOString().slice(
      0,mode==='day'?10:7
    );

    const sales=db.records.filter(x=>
      (!vehicle||x.vehicle===vehicle)&&
      x.date<=base&&x.date.startsWith(key)
    ).reduce((a,x)=>a+Number(x.sales||0),0);

    const expense=db.expenses.filter(x=>
      (!vehicle||x.vehicle===vehicle)&&
      x.date<=base&&x.date.startsWith(key)
    ).reduce((a,x)=>a+Number(x.amount||0),0);

    rows.push({
      key,sales,expense,
      profit:sales-expense
    });
  }

  const width=mode==='day'?900:600;
  const height=280;
  const left=85;
  const right=25;
  const top=20;
  const bottom=45;

  const max=Math.max(1,...rows.flatMap(
    r=>[r.sales,r.expense,r.profit]
  ));

  const min=Math.min(0,...rows.map(
    r=>r.profit
  ));

  const X=i=>left+i*(width-left-right)/(count-1);
  const Y=v=>top+(max-v)/(max-min)*
    (height-top-bottom);

  let svg=`<svg xmlns="http://www.w3.org/2000/svg"
  width="${width}" height="${height}"
  viewBox="0 0 ${width} ${height}">`;

  for(let i=0;i<=4;i++){
    const value=min+(max-min)*i/4;
    const y=Y(value);

    svg+=`<line x1="${left}" y1="${y}"
    x2="${width-right}" y2="${y}"
    stroke="#41464e"/>
    <text x="${left-7}" y="${y+4}"
    fill="#aaa" font-size="11"
    text-anchor="end">${yen(value)}</text>`;
  }

  svg+=`<line x1="${left}" y1="${Y(0)}"
  x2="${width-right}" y2="${Y(0)}"
  stroke="#888"/>`;

  rows.forEach((r,i)=>{
    if(mode==='day'&&i%3!==0&&i!==count-1)return;

    svg+=`<text x="${X(i)}"
    y="${height-15}"
    fill="#aaa" font-size="10"
    text-anchor="middle">
    ${r.key.slice(5)}
    </text>`;
  });

  const series=[
    ['sales','#39ce85','売上'],
    ['expense','#f06464','経費'],
    ['profit','#ffd323','利益']
  ];

  series.forEach(([key,color,label])=>{
    const points=rows.map(
      (r,i)=>X(i)+','+Y(r[key])
    ).join(' ');

    svg+=`<polyline points="${points}"
    fill="none" stroke="${color}"
    stroke-width="3"
    stroke-linejoin="round"/>`;

    rows.forEach((r,i)=>{
      svg+=`<circle cx="${X(i)}"
      cy="${Y(r[key])}" r="4"
      fill="${color}">
      <title>${r.key} ${label}
      ${yen(r[key])}</title>
      </circle>`;
    });
  });

  svg+='</svg>';
  $('trendChart').innerHTML=svg;
}

$('trendMode').onchange=renderTrend;

$('graphVehicle').addEventListener(
  'change',renderTrend
);

const renderBeforeTrend=render;

render=function(){
  renderBeforeTrend();
  renderTrend();
};

$('period').onchange=render;
$('baseDate').onchange=render;

renderTrend();
// ===== 収支推移グラフここまで =====

// ===== スマホ表示の修正 =====
const mobileGraphStyle=document.createElement('style');

mobileGraphStyle.textContent=`
#dashboard,
#dashboard .panel {
  min-width: 0;
  max-width: 100%;
  box-sizing: border-box;
}

#trendChart {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
  contain: inline-size;
  box-sizing: border-box;
}

#trendChart svg {
  display: block;
  max-width: none;
}
`;

document.head.appendChild(mobileGraphStyle);
// ===== スマホ表示の修正ここまで =====
// ===== 横幅修正 =====
const widthFixStyle=document.createElement('style');

widthFixStyle.textContent=`
main {
  width: 100%;
  grid-template-columns: minmax(0, 1fr);
}

main > * {
  min-width: 0;
}

.panel {
  min-width: 0;
  max-width: 100%;
}

.panel:has(svg) {
  min-width: 0;
  max-width: 100%;
  overflow-x: auto;
}
`;

document.head.appendChild(widthFixStyle);
// ===== 横幅修正ここまで =====

// ===== 経費内訳グラフ =====
function renderExpenseChart(){
  const select = $('graphVehicle');
  if(!select) return;

  let panel = $('expenseChartPanel');

  if(!panel){
    panel = document.createElement('div');
    panel.id = 'expenseChartPanel';
    panel.className = 'panel';
    panel.style.marginTop = '12px';
    select.closest('.panel').after(panel);
  }

  const categories = [
    'ガソリン',
    '消耗品',
    '修理',
    '保険・税金',
    'その他'
  ];

  const colors = [
    '#36c77c',
    '#ffd21a',
    '#ef6464',
    '#579cf5',
    '#a78bfa'
  ];

  const data = db.expenses.filter(x =>
    (!select.value ||
    x.vehicle === select.value) &&
    inPeriod(x.date)
  );

  const values = categories.map(c =>
    data.filter(x =>
      (categories.includes(x.category)
      ? x.category : 'その他') === c
    ).reduce((a,x)=>
      a+Number(x.amount||0),0)
  );

  const total = values.reduce((a,b)=>a+b,0);

  let start = 0;
  const parts = [];

  values.forEach((v,i)=>{
    if(v<=0 || total<=0) return;
    const end = start+v/total*100;
    parts.push(
      `${colors[i]} ${start}% ${end}%`
    );
    start = end;
  });

  const bg = parts.length
    ? `conic-gradient(${parts.join(',')})`
    : '#30343b';

  panel.innerHTML = `
    <h2>経費内訳</h2>
    <div style="
      width:180px;
      height:180px;
      margin:20px auto;
      border-radius:50%;
      background:${bg};
      display:grid;
      place-items:center;
    ">
      <div style="
        width:120px;
        height:120px;
        border-radius:50%;
        background:#171a1e;
        display:grid;
        place-content:center;
        text-align:center;
      ">
        <small>経費合計</small>
        <strong style="font-size:20px">
          ${yen(total)}
        </strong>
      </div>
    </div>
    ${categories.map((c,i)=>`
      <div style="
        display:flex;
        align-items:center;
        gap:8px;
        padding:8px 0;
      ">
        <span style="
          background:${colors[i]};
          width:12px;
          height:12px;
          border-radius:50%;
        "></span>
        <span>${c}</span>
        <strong style="margin-left:auto">
          ${yen(values[i])}
        </strong>
      </div>
    `).join('')}
  `;
}

const renderBeforeExpenseChart = render;

render = function(){
  renderBeforeExpenseChart();
  renderExpenseChart();
renderEfficiency();

};

$('period').onchange = render;
$('baseDate').onchange = render;

if($('graphVehicle')){
  $('graphVehicle').addEventListener(
    'change',renderExpenseChart
  );
}

renderExpenseChart();
// ===== 経費内訳グラフここまで =====

// ===== 稼働効率分析 START =====

function calculateEfficiency(id){
  const t = totals(id);
  const sales = Number(t.sales) || 0;
  const expense = Number(t.expense) || 0;
  const hours = Number(t.hours) || 0;
  const km = Number(t.km) || 0;
  const profit = sales - expense;

  return {
    salesPerHour: hours > 0 ? sales / hours : 0,
    profitPerHour: hours > 0 ? profit / hours : 0,
    salesPerKm: km > 0 ? sales / km : 0,
    profitPerKm: km > 0 ? profit / km : 0,
    profitRate: sales > 0 ? profit / sales * 100 : 0,
    expenseRate: sales > 0 ? expense / sales * 100 : 0
  };
}

// ===== 稼働効率分析 END =====

// ===== 稼働効率表示 START =====

function renderEfficiency(){
  const host = $('dashboard');
  if(!host) return;

  let panel = $('efficiencyPanel');

  if(!panel){
    panel = document.createElement('div');
    panel.id = 'efficiencyPanel';
    panel.className = 'card';
    panel.style.marginTop = '16px';
    host.appendChild(panel);
  }

  const v = calculateEfficiency();

  const yen = n =>
    Math.round(n).toLocaleString('ja-JP') + '円';

  panel.innerHTML = `
    <h3>📊 稼働効率分析</h3>
    <p>全車両合計</p>
    <p>時間あたり売上：${yen(v.salesPerHour)}</p>
    <p>時間あたり利益：${yen(v.profitPerHour)}</p>
    <p>1kmあたり売上：${yen(v.salesPerKm)}</p>
    <p>1kmあたり利益：${yen(v.profitPerKm)}</p>
    <p>利益率：${v.profitRate.toFixed(1)}%</p>
    <p>経費率：${v.expenseRate.toFixed(1)}%</p>
  `;
}

renderEfficiency();

// ===== 稼働効率表示 END =====
