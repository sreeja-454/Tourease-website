// Tourease interactive JS (Local Storage based)
// Utility helpers
function qs(sel){ return document.querySelector(sel); }
function qsa(sel){ return Array.from(document.querySelectorAll(sel)); }

// Simple auth using localStorage
const authKey = 'tourease_users';
const sessionKey = 'tourease_session';

function loadUsers(){ return JSON.parse(localStorage.getItem(authKey) || '[]'); }
function saveUsers(u){ localStorage.setItem(authKey, JSON.stringify(u)); }

function registerUser(name,email,password){
  const users = loadUsers();
  if(users.find(x=>x.email===email)) return {ok:false, msg:'Email already registered'};
  users.push({name,email,password});
  saveUsers(users);
  return {ok:true};
}

function loginUser(email,password){
  const users = loadUsers();
  const user = users.find(x=>x.email===email && x.password===password);
  if(user){ localStorage.setItem(sessionKey, JSON.stringify({email:user.email,name:user.name})); return {ok:true, user}; }
  return {ok:false, msg:'Invalid credentials'};
}

function logout(){ localStorage.removeItem(sessionKey); updateAuthLinks(); }

function currentUser(){ return JSON.parse(localStorage.getItem(sessionKey) || 'null'); }

function updateAuthLinks(){
  const user = currentUser();
  const loginLink = qs('#login-link');
  if(loginLink){ loginLink.textContent = user ? 'Logout' : 'Login'; loginLink.href = user ? '#' : 'login.html'; }
  if(user){
    loginLink.addEventListener('click', (e)=>{ e.preventDefault(); if(confirm('Logout?')){ logout(); location.href='index.html'; } });
  }
  // show welcome on trips page
  const welcome = qs('#user-welcome');
  if(welcome){ welcome.textContent = user ? 'Logged in as: ' + user.name : 'Please login to save trips.'; }
}

document.addEventListener('DOMContentLoaded', ()=>{
  updateAuthLinks();
  // Attach register/login forms if present
  const regForm = qs('#register-form');
  if(regForm){
    regForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      const name = qs('#reg-name').value.trim();
      const email = qs('#reg-email').value.trim();
      const pass = qs('#reg-pass').value;
      const res = registerUser(name,email,pass);
      const msg = qs('#auth-msg') || document.createElement('div');
      msg.className = 'notice';
      if(res.ok){ msg.textContent = 'Registration successful. You can now login.'; localStorage.setItem('last_registered', email); regForm.reset(); }
      else { msg.textContent = res.msg; }
      if(!qs('#auth-msg')) document.querySelector('.container').appendChild(msg);
    });
  }

  const loginForm = qs('#login-form');
  if(loginForm){
    loginForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      const email = qs('#login-email').value.trim();
      const pass = qs('#login-pass').value;
      const res = loginUser(email,pass);
      const msg = qs('#auth-msg') || document.createElement('div');
      msg.className = 'notice';
      if(res.ok){ msg.textContent = 'Login successful.'; loginForm.reset(); updateAuthLinks(); setTimeout(()=>location.href='trips.html',600); }
      else { msg.textContent = res.msg; }
      if(!qs('#auth-msg')) document.querySelector('.container').appendChild(msg);
    });
  }

  // Trip planner logic (localStorage)
  const tripsKey = 'tourease_trips';
  function loadTrips(){ return JSON.parse(localStorage.getItem(tripsKey) || '[]'); }
  function saveTrips(t){ localStorage.setItem(tripsKey, JSON.stringify(t)); }

  const tripForm = qs('#trip-form');
  if(tripForm){
    tripForm.addEventListener('submit', (e)=>{
      e.preventDefault();
      const user = currentUser();
      if(!user){ alert('Please login to save a trip'); location.href='login.html'; return; }
      const title = qs('#trip-title').value.trim();
      const start = qs('#start-date').value;
      const end = qs('#end-date').value;
      const budget = qs('#budget').value;
      const trips = loadTrips();
      trips.push({id:Date.now(), user: user.email, name:user.name, title, start, end, budget});
      saveTrips(trips);
      qs('#trip-form').reset();
      renderTrips();
      alert('Trip saved');
    });
    renderTrips();
  }

  function renderTrips(){
    const list = qs('#trips-list');
    if(!list) return;
    const user = currentUser();
    const trips = loadTrips().filter(t => user && t.user === user.email);
    list.innerHTML = '';
    if(trips.length === 0){ list.innerHTML = '<p>No trips found.</p>'; return; }
    trips.forEach(t => {
      const div = document.createElement('div');
      div.className = 'trip';
      div.innerHTML = `<strong>${t.title}</strong> <div>Start: ${t.start} | End: ${t.end} | Budget: ₹${t.budget}</div>`;
      list.appendChild(div);
    });
  }

  // Feedback logic
  const fbKey = 'tourease_feedback';
  function loadFeedback(){ return JSON.parse(localStorage.getItem(fbKey) || '[]'); }
  function saveFeedback(f){ localStorage.setItem(fbKey, JSON.stringify(f)); }

  const fbForm = qs('#feedback-form');
  if(fbForm){
    fbForm.addEventListener('submit',(e)=>{
      e.preventDefault();
      const name = qs('#fb-name').value.trim();
      const msg = qs('#fb-message').value.trim();
      const f = loadFeedback();
      f.unshift({id:Date.now(), name, msg});
      saveFeedback(f);
      fbForm.reset();
      renderFeedback();
      alert('Thanks for your feedback!');
    });
    renderFeedback();
  }

  function renderFeedback(){
    const ul = qs('#feedback-list');
    if(!ul) return;
    const f = loadFeedback();
    ul.innerHTML = '';
    if(f.length === 0){ ul.innerHTML = '<li>No feedback yet.</li>'; return; }
    f.slice(0,10).forEach(item => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${item.name}</strong>: ${item.msg}`;
      ul.appendChild(li);
    });
  }

  // Auto-update login link text if present
  updateAuthLinks();
});