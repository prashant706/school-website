
const sampleStudents=[["101","Aarav Patel"],["102","Diya Shah"],["103","Rohan Mehta"],["104","Isha Verma"],["105","Kabir Singh"]];
const get=(k,d=[])=>{try{return JSON.parse(localStorage.getItem("bf_teacher_"+k))??d}catch{return d}};
const put=(k,v)=>localStorage.setItem("bf_teacher_"+k,JSON.stringify(v));
function toggleMenu(){document.getElementById("sidebar")?.classList.toggle("open")}
function showForm(id){document.getElementById(id).style.display="grid"}
function hideForm(id){document.getElementById(id).style.display="none"}
function today(){return new Date().toISOString().slice(0,10)}
function init(){
 const profile=get("profile",{name:"Anita Sharma",email:"anita.sharma@example.com",phone:"+91 98765 43210",qualification:"M.Sc. Mathematics, B.Ed."});
 document.querySelectorAll("[data-teacher]").forEach(e=>e.textContent=profile.name);
 const top=document.getElementById("topTeacher");if(top)top.textContent=profile.name;
 const date=document.getElementById("attDate");if(date)date.value=today();
 if(document.getElementById("todaySchedule"))document.getElementById("todaySchedule").innerHTML=[["09:00 AM","Class 8 - A","Mathematics"],["10:00 AM","Class 8 - B","Mathematics"],["11:00 AM","Class 9 - A","Science"],["12:00 PM","Class 10 - A","Mathematics"]].map(x=>`<div class="list-row"><strong>${x[0]} · ${x[1]}</strong><span class="muted">${x[2]}</span></div>`).join("");
 if(document.getElementById("attendanceRows"))renderAttendance();
 if(document.getElementById("attendanceHistory"))renderAttendanceHistory();
 if(document.getElementById("examRows"))renderExams();
 if(document.getElementById("homeworkRows"))renderHomework();
 if(document.getElementById("profileName"))loadProfile(profile);
 if(document.getElementById("resultRows"))renderResults();
}
function renderAttendance(){
 const rows=document.getElementById("attendanceRows");if(!rows)return;
 rows.innerHTML=sampleStudents.map(s=>`<tr><td>${s[0]}</td><td>${s[1]}</td><td><select class="att-status" data-roll="${s[0]}"><option>Present</option><option>Absent</option><option>Late</option></select></td></tr>`).join("");
}
function saveAttendance(){
 const date=document.getElementById("attDate").value,cls=document.getElementById("attClass").value;if(!date)return alert("Please select a date.");
 const records=get("attendance",[]),statuses=[...document.querySelectorAll(".att-status")].map(e=>({roll:e.dataset.roll,status:e.value}));
 const old=records.filter(r=>!(r.date===date&&r.class===cls));old.push({date,class:cls,statuses});put("attendance",old);renderAttendanceHistory();alert("Attendance saved in this browser.");
}
function renderAttendanceHistory(){
 const body=document.getElementById("attendanceHistory");if(!body)return;
 body.innerHTML=get("attendance",[]).slice().reverse().map(r=>{let p=r.statuses.filter(s=>s.status==="Present").length,a=r.statuses.filter(s=>s.status==="Absent").length;return `<tr><td>${r.date}</td><td>${r.class}</td><td>${p}</td><td>${a}</td></tr>`}).join("")||'<tr><td colspan="4" class="empty">No attendance records yet.</td></tr>';
}
function addExam(e){e.preventDefault();let d=Object.fromEntries(new FormData(e.target));let a=get("exams",[]);a.push(d);put("exams",a);e.target.reset();hideForm("examForm");renderExams()}
function renderExams(){let b=document.getElementById("examRows");if(!b)return;let a=get("exams",[{name:"Mid-Term Examination",class:"Class 8 - A",subject:"Mathematics",date:"2026-12-10",marks:100},{name:"Unit Test 2",class:"Class 9 - A",subject:"Science",date:"2026-12-15",marks:50}]);b.innerHTML=a.map((x,i)=>`<tr><td>${x.name}</td><td>${x.class}</td><td>${x.subject}</td><td>${x.date}</td><td>${x.marks}</td><td><button class="btn danger" onclick="deleteExam(${i})">Delete</button></td></tr>`).join("")}
function deleteExam(i){let a=get("exams",[{name:"Mid-Term Examination",class:"Class 8 - A",subject:"Mathematics",date:"2026-12-10",marks:100},{name:"Unit Test 2",class:"Class 9 - A",subject:"Science",date:"2026-12-15",marks:50}]);a.splice(i,1);put("exams",a);renderExams()}
function addHomework(e){e.preventDefault();let d=Object.fromEntries(new FormData(e.target));let a=get("homework",[]);a.push(d);put("homework",a);e.target.reset();renderHomework();alert("Homework published in this browser demo.")}
function renderHomework(){let b=document.getElementById("homeworkRows");if(!b)return;let a=get("homework",[{title:"Exercise 4.1",class:"Class 8 - A",subject:"Mathematics",due:"2026-12-02",description:"Complete questions 1 to 10."}]);b.innerHTML=a.map(x=>`<tr><td>${x.title}</td><td>${x.class}</td><td>${x.subject}</td><td>${x.due}</td><td><span class="badge pending">Not connected</span></td></tr>`).join("")}
function loadProfile(p){["name","email","phone","qualification"].forEach(k=>{let el=document.getElementById("profile"+k[0].toUpperCase()+k.slice(1));if(el)el.value=p[k]||""})}
function enableProfileEdit(){["profileName","profileEmail","profilePhone","profileQualification"].forEach(id=>document.getElementById(id).disabled=false);document.getElementById("profileSave").style.display="inline-block";document.getElementById("profileCancel").style.display="inline-block"}
function cancelProfileEdit(){loadProfile(get("profile",{name:"Anita Sharma",email:"anita.sharma@example.com",phone:"+91 98765 43210",qualification:"M.Sc. Mathematics, B.Ed."}));disableProfile()}
function disableProfile(){["profileName","profileEmail","profilePhone","profileQualification"].forEach(id=>document.getElementById(id).disabled=true);document.getElementById("profileSave").style.display="none";document.getElementById("profileCancel").style.display="none"}
function saveProfile(e){e.preventDefault();let p={name:profileName.value,email:profileEmail.value,phone:profilePhone.value,qualification:profileQualification.value};put("profile",p);document.querySelectorAll("[data-teacher]").forEach(x=>x.textContent=p.name);document.getElementById("topTeacher").textContent=p.name;disableProfile();alert("Profile saved in this browser.")}
function addResult(e){e.preventDefault();let d=Object.fromEntries(new FormData(e.target));d.obtained=Number(d.obtained);d.maximum=Number(d.maximum);if(d.obtained>d.maximum)return alert("Obtained marks cannot exceed maximum marks.");let a=get("results",[]);a.push(d);put("results",a);e.target.reset();renderResults()}
function renderResults(){let b=document.getElementById("resultRows");if(!b)return;let q=(document.getElementById("resultSearch")?.value||"").toLowerCase();let a=get("results",[]).filter(x=>(x.student+x.class+x.subject).toLowerCase().includes(q));b.innerHTML=a.map(x=>{let p=x.maximum?x.obtained/x.maximum*100:0;let g=p>=90?"A+":p>=80?"A":p>=70?"B":p>=60?"C":p>=40?"D":"F";return `<tr><td>${x.student}</td><td>${x.roll}</td><td>${x.class}</td><td>${x.subject}</td><td>${x.obtained}/${x.maximum}</td><td>${p.toFixed(1)}%</td><td><span class="badge">${g}</span></td></tr>`}).join("")||'<tr><td colspan="7" class="empty">No result records found.</td></tr>'}
document.addEventListener("DOMContentLoaded",init);
