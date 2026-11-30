(() => {
const $=id=>document.getElementById(id),KEY="daily-register-v3";
const today=new Date(),pad=n=>String(n).padStart(2,"0"),dateKey=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const state={date:dateKey(today),top:"DAILY REGISTER",bottom:"HAVE A GOOD DAY.",calendar:false,entries:{}};
const currentDate=()=>{const [y,m,d]=state.date.split("-").map(Number);return new Date(y,m-1,d)};
const items=()=>state.entries[state.date]||[];
const persist=()=>localStorage.setItem(KEY,JSON.stringify(state));
const setItems=a=>{state.entries[state.date]=a;persist();render()};
function renderCalendar(){
 const d=currentDate(),y=d.getFullYear(),m=d.getMonth(),first=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate();
 $("monthName").textContent=d.toLocaleString("en-US",{month:"long"}).toUpperCase();$("monthYear").textContent=y;
 const g=$("calendarGrid");g.innerHTML="";
 ["S","M","T","W","T","F","S"].forEach(v=>{const s=document.createElement("span");s.className="weekday";s.textContent=v;g.append(s)});
 for(let i=0;i<first;i++){const s=document.createElement("span");s.className="blank";s.textContent="0";g.append(s)}
 for(let n=1;n<=last;n++){const s=document.createElement("span");s.textContent=n;if(n===d.getDate())s.className="chosen";g.append(s)}
 $("calendarSection").hidden=!state.calendar;
}
function renderItems(){
 const a=items(),list=$("entryList"),out=$("receiptEntries");list.innerHTML="";out.innerHTML="";
 $("taskCount").textContent=`${pad(a.length)} ITEMS`;
 if(!a.length){const li=document.createElement("li");li.className="empty-entry";li.textContent="아직 등록된 할 일이 없습니다.";list.append(li);const p=document.createElement("div");p.className="empty-entry";p.textContent="— NO TASKS —";out.append(p)}
 a.forEach((item,i)=>{
  const li=document.createElement("li");li.className=`entry${item.done?" done":""}`;
  const cb=document.createElement("input");cb.type="checkbox";cb.checked=!!item.done;cb.setAttribute("aria-label","완료 표시");cb.addEventListener("change",()=>{const n=items().slice();n[i].done=cb.checked;setItems(n)});
  const time=document.createElement("span");time.className=`entry-time${item.time?"":" empty"}`;time.textContent=item.time||"--:--";
  const name=document.createElement("span");name.className="entry-name";name.textContent=item.text;
  const mode=document.createElement("span");mode.className="entry-mode";mode.textContent=item.mode==="number"?"NUMBER":"CHECK";
  const del=document.createElement("button");del.type="button";del.textContent="×";del.setAttribute("aria-label","삭제");del.addEventListener("click",()=>setItems(items().filter((_,j)=>j!==i)));
  li.append(cb,time,name,mode,del);list.append(li);

  const row=document.createElement("div");row.className=`receipt-entry${item.done?" done":""}`;
  const copy=document.createElement("div");copy.className="task-copy";
  if(item.time){const t=document.createElement("span");t.className="task-time";t.textContent=item.time;copy.append(t)}
  const txt=document.createElement("span");txt.textContent=item.text;copy.append(txt);
  const mark=document.createElement("span");mark.className="task-mark";mark.textContent=item.mode==="number"?pad(i+1):(item.done?"☑":"□");
  row.append(copy,mark);out.append(row);
 });
 const done=a.filter(x=>x.done).length;
 $("totalItems").textContent=pad(a.length);$("completedItems").textContent=pad(done);
}
function render(){
 const d=currentDate();
 $("viewTop").textContent=state.top.toUpperCase();$("viewBottom").textContent=state.bottom.toUpperCase();
 $("receiptId").textContent=`NO. ${state.date}`;
 $("dateLabel").textContent=`${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${d.toLocaleDateString("en-US",{weekday:"short"}).toUpperCase()}`;
 $("topPhrase").value=state.top;$("bottomPhrase").value=state.bottom;$("showCalendar").checked=state.calendar;
 renderCalendar();renderItems();
}
$("taskForm").addEventListener("submit",e=>{
 e.preventDefault();const text=$("taskText").value.trim();if(!text)return;
 const a=items().slice();a.push({time:$("taskTime").value,text,mode:$("taskMode").value,done:false});
 a.sort((x,y)=>{if(x.time&&!y.time)return -1;if(!x.time&&y.time)return 1;if(!x.time&&!y.time)return 0;return x.time.localeCompare(y.time)});
 $("taskText").value="";$("taskTime").value="";setItems(a);$("taskText").focus();
});
$("topPhrase").addEventListener("input",e=>{state.top=e.target.value;persist();$("viewTop").textContent=state.top.toUpperCase()});
$("bottomPhrase").addEventListener("input",e=>{state.bottom=e.target.value;persist();$("viewBottom").textContent=state.bottom.toUpperCase()});
$("showCalendar").addEventListener("change",e=>{state.calendar=e.target.checked;persist();renderCalendar()});
function shiftDay(delta){const d=currentDate();d.setDate(d.getDate()+delta);state.date=dateKey(d);render()}
$("prevDay").addEventListener("click",()=>shiftDay(-1));$("nextDay").addEventListener("click",()=>shiftDay(1));
$("clearDay").addEventListener("click",()=>{if(confirm("이 날짜의 할 일을 모두 삭제할까요?"))setItems([])});

function buildCanvas(width,wallpaper){
 const d=currentDate(),a=items(),scale=width/384,padX=Math.round(28*scale),rw=wallpaper?Math.min(width-100,width*.78):width,rx=(width-rw)/2;
 const inner=rw-padX*2,linesFor=t=>{const max=Math.max(8,Math.floor(inner/(5.7*scale)));const words=t.split(/\s+/),lines=[];let line="";words.forEach(w=>{const v=line?line+" "+w:w;if(v.length>max&&line){lines.push(line);line=w}else line=v});if(line)lines.push(line);return lines};
 const rowHeights=a.map(x=>Math.max(1,linesFor(x.text).length)*14*scale+16*scale);
 const calHeight=state.calendar?(64+Math.ceil((new Date(d.getFullYear(),d.getMonth(),1).getDay()+new Date(d.getFullYear(),d.getMonth()+1,0).getDate())/7)*15)*scale:0;
 const receiptHeight=(340+calHeight+rowHeights.reduce((s,v)=>s+v,0))*scale;
 const height=wallpaper?1920:Math.ceil(receiptHeight+30*scale),canvas=document.createElement("canvas");canvas.width=wallpaper?1080:384;canvas.height=height;
 const c=canvas.getContext("2d");c.fillStyle=wallpaper?"#e9e4d8":"#fff";c.fillRect(0,0,canvas.width,height);
 const top=wallpaper?Math.max(65,(height-receiptHeight)/2):0;c.fillStyle="#faf7ef";c.fillRect(rx,top,rw,receiptHeight);
 const x=rx+padX,ww=rw-padX*2,cx=canvas.width/2;let y=top+34*scale;
 const font=(s,w=400)=>`${w} ${Math.max(7,Math.round(s*scale))}px "Courier New", monospace`;
 function centered(t,s=9,w=400,col="#292820"){c.font=font(s,w);c.fillStyle=col;c.textAlign="center";c.fillText(t,cx,y)}
 function rule(ch="-"){c.font=font(9);c.fillStyle="#625e55";c.textAlign="center";c.fillText(ch.repeat(Math.floor(ww/(5.4*scale))),cx,y)}
 function pair(l,r){c.font=font(9);c.fillStyle="#292820";c.textAlign="left";c.fillText(l,x,y);c.textAlign="right";c.fillText(r,x+ww,y)}
 centered(state.top.toUpperCase(),13,600);y+=23*scale;centered(`NO. ${state.date}`,9);y+=26*scale;rule("=");y+=24*scale;
 pair("DATE",`${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())} ${d.toLocaleDateString("en-US",{weekday:"short"}).toUpperCase()}`);y+=22*scale;rule();y+=22*scale;
 if(state.calendar){
  centered(d.toLocaleDateString("en-US",{month:"long"}).toUpperCase()+"  "+d.getFullYear(),9,500);y+=18*scale;
  const first=new Date(d.getFullYear(),d.getMonth(),1).getDay(),last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  c.font=font(8);c.fillStyle="#777164";c.textAlign="center";["S","M","T","W","T","F","S"].forEach((v,i)=>c.fillText(v,x+(i+.5)*ww/7,y));y+=14*scale;
  for(let n=1;n<=last;n++){const cell=first+n-1;c.font=font(8,n===d.getDate()?600:400);c.fillStyle="#292820";c.fillText(String(n),x+((cell%7)+.5)*ww/7,y+Math.floor(cell/7)*14*scale)}
  y+=Math.ceil((first+last)/7)*14*scale+10*scale;rule();y+=22*scale;
 }
 c.font=font(9,500);c.fillStyle="#292820";c.textAlign="left";c.fillText("TODAY'S TASKS",x,y);c.textAlign="right";c.fillStyle="#777164";c.font=font(8);c.fillText("MARK",x+ww,y);y+=17*scale;
 a.forEach((item,i)=>{
  const lines=linesFor(item.text);if(item.time){c.font=font(8);c.fillStyle="#777164";c.textAlign="left";c.fillText(item.time,x,y);y+=11*scale}
  c.font=font(9);c.fillStyle=item.done?"#777164":"#292820";c.textAlign="left";
  lines.forEach((ln,j)=>{c.fillText(ln,x,y+j*13*scale);if(item.done){const tw=c.measureText(ln).width;c.beginPath();c.moveTo(x,y+j*13*scale-3*scale);c.lineTo(x+tw,y+j*13*scale-3*scale);c.strokeStyle="#777164";c.stroke()}});
  c.textAlign="right";c.fillStyle="#292820";c.font=font(9);c.fillText(item.mode==="number"?pad(i+1):(item.done?"☑":"□"),x+ww,y);
  y+=Math.max(1,lines.length)*13*scale+10*scale;
 });
 y+=7*scale;rule();y+=22*scale;pair("TOTAL TASKS",pad(a.length));y+=18*scale;pair("COMPLETED",pad(a.filter(v=>v.done).length));y+=22*scale;rule("=");y+=27*scale;centered(state.bottom.toUpperCase(),10,500);y+=22*scale;centered("* * * * * * * *",9);y+=19*scale;centered("— END OF RECEIPT —",8,400,"#777164");
 return canvas;
}
function download(canvas,name){canvas.toBlob(blob=>{const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)},"image/png")}
$("thermal").addEventListener("click",()=>{download(buildCanvas(384,false),`daily-register-${state.date}-58mm.png`);$("status").textContent="58mm 감열지용 PNG를 저장했습니다. 출력 폭은 프린터 사양에 맞춰 확인해 주세요."});
$("wallpaper").addEventListener("click",()=>{download(buildCanvas(1080,true),`daily-register-${state.date}-wallpaper.png`);$("status").textContent="1080 × 1920 배경화면 PNG를 저장했습니다."});
try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");if(saved)Object.assign(state,saved)}catch(e){}
render();
})();
