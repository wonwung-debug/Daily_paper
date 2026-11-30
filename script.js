(() => {
  const $ = (id) => document.getElementById(id);
  const STORAGE_KEY = "daily-paper-v1";
  const today = new Date();
  const dateKey = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const state = {
    selectedDate: dateKey(today),
    topPhrase: "DAILY DIARY",
    bottomPhrase: "MAKE TODAY COUNT",
    tasksByDate: {}
  };
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved) {
        state.topPhrase = saved.topPhrase ?? state.topPhrase;
        state.bottomPhrase = saved.bottomPhrase ?? state.bottomPhrase;
        state.tasksByDate = saved.tasksByDate ?? {};
      }
    } catch (_) {}
    $("topPhrase").value = state.topPhrase;
    $("bottomPhrase").value = state.bottomPhrase;
  }
  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      topPhrase: state.topPhrase,
      bottomPhrase: state.bottomPhrase,
      tasksByDate: state.tasksByDate
    }));
  }
  function tasks() { return state.tasksByDate[state.selectedDate] || []; }
  function setTasks(list) { state.tasksByDate[state.selectedDate] = list; persist(); render(); }
  function selectedDateObj() {
    const [y,m,d] = state.selectedDate.split("-").map(Number);
    return new Date(y,m-1,d);
  }
  function pad(n) { return String(n).padStart(2,"0"); }
  function safeText(text) { return String(text).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

  function renderCalendar() {
    const first = new Date(viewYear, viewMonth, 1);
    const lastDay = new Date(viewYear, viewMonth+1, 0).getDate();
    const offset = first.getDay();
    const monthName = first.toLocaleString("en-US", {month:"long"}).toUpperCase();
    $("previewMonth").textContent = monthName;
    $("previewYear").textContent = viewYear;
    const grid = $("calendarGrid");
    grid.innerHTML = "";
    ["S","M","T","W","T","F","S"].forEach(day => {
      const el = document.createElement("div");
      el.className = "calendar-cell weekday-head";
      el.textContent = day;
      grid.appendChild(el);
    });
    for (let i=0; i<offset; i++) {
      const blank = document.createElement("div");
      blank.className = "calendar-cell";
      blank.textContent = "";
      grid.appendChild(blank);
    }
    for (let day=1; day<=lastDay; day++) {
      const el = document.createElement("div");
      const key = `${viewYear}-${pad(viewMonth+1)}-${pad(day)}`;
      el.className = "calendar-cell";
      if (key === state.selectedDate) el.classList.add("selected");
      if (key === dateKey(today)) el.classList.add("today");
      el.textContent = day;
      el.setAttribute("role","button");
      el.setAttribute("tabindex","0");
      el.setAttribute("aria-label", `${viewYear}년 ${viewMonth+1}월 ${day}일 선택`);
      const select = () => { state.selectedDate = key; render(); };
      el.addEventListener("click", select);
      el.addEventListener("keydown", e => { if(e.key==="Enter" || e.key===" ") { e.preventDefault(); select(); }});
      grid.appendChild(el);
    }
  }

  function renderTasks() {
    const list = tasks();
    $("taskCount").textContent = `${pad(list.length)} ITEMS`;
    const editor = $("taskEditorList");
    editor.innerHTML = "";
    list.forEach((task,index) => {
      const li = document.createElement("li");
      li.className = `task-editor-item${task.done ? " done" : ""}`;
      const check = document.createElement("input");
      check.type = "checkbox"; check.checked = !!task.done;
      check.setAttribute("aria-label","완료 여부");
      check.addEventListener("change", () => {
        const next = tasks().slice(); next[index].done = check.checked; setTasks(next);
      });
      const name = document.createElement("span");
      name.className = "task-name"; name.textContent = task.text;
      const mode = document.createElement("span");
      mode.className = "mode-tag"; mode.textContent = task.mode === "number" ? "NUMBER" : "CHECK";
      const del = document.createElement("button");
      del.className = "delete-task"; del.type = "button"; del.textContent = "×"; del.setAttribute("aria-label","할 일 삭제");
      del.addEventListener("click", () => setTasks(tasks().filter((_,i)=>i!==index)));
      li.append(check,name,mode,del);
      editor.appendChild(li);
    });
    const preview = $("previewTasks");
    preview.innerHTML = "";
    if (!list.length) {
      const empty = document.createElement("div");
      empty.className = "empty-tasks"; empty.textContent = "— NOTHING ON THE LIST —";
      preview.appendChild(empty);
    } else {
      list.forEach((task,index) => {
        const row = document.createElement("div");
        row.className = `preview-task${task.done ? " completed" : ""}`;
        const marker = document.createElement("span");
        marker.className = "preview-task-marker";
        marker.textContent = task.mode === "number" ? `${pad(index+1)}.` : "□";
        const text = document.createElement("span");
        text.className = "preview-task-text"; text.textContent = task.text;
        row.append(marker,text); preview.appendChild(row);
      });
    }
    const done = list.filter(t=>t.done).length;
    $("previewTotal").textContent = pad(list.length);
    $("previewDone").textContent = pad(done);
  }

  function render() {
    const date = selectedDateObj();
    $("previewWeekday").textContent = date.toLocaleDateString("en-US",{weekday:"long"}).toUpperCase();
    $("previewDate").textContent = `${date.getFullYear()}.${pad(date.getMonth()+1)}.${pad(date.getDate())}`;
    $("previewTop").textContent = state.topPhrase || " ";
    $("previewBottom").textContent = state.bottomPhrase || " ";
    viewYear = date.getFullYear(); viewMonth = date.getMonth();
    renderCalendar(); renderTasks();
  }

  $("taskForm").addEventListener("submit", e => {
    e.preventDefault();
    const text = $("taskInput").value.trim();
    if (!text) return;
    const next = tasks().slice();
    next.push({text, mode:$("taskStyle").value, done:false});
    $("taskInput").value = "";
    setTasks(next);
    $("taskInput").focus();
  });
  $("topPhrase").addEventListener("input", e => { state.topPhrase=e.target.value; persist(); render(); });
  $("bottomPhrase").addEventListener("input", e => { state.bottomPhrase=e.target.value; persist(); render(); });
  $("prevMonth").addEventListener("click", () => {
    const d=selectedDateObj(); const target=new Date(d.getFullYear(),d.getMonth()-1,1);
    state.selectedDate=dateKey(new Date(target.getFullYear(),target.getMonth(),Math.min(d.getDate(),new Date(target.getFullYear(),target.getMonth()+1,0).getDate()))); render();
  });
  $("nextMonth").addEventListener("click", () => {
    const d=selectedDateObj(); const target=new Date(d.getFullYear(),d.getMonth()+1,1);
    state.selectedDate=dateKey(new Date(target.getFullYear(),target.getMonth(),Math.min(d.getDate(),new Date(target.getFullYear(),target.getMonth()+1,0).getDate()))); render();
  });
  $("resetDay").addEventListener("click", () => {
    if (!tasks().length || confirm("선택한 날짜의 할 일을 모두 삭제할까요?")) setTasks([]);
  });

  function canvasReceipt(width, scale, wallpaper) {
    const list = tasks();
    const d = selectedDateObj();
    const padX = Math.round(width * 0.085);
    const contentW = width - padX*2;
    const lineH = Math.round(18*scale);
    const taskLineHeight = Math.round(19*scale);
    const taskGap = Math.round(8*scale);
    const headerH = wallpaper ? 210*scale : 0;
    const calendarRows = Math.ceil((new Date(d.getFullYear(),d.getMonth(),1).getDay()+new Date(d.getFullYear(),d.getMonth()+1,0).getDate())/7);
    const taskHeight = Math.max(1,list.length) * (taskLineHeight+taskGap);
    const receiptH = Math.round(450*scale + calendarRows*25*scale + taskHeight);
    const height = wallpaper ? Math.max(1920, receiptH + 280*scale) : receiptH;
    const canvas = document.createElement("canvas");
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = wallpaper ? "#eee9dd" : "#ffffff";
    ctx.fillRect(0,0,width,height);
    const receiptTop = wallpaper ? Math.max(90*scale, (height-receiptH)/2) : 0;
    const receiptWidth = wallpaper ? Math.min(width-100*scale, width*0.82) : width;
    const left = (width-receiptWidth)/2;
    ctx.fillStyle = wallpaper ? "#f8f5ec" : "#ffffff";
    ctx.fillRect(left,receiptTop,receiptWidth,receiptH);
    const x = left + padX;
    const w = receiptWidth-padX*2;
    let y = receiptTop + 39*scale;
    const font = (size,weight=400) => `${weight} ${Math.round(size*scale)}px "Courier New", monospace`;
    function centered(text, yy, size=12, weight=400, color="#24231f") {
      ctx.fillStyle=color; ctx.font=font(size,weight); ctx.textAlign="center"; ctx.fillText(text,width/2,yy);
    }
    function rule(yy) {
      ctx.fillStyle="#565248"; ctx.font=font(9); ctx.textAlign="center";
      ctx.fillText("- ".repeat(Math.floor(w/(7*scale))),width/2,yy);
    }
    centered(`* * *  ${(state.topPhrase||"").toUpperCase()}  * * *`,y,13,600); y+=34*scale;
    centered(d.toLocaleDateString("en-US",{weekday:"long"}).toUpperCase(),y,12,500); y+=22*scale;
    centered(`${d.getFullYear()}.${pad(d.getMonth()+1)}.${pad(d.getDate())}`,y,12); y+=29*scale;
    rule(y); y+=30*scale;
    centered(d.toLocaleDateString("en-US",{month:"long"}).toUpperCase(),y,14,600); y+=19*scale;
    centered(String(d.getFullYear()),y,11); y+=28*scale;
    const days=["S","M","T","W","T","F","S"];
    ctx.font=font(10); ctx.textAlign="center"; ctx.fillStyle="#777164";
    days.forEach((v,i)=>ctx.fillText(v,x+(i+.5)*w/7,y));
    y+=22*scale;
    const firstDay=new Date(d.getFullYear(),d.getMonth(),1).getDay();
    const last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
    for(let day=1;day<=last;day++){
      const cell=firstDay+day-1, col=cell%7, row=Math.floor(cell/7);
      const yy=y+row*25*scale;
      ctx.font=font(11, day===d.getDate()?600:400); ctx.fillStyle="#24231f";
      ctx.textAlign="center"; ctx.fillText(String(day),x+(col+.5)*w/7,yy);
      if(day===d.getDate()){ ctx.beginPath(); ctx.moveTo(x+col*w/7+w/14-5*scale,yy+4*scale); ctx.lineTo(x+col*w/7+w/14+5*scale,yy+4*scale); ctx.strokeStyle="#24231f"; ctx.lineWidth=scale; ctx.stroke(); }
    }
    y+=calendarRows*25*scale+20*scale;
    rule(y); y+=29*scale;
    centered("TODAY'S TASKS",y,12,600); y+=25*scale;
    ctx.textAlign="left"; ctx.fillStyle="#24231f"; ctx.font=font(11);
    if(!list.length){ centered("— NOTHING ON THE LIST —",y,10,400,"#777164"); y+=taskLineHeight; }
    list.forEach((task,index)=>{
      const marker=task.mode==="number"?`${pad(index+1)}.`:"□";
      const maxChars=Math.max(8,Math.floor(w/(7*scale))-4);
      const words=task.text.split(/\s+/); let lines=[], current="";
      words.forEach(word=>{ const candidate=current?current+" "+word:word; if(candidate.length>maxChars && current){lines.push(current);current=word;}else current=candidate;});
      if(current) lines.push(current);
      lines.forEach((line,i)=>{
        ctx.fillStyle=task.done?"#777164":"#24231f";
        ctx.font=font(11); ctx.textAlign="left";
        ctx.fillText(i===0?`${marker}  ${line}`:`    ${line}`,x,y);
        if(task.done){const tw=ctx.measureText(i===0?`${marker}  ${line}`:`    ${line}`).width;ctx.beginPath();ctx.moveTo(x,y-3*scale);ctx.lineTo(x+tw,y-3*scale);ctx.strokeStyle="#777164";ctx.lineWidth=scale;ctx.stroke();}
        y+=taskLineHeight;
      });
      y+=taskGap;
    });
    y+=5*scale; rule(y); y+=29*scale;
    centered("DAILY SUMMARY",y,11,600); y+=23*scale;
    ctx.font=font(10); ctx.textAlign="left"; ctx.fillStyle="#24231f";
    ctx.fillText("TOTAL TASKS",x,y); ctx.textAlign="right"; ctx.fillText(pad(list.length),x+w,y);
    y+=19*scale; ctx.textAlign="left"; ctx.fillText("COMPLETED",x,y); ctx.textAlign="right"; ctx.fillText(pad(list.filter(t=>t.done).length),x+w,y);
    y+=28*scale; rule(y); y+=32*scale;
    centered((state.bottomPhrase||"").toUpperCase(),y,11,600); y+=25*scale;
    centered("* * * * * * * * *",y,10); y+=23*scale;
    centered("— END OF PAPER —",y,8,400,"#777164");
    if(!wallpaper) return canvas;
    // Trim wallpaper receipt to fit its designed centered block while preserving generous margins.
    return canvas;
  }
  function downloadCanvas(canvas, filename) {
    canvas.toBlob(blob=>{
      const url=URL.createObjectURL(blob); const a=document.createElement("a");
      a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1500);
    },"image/png");
  }
  $("saveThermal").addEventListener("click",()=>{
    const canvas=canvasReceipt(384,1,false);
    downloadCanvas(canvas,`daily-paper-${state.selectedDate}-58mm.png`);
    $("exportNote").textContent="58mm 감열지용 PNG를 저장했습니다. (384px 폭 기준)";
  });
  $("saveWallpaper").addEventListener("click",()=>{
    const canvas=canvasReceipt(1080,2,true);
    downloadCanvas(canvas,`daily-paper-${state.selectedDate}-wallpaper.png`);
    $("exportNote").textContent="1080 × 1920 세로형 배경화면 PNG를 저장했습니다.";
  });

  load();
  render();
})(); 
