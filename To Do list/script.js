(function(){
  const STORAGE_KEY='task2_todo_v1';
  const todoInput=document.getElementById('todo-input');
  const addBtn=document.getElementById('add-btn');
  const todoList=document.getElementById('todo-list');
  const filters=document.querySelectorAll('.filter');
  const searchInput=document.getElementById('search');
  const clearCompletedBtn=document.getElementById('clear-completed');
  const exportBtn=document.getElementById('export-json');
  const importInput=document.getElementById('import-json');
  const contactForm=document.getElementById('contactForm');
  const sendBtn=document.getElementById('send-btn');
  const nameEl=document.getElementById('name');
  const emailEl=document.getElementById('email');
  const messageEl=document.getElementById('message');
  const errName=document.getElementById('err-name');
  const errEmail=document.getElementById('err-email');
  const errMessage=document.getElementById('err-message');
  const app=document.getElementById('app');
  const successScreen=document.getElementById('success-screen');
  const successDetail=document.getElementById('success-detail');
  const backBtn=document.getElementById('back-btn');
  const toast=document.getElementById('toast');
  let tasks=[];
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
  function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(tasks))}
  function load(){try{tasks=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]')||[]}catch(e){tasks=[]}}
  function showToast(txt){toast.textContent=txt;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200)}
  function validateEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)}
  function simulateServerSubmit(formData){return new Promise((resolve)=>{setTimeout(()=>resolve({ok:true,ref:'REF'+Date.now().toString(36).toUpperCase().slice(0,6)}),900)})}
  contactForm.addEventListener('submit',function(e){
    e.preventDefault();
    errName.textContent='';errEmail.textContent='';errMessage.textContent='';
    let valid=true;
    if(!nameEl.value.trim()){errName.textContent='Please enter your name';valid=false}
    if(!emailEl.value.trim()){errEmail.textContent='Please enter your email';valid=false}
    else if(!validateEmail(emailEl.value.trim())){errEmail.textContent='Enter a valid email';valid=false}
    if(!messageEl.value.trim()){errMessage.textContent='Please enter a message';valid=false}
    if(!valid)return;
    const fd=new FormData(contactForm);
    Array.from(contactForm.elements).forEach(i=>i.disabled=true);
    const prevText=sendBtn.textContent;
    sendBtn.textContent='Sending...';
    simulateServerSubmit(fd).then(resp=>{
      Array.from(contactForm.elements).forEach(i=>i.disabled=false);
      sendBtn.textContent=prevText;
      if(resp&&resp.ok){
        history.replaceState({},'',location.pathname);
        app.classList.add('hidden');
        successDetail.textContent='Reference: '+(resp.ref||'—');
        successScreen.classList.remove('hidden');
      } else {
        showToast('Submission failed');
      }
    }).catch(()=>{Array.from(contactForm.elements).forEach(i=>i.disabled=false);sendBtn.textContent=prevText;showToast('Network error')});
  });
  backBtn.addEventListener('click',function(){successScreen.classList.add('hidden');app.classList.remove('hidden');contactForm.reset();});
  function render(filter='all',q=''){
    todoList.innerHTML='';
    const ql=q.trim().toLowerCase();
    const visible=tasks.filter(t=>{
      if(filter==='active'&&t.done)return false;
      if(filter==='completed'&&!t.done)return false;
      if(ql&&!t.title.toLowerCase().includes(ql))return false;
      return true;
    });
    if(visible.length===0){
      const li=document.createElement('li');li.className='todo-item';li.innerHTML='<div class="left"><div><em>No tasks yet</em></div></div>';todoList.appendChild(li);return;
    }
    visible.forEach(t=>{
      const li=document.createElement('li');li.className='todo-item';
      const left=document.createElement('div');left.className='left';
      const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!t.done;cb.addEventListener('change',()=>{t.done=cb.checked;save();render(currentFilter,searchInput.value)});
      const title=document.createElement('div');title.style.flex='1';
      if(t.editing){
        const input=document.createElement('input');input.className='todo-edit';input.value=t.title;
        input.addEventListener('keydown',ev=>{if(ev.key==='Enter'){t.title=input.value.trim()||t.title;t.editing=false;save();render(currentFilter,searchInput.value)}if(ev.key==='Escape'){t.editing=false;render(currentFilter,searchInput.value)}});
        input.addEventListener('blur',()=>{t.title=input.value.trim()||t.title;t.editing=false;save();render(currentFilter,searchInput.value)});
        title.appendChild(input);setTimeout(()=>input.focus(),10);
      } else {
        const span=document.createElement('div');span.className='todo-title';span.textContent=t.title;if(t.done)span.style.textDecoration='line-through';title.appendChild(span);
      }
      left.appendChild(cb);left.appendChild(title);
      const actions=document.createElement('div');actions.className='todo-actions';
      const editBtn=document.createElement('button');editBtn.className='icon-btn';editBtn.innerHTML='✎';editBtn.addEventListener('click',()=>{t.editing=true;render(currentFilter,searchInput.value)});
      const delBtn=document.createElement('button');delBtn.className='icon-btn';delBtn.innerHTML='🗑';delBtn.addEventListener('click',()=>{tasks=tasks.filter(x=>x.id!==t.id);save();render(currentFilter,searchInput.value);showToast('Task deleted')});
      actions.appendChild(editBtn);actions.appendChild(delBtn);
      li.appendChild(left);li.appendChild(actions);todoList.appendChild(li);
    });
  }
  function addTask(v){const t={id:uid(),title:v.trim(),done:false,editing:false};tasks.unshift(t);save();render(currentFilter,searchInput.value);showToast('Task added')}
  const addAction=()=>{const v=todoInput.value;if(!v.trim())return;addTask(v);todoInput.value=''}
  addBtn.addEventListener('click',addAction);
  todoInput.addEventListener('keydown',e=>{if(e.key==='Enter'){const v=todoInput.value;if(!v.trim())return;addTask(v);todoInput.value=''}});
  let currentFilter='all';
  filters.forEach(btn=>btn.addEventListener('click',()=>{filters.forEach(b=>b.classList.remove('active'));btn.classList.add('active');currentFilter=btn.dataset.filter;render(currentFilter,searchInput.value)}));
  searchInput.addEventListener('input',()=>render(currentFilter,searchInput.value));
  clearCompletedBtn.addEventListener('click',()=>{tasks=tasks.filter(t=>!t.done);save();render(currentFilter,searchInput.value);showToast('Completed cleared')});
  exportBtn.addEventListener('click',()=>{const blob=new Blob([JSON.stringify(tasks,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='todo-export.json';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url)});
  importInput.addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const reader=new FileReader();reader.onload=function(){try{const incoming=JSON.parse(reader.result);if(Array.isArray(incoming)){tasks=incoming.concat(tasks);save();render(currentFilter,searchInput.value);showToast('Imported tasks')}}catch(err){showToast('Invalid JSON')};};reader.readAsText(f);importInput.value=''});
  load();render();
})();
