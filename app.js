/* -------------------------
   Demo data / helpers
--------------------------*/

const demoFriends = [
  { id: "f1", name: "Pooja",   online: true,  avatar: "images/profile5.png" },
  { id: "f2", name: "Stephen", online: true,  avatar: "images/profile1.png" },
  { id: "f3", name: "Priya",   online: false, avatar: "images/profile6.png" },
  { id: "f4", name: "John Doe",online: false, avatar: "images/profile2.png" },
];

let demoRequests = [
  { id: "r1", name: "Rahul",  avatar: "images/profile4.png" },
  { id: "r2", name: "Aisha",  avatar: "images/profile7.png" },
];

const state = {
  friends: [...demoFriends],
  requests: [...demoRequests],
  activePeer: null,
  chats: {} // id -> messages[]
};

function el(html){
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

/* -------------------------
   Left Panel: Tabs + Lists
--------------------------*/
const friendsList = document.getElementById('friendsList');
const requestsList = document.getElementById('requestsList');

function renderFriends(){
  friendsList.innerHTML = "";
  state.friends.forEach(f => {
    const li = el(`
      <li class="person" data-id="${f.id}">
        <img class="avatar" src="${f.avatar}" alt="${f.name}">
        <div class="meta">
          <div class="name">${f.name}</div>
          <div class="status">
            <span class="dot ${f.online ? 'online' : 'offline'}"></span>
            ${f.online ? 'online' : 'offline'}
          </div>
        </div>
        <div class="row-actions">
          <button class="btn ghost" data-action="open">Open</button>
        </div>
      </li>
    `);
    li.querySelector('[data-action="open"]').addEventListener('click', () => openChat(f.id));
    li.addEventListener('dblclick', () => openChat(f.id));
    friendsList.appendChild(li);
  });
}
function renderRequests(){
  requestsList.innerHTML = "";
  state.requests.forEach(r => {
    const li = el(`
      <li class="person" data-id="${r.id}">
        <img class="avatar" src="${r.avatar}" alt="${r.name}">
        <div class="meta">
          <div class="name">${r.name}</div>
          <div class="status">wants to connect</div>
        </div>
        <div class="row-actions">
          <button class="btn success" data-action="accept">Accept</button>
          <button class="btn danger"  data-action="decline">Decline</button>
        </div>
      </li>
    `);
    li.querySelector('[data-action="accept"]').addEventListener('click', () => acceptRequest(r.id));
    li.querySelector('[data-action="decline"]').addEventListener('click', () => declineRequest(r.id));
    requestsList.appendChild(li);
  });
}

function acceptRequest(id){
  const idx = state.requests.findIndex(r => r.id === id);
  if (idx === -1) return;
  const req = state.requests.splice(idx,1)[0];
  // convert request to friend
  state.friends.unshift({
    id: "f_" + req.id,
    name: req.name,
    online: Math.random() > .5,
    avatar: req.avatar
  });
  alert("Friend request accepted ✅");
  renderRequests();
  renderFriends();
}

function declineRequest(id){
  const idx = state.requests.findIndex(r => r.id === id);
  if (idx === -1) return;
  state.requests.splice(idx,1);
  alert("Friend request declined ❌");
  renderRequests();
}

/* Tabs */
document.querySelectorAll('.tab').forEach(tab=>{
  tab.addEventListener('click', ()=>{
    document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c=>c.classList.remove('active'));
    tab.classList.add('active');
    const key = tab.dataset.tab;
    document.getElementById(key+'Tab').classList.add('active');
  });
});

/* Add dummy friend (for testing) */
document.getElementById('addDummyFriend').addEventListener('click', ()=>{
  const n = Math.floor(Math.random()*90)+10;
  const f = {
    id: "f_new_" + Date.now(),
    name: "New Friend " + (state.friends.length + 1),
    online: Math.random() > .5,
    avatar: `https://i.pravatar.cc/100?img=${n}`
  };
  state.friends.unshift(f);
  renderFriends();
});

/* -------------------------
   Chat Panel
--------------------------*/
const messagesEl = document.getElementById('messages');
const composer = document.getElementById('composer');
const messageInput = document.getElementById('messageInput');
const chatName = document.getElementById('chatName');
const chatStatus = document.getElementById('chatStatus');
const chatAvatar = document.getElementById('chatAvatar');

function openChat(friendId){
  const peer = state.friends.find(f=>f.id===friendId);
  if (!peer) return;
  state.activePeer = peer.id;
  chatName.textContent = peer.name;
  chatStatus.textContent = peer.online ? "online" : "offline";
  chatAvatar.src = peer.avatar;
  chatAvatar.alt = peer.name;

  messagesEl.innerHTML = "";
  const msgs = state.chats[peer.id] ?? (state.chats[peer.id] = seedMessages(peer.name));
  msgs.forEach(m => renderMessage(m));
  scrollToBottom();
}

function seedMessages(name){
  // one-time demo messages
  return [
    { who:"them", text:`Hey, see you at 5 PM`, time:"12:30" },
    { who:"you",  text:`Sure, see you then!`,  time:"12:31" },
    { who:"them", text:`Great, looking forward to it!`, time:"12:32" },
  ];
}

function renderMessage({who, text, time}){
  const div = el(`<div class="msg ${who}">
      <div class="body">${escapeHtml(text)}</div>
      <span class="time">${time || hhmm()}</span>
    </div>`);
  messagesEl.appendChild(div);
}
function hhmm(){
  const d=new Date(); return d.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
}
function escapeHtml(str){
  return str.replace(/[&<>"']/g, (m)=>({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[m]));
}

composer.addEventListener('submit', e=>{
  e.preventDefault();
  if(!state.activePeer){ alert("Pick a friend first."); return; }
  const text = messageInput.value.trim();
  if(!text) return;
  const msg = { who:"you", text, time:hhmm() };
  state.chats[state.activePeer].push(msg);
  renderMessage(msg);
  messageInput.value = "";
  scrollToBottom();
  fakeAutoReply();
});

function scrollToBottom(){ messagesEl.scrollTop = messagesEl.scrollHeight; }

/* playful emoji button */
document.getElementById('emojiBtn').addEventListener('click', ()=>{
  const choices = ["😀","😎","🔥","🎉","👍","❤️","🙏","💡"];
  messageInput.value += (messageInput.value ? " " : "") + choices[Math.floor(Math.random()*choices.length)];
  messageInput.focus();
});

/* simple bot auto-reply */
function fakeAutoReply(){
  const id = state.activePeer;
  setTimeout(()=>{
    const reply = { who:"them", text:"👍 Got it!", time:hhmm() };
    state.chats[id].push(reply);
    // still on same chat?
    if(state.activePeer===id) { renderMessage(reply); scrollToBottom(); }
  }, 800);
}

/* -------------------------
   Global search (filter friends)
--------------------------*/
document.getElementById('globalSearch').addEventListener('input', (e)=>{
  const q = e.target.value.toLowerCase();
  [...friendsList.children].forEach(li=>{
    const name = li.querySelector('.name').textContent.toLowerCase();
    li.style.display = name.includes(q) ? "" : "none";
  });
});

/* -------------------------
   Map & Location (Leaflet + Nominatim)
--------------------------*/

const map = L.map('map', { zoomControl:true }).setView([22.9734, 78.6569], 5); // India-ish
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

let marker;

function setPin(lat, lng, label="Selected location"){
  if (marker) map.removeLayer(marker);
  marker = L.marker([lat, lng]).addTo(map).bindPopup(label).openPopup();
  map.setView([lat, lng], 13);
}

document.getElementById('useMyLocation').addEventListener('click', ()=>{
  if(!navigator.geolocation){ return alert("Geolocation not supported"); }
  navigator.geolocation.getCurrentPosition(pos=>{
    const { latitude, longitude } = pos.coords;
    setPin(latitude, longitude, "📍 You are here");
  }, err=>{
    alert("Unable to access your location");
    console.error(err);
  }, { enableHighAccuracy:true, timeout:10000 });
});

document.getElementById('goLocation').addEventListener('click', ()=> {
  const q = document.getElementById('locationSearch').value.trim();
  if(!q) return;
  searchLocation(q);
});

document.getElementById('locationSearch').addEventListener('keydown', (e)=>{
  if(e.key === 'Enter'){ e.preventDefault(); document.getElementById('goLocation').click(); }
});

function searchLocation(q){
  // Nominatim (OpenStreetMap) — no key required
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`;
  fetch(url, { headers:{ "Accept-Language":"en" }})
    .then(r=>r.json())
    .then(list=>{
      if(!list || !list.length) return alert("Location not found");
      const { lat, lon, display_name } = list[0];
      setPin(parseFloat(lat), parseFloat(lon), `📍 ${display_name}`);
    })
    .catch(err=>{
      console.error(err);
      alert("Search failed. Check your internet connection.");
    });
}
/* -------------------------
   Dark/Light Mode Toggle
--------------------------*/
const toggleBtn = document.getElementById("theme-toggle");
const body = document.body;

// Load saved theme on startup
if (localStorage.getItem("theme") === "dark") {
  body.classList.add("dark-mode");
  toggleBtn.textContent = "☀️";
}

// Toggle theme when button clicked
toggleBtn.addEventListener("click", () => {
  body.classList.toggle("dark-mode");
  if (body.classList.contains("dark-mode")) {
    toggleBtn.textContent = "☀️";
    localStorage.setItem("theme", "dark");
  } else {
    toggleBtn.textContent = "🌙";
    localStorage.setItem("theme", "light");
  }
});



/* -------------------------
   Boot
--------------------------*/
renderFriends();
renderRequests();
