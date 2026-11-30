const KEY='ginneko-rider-v01';
let db=JSON.parse(localStorage.getItem(KEY)||'{"vehicles":[],"records":[],"expenses":[],"maintenance":[]}');
const yen=n=>'¥'+Math.round(n||0).toLocaleString('ja-JP');
const today=()=>new Date().toISOString().slice(0,10);
['rDate','eDate','mDate'].forEach(id=>document.getElementById(id).value=today());
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function addVehicle(){let name=vName.value.trim();if(!name)return alert('車両名を入力してください');db.vehicles.push({id:crypto.randomUUID(),name,cc:+vCc.value||0,memo:vMemo.value});vName.value=vCc.value=vMemo.value='';save()}
function addRecord(){if(!rVehicle.value)return alert('先に車両を登録してください');db.records.push({id:crypto.randomUUID(),vehicle:rVehicle.value,date:rDate.value,sales:+rSales.value||0,hours:+rHours.value||0,km:+rKm.value||0});rSales.value=rHours.value=rKm.value='';save()}
function addExpense(){if(!eVehicle.value)return alert('先に車両を登録してください');db.expenses.push({id:crypto.randomUUID(),vehicle:eVehicle.value,date:eDate.value,amount:+eAmount.value||0,category:eCategory.value,memo:eMemo.value});eAmount.value=eMemo.value='';save()}
function addMaintenance(){if(!mVehicle.value)return alert('先に車両を登録してください');db.maintenance.push({id:crypto.randomUUID(),vehicle:mVehicle.value,date:mDate.value,odo:+mOdo.value||0,detail:mDetail.value});mOdo.value=mDetail.value='';save()}
function removeItem(type,id){if(confirm('この記録を削除しますか？')){db[type]=db[type].filter(x=>x.id!==id);save()}}
function totals(id){let r=db.records.filter(x=>!id||x.vehicle===id),e=db.expenses.filter(x=>!id||x.vehicle===id);return {sales:r.reduce((a,x)=>a+x.sales,0),hours:r.reduce((a,x)=>a+x.hours,0),km:r.reduce((a,x)=>a+x.km,0),expense:e.reduce((a,x)=>a+x.amount,0)}}
function render(){let t=totals();totalSales.textContent=yen(t.sales);totalExpense.textContent=yen(t.expense);totalProfit.textContent=yen(t.sales-t.expense);totalKm.textContent=t.km.toLocaleString('ja-JP')+' km';
vehicleSummary.innerHTML=db.vehicles.length?db.vehicles.map(v=>{let x=totals(v.id);return `<div class="item"><div><b>${esc(v.name)}</b><div class="muted">${x.km} km / 時給 ${yen(x.hours?x.sales/x.hours:0)}</div></div><div><b>${yen(x.sales-x.expense)}</b><div class="muted">売上 ${yen(x.sales)}・経費 ${yen(x.expense)}</div></div></div>`}).join(''):'車両を登録してください。';
let opts=db.vehicles.map(v=>`<option value="${v.id}">${esc(v.name)}</option>`).join('');['rVehicle','eVehicle','mVehicle'].forEach(id=>document.getElementById(id).innerHTML=opts||'<option value="">車両なし</option>');
vehicleList.innerHTML=db.vehicles.map(v=>`<div class="item"><span><b>${esc(v.name)}</b><div class="muted">${v.cc||'—'} cc ${esc(v.memo||'')}</div></span><button class="danger" onclick="removeVehicle('${v.id}')">削除</button></div>`).join('');
recordList.innerHTML=db.records.slice().reverse().map(x=>`<div class="item"><span>${x.date}・${yen(x.sales)}<div class="muted">${x.hours}時間 / ${x.km}km</div></span><button class="danger" onclick="removeItem('records','${x.id}')">削除</button></div>`).join('');
expenseList.innerHTML=db.expenses.slice().reverse().map(x=>`<div class="item"><span>${x.date}・${esc(x.category)} ${yen(x.amount)}<div class="muted">${esc(x.memo||'')}</div></span><button class="danger" onclick="removeItem('expenses','${x.id}')">削除</button></div>`).join('');
maintenanceList.innerHTML=db.maintenance.slice().reverse().map(x=>`<div class="item"><span>${x.date}・${esc(x.detail)}<div class="muted">${x.odo} km</div></span><button class="danger" onclick="removeItem('maintenance','${x.id}')">削除</button></div>`).join('');
}
function removeVehicle(id){if(!confirm('この車両と関連する売上・経費・整備記録を削除しますか？'))return;db.vehicles=db.vehicles.filter(v=>v.id!==id);['records','expenses','maintenance'].forEach(k=>db[k]=db[k].filter(x=>x.vehicle!==id));save()}
function exportData(){let blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),data:db},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='ginneko-rider-backup-'+today()+'.json';a.click();URL.revokeObjectURL(a.href)}
function importData(){let f=restoreFile.files[0];if(!f)return alert('ファイルを選択してください');let r=new FileReader();r.onload=()=>{try{let x=JSON.parse(r.result);if(!x.data||!Array.isArray(x.data.vehicles))throw Error();if(!confirm('現在の記録をバックアップ内容で置き換えますか？'))return;db=x.data;save();alert('復元しました')}catch(e){alert('バックアップファイルを読み込めませんでした')}};r.readAsText(f)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));['dashboard','vehicle','record','expense','maintenance','backup'].forEach(id=>document.getElementById(id).classList.toggle('hidden',id!==b.dataset.tab))}));
render();JavaScript

const KEY='ginneko-rider-v01';
let db=JSON.parse(localStorage.getItem(KEY)||'{"vehicles":[],"records":[],"expenses":[],"maintenance":[]}');

const yen=n=>'¥'+Math.round(n||0).toLocaleString('ja-JP');
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date());

['rDate','eDate','mDate'].forEach(id=>document.getElementById(id).value=today());

const panel=document.getElementById('totalSales').closest('.panel');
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
document.getElementById('baseDate').value=today();
document.getElementById('period').onchange=render;
document.getElementById('baseDate').onchange=render;

function inPeriod(date){
const p=document.getElementById('period').value;
const b=document.getElementById('baseDate').value||today();
if(p==='all')return true;
if(p==='day')return date===b;
if(p==='month')return date.slice(0,7)===b.slice(0,7);
if(p==='year')return date.slice(0,4)===b.slice(0,4);
if(p==='week'){
const d=new Date(b+'T00:00:00Z');
d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
const start=d.toISOString().slice(0,10);
d.setUTCDate(d.getUTCDate()+6);
const end=d.toISOString().slice(0,10);
return date>=start&&date<=end;
}
return true;
}

function save(){
localStorage.setItem(KEY,JSON.stringify(db));
render();
}

function addVehicle(){
let name=vName.value.trim();
if(!name)return alert('車両名を入力してください');
db.vehicles.push({id:crypto.randomUUID(),name,cc:+vCc.value||0,memo:vMemo.value});
vName.value=vCc.value=vMemo.value='';
save();
}

function addRecord(){
if(!rVehicle.value)return alert('先に車両を登録してください');
if(!rDate.value)return alert('日付を入力してください');
db.records.push({id:crypto.randomUUID(),vehicle:rVehicle.value,date:rDate.value,sales:+rSales.value||0,hours:+rHours.value||0,km:+rKm.value||0});
rSales.value=rHours.value=rKm.value='';
save();
}

function addExpense(){
if(!eVehicle.value)return alert('先に車両を登録してください');
if(!eDate.value)return alert('日付を入力してください');
db.expenses.push({id:crypto.randomUUID(),vehicle:eVehicle.value,date:eDate.value,amount:+eAmount.value||0,category:eCategory.value,memo:eMemo.value});
eAmount.value=eMemo.value='';
save();
}

function addMaintenance(){
if(!mVehicle.value)return alert('先に車両を登録してください');
if(!mDate.value)return alert('日付を入力してください');
db.maintenance.push({id:crypto.randomUUID(),vehicle:mVehicle.value,date:mDate.value,odo:+mOdo.value||0,detail:mDetail.value});
mOdo.value=mDetail.value='';
save();
}

function removeItem(type,id){
if(confirm('この記録を削除しますか？')){
db[type]=db[type].filter(x=>x.id!==id);
save();
}
}

function totals(id){
let r=db.records.filter(x=>(!id||x.vehicle===id)&&inPeriod(x.date));
let e=db.expenses.filter(x=>(!id||x.vehicle===id)&&inPeriod(x.date));
return {
sales:r.reduce((a,x)=>a+x.sales,0),
hours:r.reduce((a,x)=>a+x.hours,0),
km:r.reduce((a,x)=>a+x.km,0),
expense:e.reduce((a,x)=>a+x.amount,0)
};
}

function render(){
let t=totals();
totalSales.textContent=yen(t.sales);
totalExpense.textContent=yen(t.expense);
totalProfit.textContent=yen(t.sales-t.expense);
totalKm.textContent=t.km.toLocaleString('ja-JP')+' km';

vehicleSummary.innerHTML=db.vehicles.length?db.vehicles.map(v=>{
let x=totals(v.id);
return `<div class="item"><div><b>${esc(v.name)}</b><div class="muted">${x.km} km / 時給 ${yen(x.hours?x.sales/x.hours:0)}</div></div><div><b>${yen(x.sales-x.expense)}</b><div class="muted">売上 ${yen(x.sales)}・経費 ${yen(x.expense)}</div></div></div>`;
}).join(''):'車両を登録してください。';

let opts=db.vehicles.map(v=>`<option value="${v.id}">${esc(v.name)}</option>`).join('');

['rVehicle','eVehicle','mVehicle'].forEach(id=>{
const el=document.getElementById(id);
const old=el.value;
el.innerHTML=opts||'<option value="">車両なし</option>';
if(db.vehicles.some(v=>v.id===old))el.value=old;
});

vehicleList.innerHTML=db.vehicles.map(v=>`<div class="item"><span><b>${esc(v.name)}</b><div class="muted">${v.cc||'—'} cc ${esc(v.memo||'')}</div></span><button class="danger" onclick="removeVehicle('${v.id}')">削除</button></div>`).join('');

recordList.innerHTML=db.records.slice().reverse().map(x=>`<div class="item"><span>${x.date}・${yen(x.sales)}<div class="muted">${x.hours}時間 / ${x.km}km</div></span><button class="danger" onclick="removeItem('records','${x.id}')">削除</button></div>`).join('');

expenseList.innerHTML=db.expenses.slice().reverse().map(x=>`<div class="item"><span>${x.date}・${esc(x.category)} ${yen(x.amount)}<div class="muted">${esc(x.memo||'')}</div></span><button class="danger" onclick="removeItem('expenses','${x.id}')">削除</button></div>`).join('');

maintenanceList.innerHTML=db.maintenance.slice().reverse().map(x=>`<div class="item"><span>${x.date}・${esc(x.detail)}<div class="muted">${x.odo} km</div></span><button class="danger" onclick="removeItem('maintenance','${x.id}')">削除</button></div>`).join('');
}

function removeVehicle(id){
if(!confirm('この車両と関連する売上・経費・整備記録を削除しますか？'))return;
db.vehicles=db.vehicles.filter(v=>v.id!==id);
['records','expenses','maintenance'].forEach(k=>db[k]=db[k].filter(x=>x.vehicle!==id));
save();
}

function exportData(){
let blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),data:db},null,2)],{type:'application/json'});
let a=document.createElement('a');
a.href=URL.createObjectURL(blob);
a.download='ginneko-rider-backup-'+today()+'.json';
a.click();
URL.revokeObjectURL(a.href);
}

function importData(){
let f=restoreFile.files[0];
if(!f)return alert('ファイルを選択してください');
let r=new FileReader();
r.onload=()=>{
try{
let x=JSON.parse(r.result);
if(!x.data||!['vehicles','records','expenses','maintenance'].every(k=>Array.isArray(x.data[k])))throw Error();
if(!confirm('現在の記録をバックアップ内容で置き換えますか？'))return;
db=x.data;
save();
alert('復元しました');
}catch(e){
alert('バックアップファイルを読み込めませんでした');
}
};
r.readAsText(f);
}

function esc(s){
return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{
document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));
['dashboard','vehicle','record','expense','maintenance','backup'].forEach(id=>document.getElementById(id).classList.toggle('hidden',id!==b.dataset.tab));
}));

render();
