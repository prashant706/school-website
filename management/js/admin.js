/* Bright Future International School - Admin Panel
   Frontend demo: records are stored in this browser using localStorage.
   This is not a secure multi-user system and does not use a server database.
*/
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page || "dashboard";
  const $ = (s, root=document) => root.querySelector(s);
  const content = $("#pageContent");
  const modal = $("#modalBackdrop");
  const form = $("#recordForm");
  const fieldsBox = $("#formFields");
  let editingId = null;

  const config = {
    admissions: {label:"Admission", key:"bf_admissions", fields:[["applicant","Applicant name"],["class","Applying class"],["parent","Parent name"],["phone","Phone"],["date","Application date","date"],["status","Status","select",["Pending","Approved","Rejected"]]], columns:["Applicant","Class","Parent","Phone","Date","Status"], values:r=>[r.applicant,r.class,r.parent,r.phone,r.date,r.status]},
    attendance: {label:"Attendance", key:"bf_attendance", fields:[["student","Student name"],["class","Class / Section"],["date","Date","date"],["status","Attendance","select",["Present","Absent","Leave"]]], columns:["Student","Class","Date","Status"], values:r=>[r.student,r.class,r.date,r.status]},
    classes: {label:"Class", key:"bf_classes", fields:[["name","Class name"],["section","Section"],["teacher","Class teacher"],["room","Room number"]], columns:["Class","Section","Class teacher","Room"], values:r=>[r.name,r.section,r.teacher,r.room]},
    exams: {label:"Exam", key:"bf_exams", fields:[["name","Exam name"],["class","Class"],["subject","Subject"],["date","Exam date","date"],["total","Maximum marks","number"],["status","Status","select",["Upcoming","Completed"]]], columns:["Exam","Class","Subject","Date","Maximum marks","Status"], values:r=>[r.name,r.class,r.subject,r.date,r.total,r.status]},
    fees: {label:"Fee record", key:"bf_fees", fields:[["student","Student name"],["studentId","Student ID"],["amount","Amount (₹)","number"],["dueDate","Due date","date"],["status","Payment status","select",["Paid","Pending","Unpaid"]]], columns:["Student","Student ID","Amount","Due date","Status"], values:r=>[r.student,r.studentId,"₹"+r.amount,r.dueDate,r.status]},
    notices: {label:"Notice", key:"bf_notices", fields:[["title","Notice title"],["audience","Audience","select",["All","Students","Teachers","Parents","Staff"]],["date","Publish date","date"],["description","Description","textarea"]], columns:["Title","Audience","Date","Description"], values:r=>[r.title,r.audience,r.date,r.description]},
    results: {label:"Result", key:"bf_results", fields:[["student","Student name"],["studentId","Student ID"],["class","Class"],["exam","Exam"],["marks","Marks obtained","number"],["total","Total marks","number"]], columns:["Student","Student ID","Class","Exam","Marks","Total"], values:r=>[r.student,r.studentId,r.class,r.exam,r.marks,r.total]},
    staff: {label:"Staff member", key:"bf_staff", fields:[["name","Full name"],["role","Designation"],["department","Department"],["phone","Phone"],["email","Email","email"]], columns:["Name","Designation","Department","Phone","Email"], values:r=>[r.name,r.role,r.department,r.phone,r.email]},
    students: {label:"Student", key:"bf_students", fields:[["name","Full name"],["studentId","Student ID"],["class","Class"],["section","Section"],["parent","Parent name"],["phone","Parent phone"],["email","Email","email"]], columns:["Name","Student ID","Class","Section","Parent","Phone","Email"], values:r=>[r.name,r.studentId,r.class,r.section,r.parent,r.phone,r.email]},
    subjects: {label:"Subject", key:"bf_subjects", fields:[["name","Subject name"],["code","Subject code"],["class","Class"],["teacher","Assigned teacher"]], columns:["Subject","Code","Class","Teacher"], values:r=>[r.name,r.code,r.class,r.teacher]},
    teachers: {label:"Teacher", key:"bf_teachers", fields:[["name","Full name"],["teacherId","Teacher ID"],["subject","Subject"],["phone","Phone"],["email","Email","email"]], columns:["Name","Teacher ID","Subject","Phone","Email"], values:r=>[r.name,r.teacherId,r.subject,r.phone,r.email]},
    timetable: {label:"Timetable entry", key:"bf_timetable", fields:[["class","Class / Section"],["day","Day","select",["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]],["period","Period"],["time","Time"],["subject","Subject"],["teacher","Teacher"]], columns:["Class","Day","Period","Time","Subject","Teacher"], values:r=>[r.class,r.day,r.period,r.time,r.subject,r.teacher]}
  };

  const read = key => JSON.parse(localStorage.getItem(key) || "[]");
  const write = (key, data) => localStorage.setItem(key, JSON.stringify(data));
  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const sample = {
    admissions:[
      {id:1,applicant:"Aarav Patel",class:"Grade 5",parent:"R. Patel",phone:"9876501234",date:"2026-11-20",status:"Pending"},
      {id:2,applicant:"Diya Shah",class:"Grade 2",parent:"M. Shah",phone:"9876505678",date:"2026-11-18",status:"Approved"}
    ],
    attendance:[
      {id:1,student:"Aarav Patel",class:"Grade 5 A",date:"2026-11-25",status:"Present"},
      {id:2,student:"Diya Shah",class:"Grade 2 B",date:"2026-11-25",status:"Absent"}
    ],
    classes:[
      {id:1,name:"Grade 1",section:"A",teacher:"Neha Sharma",room:"101"},
      {id:2,name:"Grade 5",section:"A",teacher:"Amit Verma",room:"205"}
    ],
    exams:[{id:1,name:"Unit Test 2",class:"Grade 5",subject:"Mathematics",date:"2026-12-05",total:100,status:"Upcoming"}],
    fees:[
      {id:1,student:"Aarav Patel",studentId:"BF-1001",amount:12000,dueDate:"2026-12-10",status:"Paid"},
      {id:2,student:"Diya Shah",studentId:"BF-1002",amount:12000,dueDate:"2026-12-10",status:"Pending"}
    ],
    notices:[{id:1,title:"Parent-Teacher Meeting",audience:"Parents",date:"2026-11-28",description:"The parent-teacher meeting will be held on Saturday."}],
    results:[{id:1,student:"Aarav Patel",studentId:"BF-1001",class:"Grade 5 A",exam:"Unit Test 1",marks:85,total:100}],
    staff:[{id:1,name:"Kiran Joshi",role:"Librarian",department:"Library",phone:"9876501111",email:"library@example.com"}],
    students:[
      {id:1,name:"Aarav Patel",studentId:"BF-1001",class:"Grade 5",section:"A",parent:"R. Patel",phone:"9876501234",email:"aarav@example.com"},
      {id:2,name:"Diya Shah",studentId:"BF-1002",class:"Grade 2",section:"B",parent:"M. Shah",phone:"9876505678",email:"diya@example.com"}
    ],
    subjects:[{id:1,name:"Mathematics",code:"MTH-05",class:"Grade 5",teacher:"Amit Verma"}],
    teachers:[{id:1,name:"Amit Verma",teacherId:"T-101",subject:"Mathematics",phone:"9876502222",email:"amit@example.com"}],
    timetable:[{id:1,class:"Grade 5 A",day:"Monday",period:"1",time:"08:00 - 08:45",subject:"Mathematics",teacher:"Amit Verma"}]
  };

  Object.entries(sample).forEach(([key, rows]) => {
    const storageKey = config[key].key;
    if (!localStorage.getItem(storageKey)) write(storageKey, rows);
  });

  const dateEl = $("#todayDate");
  if (dateEl) dateEl.textContent = new Date().toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
  document.querySelectorAll(".current-year").forEach(el => el.textContent = new Date().getFullYear());

  // Sidebar mobile controls
  const sidebar = $("#sidebar"), overlay = $("#sidebarOverlay");
  $("#menuButton")?.addEventListener("click", () => { sidebar.classList.add("open"); overlay.classList.add("show"); });
  overlay?.addEventListener("click", () => { sidebar.classList.remove("open"); overlay.classList.remove("show"); });
  document.querySelectorAll("[data-nav]").forEach(a => { if(a.dataset.nav === page) a.classList.add("active"); });
  $("#logoutBtn")?.addEventListener("click", () => alert("Demo admin panel: connect a secure authentication system for real sign out."));

  function statsCard(label,value,icon,note="Demo overview"){
    return `<article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></article>`;
  }
  function renderDashboard(){
    const students=read(config.students.key), teachers=read(config.teachers.key), staff=read(config.staff.key), admissions=read(config.admissions.key), fees=read(config.fees.key), notices=read(config.notices.key);
    const paid=fees.filter(x=>x.status==="Paid").reduce((n,x)=>n+Number(x.amount||0),0);
    content.innerHTML=`
      <div class="stats-grid">
        ${statsCard("Total Students",students.length,"♙","+ Student records")}
        ${statsCard("Total Teachers",teachers.length,"♟","Teacher records")}
        ${statsCard("Total Staff",staff.length,"♧","Staff records")}
        ${statsCard("Admission Requests",admissions.filter(x=>x.status==="Pending").length,"✚","Pending applications")}
      </div>
      <div class="dashboard-grid">
        <section class="panel"><div class="panel-heading"><h2>School Overview</h2><small>Sample dashboard data</small></div>
          <div class="bar-list">
            <div class="bar-row"><span>Students</span><div class="bar-track"><div class="bar-fill" style="width:85%"></div></div><b>${students.length}</b></div>
            <div class="bar-row"><span>Teachers</span><div class="bar-track"><div class="bar-fill" style="width:58%"></div></div><b>${teachers.length}</b></div>
            <div class="bar-row"><span>Staff</span><div class="bar-track"><div class="bar-fill" style="width:35%"></div></div><b>${staff.length}</b></div>
            <div class="bar-row"><span>Admissions</span><div class="bar-track"><div class="bar-fill" style="width:25%"></div></div><b>${admissions.length}</b></div>
          </div>
        </section>
        <section class="panel"><div class="panel-heading"><h2>Recent Notices</h2><small>${notices.length} total</small></div>
          <div class="notice-list">${notices.slice(-4).reverse().map(n=>`<div class="notice-item"><strong>${escapeHTML(n.title)}</strong><small>${escapeHTML(n.date)} · ${escapeHTML(n.audience)}</small></div>`).join("") || "<p class='empty-state'>No notices yet.</p>"}</div>
        </section>
      </div>
      <div class="stats-grid" style="margin-top:18px">
        ${statsCard("Fees Collected","₹"+paid.toLocaleString("en-IN"),"₹","Based on demo records")}
        ${statsCard("Fee Records",fees.length,"▤","Payment entries")}
        ${statsCard("Notices Published",notices.length,"♢","Announcement records")}
        ${statsCard("Pending Admissions",admissions.filter(x=>x.status==="Pending").length,"◷","Awaiting review")}
      </div>
      <section class="panel" style="margin-top:18px"><div class="panel-heading"><h2>Quick Actions</h2><small>Open a management section</small></div><div class="toolbar-actions">${["students","teachers","attendance","fees","notices"].map(k=>`<a class="secondary-button" href="${k}.html">${config[k].label}</a>`).join("")}</div></section>`;
    $("#primaryAction").style.display="none";
  }

  function renderGeneric(){
    const cfg=config[page]; if(!cfg) return;
    $("#primaryAction").textContent="＋ Add "+cfg.label;
    const records=read(cfg.key);
    const rows=records.map(r=>{
      const cells=cfg.values(r).map((v,i)=>{
        const col=cfg.columns[i]||"";
        const isStatus=col.toLowerCase()==="status";
        return `<td>${isStatus?`<span class="status ${String(v).toLowerCase()}">${escapeHTML(v)}</span>`:escapeHTML(v)}</td>`;
      }).join("");
      return `<tr>${cells}<td><div class="row-actions"><button data-edit="${r.id}">Edit</button><button data-delete="${r.id}">Delete</button></div></td></tr>`;
    }).join("");
    content.innerHTML=`
      <div class="table-card">
        <div class="table-toolbar"><h2 class="table-title">${cfg.label} Records <span style="color:#98a2b3;font-weight:400">(${records.length})</span></h2>
          <div class="toolbar-actions"><input class="search-input" id="tableSearch" type="search" placeholder="Search records..."></div>
        </div>
        <div class="table-wrap"><table><thead><tr>${cfg.columns.map(c=>`<th>${c}</th>`).join("")}<th>Actions</th></tr></thead>
        <tbody id="tableBody">${rows || `<tr><td colspan="${cfg.columns.length+1}" class="empty-state">No records found. Click Add ${cfg.label} to create one.</td></tr>`}</tbody></table></div>
      </div>`;
    $("#tableSearch").addEventListener("input",e=>{
      const q=e.target.value.toLowerCase();
      $("#tableBody").querySelectorAll("tr").forEach(tr=>tr.style.display=tr.textContent.toLowerCase().includes(q)?"":"none");
    });
    $("#tableBody").addEventListener("click",e=>{
      const edit=e.target.closest("[data-edit]"), del=e.target.closest("[data-delete]");
      if(edit){const item=read(cfg.key).find(x=>String(x.id)===edit.dataset.edit);if(item)openModal(item);}
      if(del && confirm("Delete this record?")){write(cfg.key,read(cfg.key).filter(x=>String(x.id)!==del.dataset.delete));renderGeneric();}
    });
    $("#primaryAction").style.display="";
  }

  function openModal(record=null){
    const cfg=config[page]; if(!cfg)return;
    editingId=record?.id ?? null;
    $("#modalTitle").textContent=(record?"Edit ":"Add ")+cfg.label;
    fieldsBox.innerHTML=cfg.fields.map(([name,label,type="text",options])=>{
      let input="";
      if(type==="select") input=`<select name="${name}" required>${options.map(o=>`<option value="${escapeHTML(o)}">${escapeHTML(o)}</option>`).join("")}</select>`;
      else if(type==="textarea") input=`<textarea name="${name}" required></textarea>`;
      else input=`<input name="${name}" type="${type}" ${type==="number"?"min='0'":""} required>`;
      return `<div class="field"><label>${label}</label>${input}</div>`;
    }).join("");
    cfg.fields.forEach(([name])=>{const el=form.elements[name];if(el && record)el.value=record[name]??"";});
    modal.classList.add("open");modal.setAttribute("aria-hidden","false");
  }
  function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");form.reset();editingId=null;}
  $("#primaryAction")?.addEventListener("click",()=>openModal());
  $("#closeModal")?.addEventListener("click",closeModal);
  $("#cancelModal")?.addEventListener("click",closeModal);
  modal?.addEventListener("click",e=>{if(e.target===modal)closeModal();});
  form?.addEventListener("submit",e=>{
    e.preventDefault();const cfg=config[page];if(!cfg)return;
    const data=Object.fromEntries(new FormData(form).entries());
    if(editingId!==null){const rows=read(cfg.key).map(r=>r.id===editingId?{...r,...data}:r);write(cfg.key,rows);}
    else{const rows=read(cfg.key);rows.push({id:Date.now(),...data});write(cfg.key,rows);}
    closeModal();renderGeneric();
  });

  function renderReports(){
    const students=read(config.students.key), teachers=read(config.teachers.key), fees=read(config.fees.key), attendance=read(config.attendance.key), admissions=read(config.admissions.key);
    const paid=fees.filter(x=>x.status==="Paid").reduce((n,x)=>n+Number(x.amount||0),0);
    const present=attendance.filter(x=>x.status==="Present").length;
    const percent=attendance.length?Math.round(present/attendance.length*100):0;
    content.innerHTML=`<div class="report-cards">
      <div class="report-card"><span>Total Students</span><strong>${students.length}</strong></div>
      <div class="report-card"><span>Total Teachers</span><strong>${teachers.length}</strong></div>
      <div class="report-card"><span>Fees Collected</span><strong>₹${paid.toLocaleString("en-IN")}</strong></div>
      <div class="report-card"><span>Attendance Rate</span><strong>${percent}%</strong></div>
      <div class="report-card"><span>Admission Requests</span><strong>${admissions.length}</strong></div>
      <div class="report-card"><span>Attendance Entries</span><strong>${attendance.length}</strong></div>
    </div>
    <section class="panel" style="margin-top:20px"><div class="panel-heading"><h2>Report Summary</h2><button class="secondary-button" id="printReport">Print report</button></div>
    <p style="color:#778397;line-height:1.8">This summary is calculated from records saved in this browser. Add or update records in the relevant sections to refresh these figures. For official school reporting, connect a verified backend database.</p></section>`;
    $("#primaryAction").style.display="none";
    $("#printReport").addEventListener("click",()=>window.print());
  }

  if(page==="dashboard")renderDashboard();
  else if(page==="reports")renderReports();
  else renderGeneric();
});
