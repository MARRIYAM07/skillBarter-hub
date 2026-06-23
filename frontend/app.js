// ===== SKILL-BARTER HUB — MASTER APPLICATION CONTROLLER SCRIPTS =====

const App = (() => {

  const API_BASE = 'http://localhost:5000/api';

  // --- CORE INTEGRATED APPLICATION STATE OBJECT ---
  let state = {
    token: localStorage.getItem('token') || null,
    user: JSON.parse(localStorage.getItem('user')) || null,
    skills: [],
    activeCategory: 'All',
    currentPage: 'home',
    authTab: 'login',
    
    // Mock database tracking for registrations (Key: skillId)
    classRosters: {
      "65f1a2b3c4d5e6f7a8b9c001": [ // e.g. Python class with students
        { name: "Dev Sharma", email: "dev@example.com", dateJoined: "May 14, 2026" },
        { name: "Yuki Tanaka", email: "yuki@example.com", dateJoined: "May 16, 2026" }
      ],
      "65f1a2b3c4d5e6f7a8b9c002": [ // e.g. Canva Design class with students
        { name: "Alex Kim", email: "alex@example.com", dateJoined: "May 15, 2026" }
      ]
    },

    // Mock live broadcast feed archives
    classBroadcasts: {
      "65f1a2b3c4d5e6f7a8b9c001": [
        { message: "Welcome team! Here is our standard meeting workspace: meet.google.com/abc-defg-hij", timestamp: "Yesterday" }
      ]
    },

    upcomingSessions: [
      { id: 101, name: 'UI/UX Wireframing', user: 'Sara Patel', date: 'Tomorrow, 4:00 PM', emoji: '🎨', role: 'learning' },
      { id: 102, name: 'Advanced Python OOP', user: 'Dev Sharma', date: 'Friday, 2:30 PM', emoji: '🐍', role: 'teaching' }
    ],
    transactions: [
      { type: 'earn', title: 'Taught Python to Dev Sharma', date: 'May 12, 2026', credits: 2, icon: '🐍' },
      { type: 'spend', title: 'Booked: Italian Cooking with Marco', date: 'May 10, 2026', credits: -1, icon: '🍝' },
      { type: 'earn', title: 'Taught Basic Guitar to James Wu', date: 'May 04, 2026', credits: 1, icon: '🎸' }
    ]
  };

  const CATEGORIES = ['All', 'Technology', 'Design', 'Music', 'Languages', 'Fitness', 'Cooking', 'Academic', 'Other'];

  // --- APP INITIALIZER RUNTIME HOOK ---
  async function init() {
    setupGlobalNavigationTriggers();
    await loadMasterSkillsetsFromBackend();
    renderActiveViewContexts();
    updateNavigationAuthStateDisplay();
  }

  function setupGlobalNavigationTriggers() {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', e => {
        e.preventDefault();
        goTo(link.dataset.page);
      });
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  }

  async function loadMasterSkillsetsFromBackend() {
    try {
      const response = await fetch(`${API_BASE}/skills`);
      state.skills = await response.json();
      
      // Dynamic fallback injector: Ensure every skill item has a mock tracking registry entry
      state.skills.forEach(s => {
        if (!state.classRosters[s._id]) state.classRosters[s._id] = [];
        if (!state.classBroadcasts[s._id]) state.classBroadcasts[s._id] = [];
      });
    } catch (err) {
      toast('❌ Service mapping configuration lookup timeout.');
    }
  }

  function goTo(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

    const targetSection = document.getElementById('page-' + page);
    if (targetSection) targetSection.classList.add('active');

    const activeMenuNode = document.querySelector(`[data-page="${page}"]`);
    if (activeMenuNode) activeMenuNode.classList.add('active');

    state.currentPage = page;
    renderActiveViewContexts();
  }

  function renderActiveViewContexts() {
    if (state.currentPage === 'home') renderFeaturedHomeGrid();
    if (state.currentPage === 'marketplace') { renderCategoriesSelectorBar(); renderMarketplaceGrid(); }
    if (state.currentPage === 'wallet') renderWalletAccountingView();
    if (state.currentPage === 'profile') renderProfileCRUDLayout();
  }

  // --- CORE SYSTEM DISCOVER LOOKUPS INTERFACE RENDERING ---
  function renderFeaturedHomeGrid() {
    const grid = document.getElementById('featured-grid');
    if (grid) grid.innerHTML = state.skills.slice(0, 6).map(s => generateSkillCardHTML(s)).join('');
  }

  function renderMarketplaceGrid() {
    const grid = document.getElementById('marketplace-grid');
    if (!grid) return;
    const filtered = state.activeCategory === 'All' ? state.skills : state.skills.filter(s => s.category === state.activeCategory);
    grid.innerHTML = filtered.length ? filtered.map(s => generateSkillCardHTML(s)).join('') : `<div class="empty-state" style="grid-column: 1/-1;"><p>No opportunities matching this filter index.</p></div>`;
  }

  function renderCategoriesSelectorBar() {
    const bar = document.getElementById('categories-bar');
    if (bar) bar.innerHTML = CATEGORIES.map(c => `<button class="cat-chip ${state.activeCategory === c ? 'active' : ''}" onclick="App.setCategory('${c}')">${c}</button>`).join('');
  }

  function setCategory(cat) { state.activeCategory = cat; renderCategoriesSelectorBar(); renderMarketplaceGrid(); }

  function generateSkillCardHTML(skill) {
    const isOwner = state.user && skill.owner === state.user.id;
    return `
      <div class="skill-card" onclick="App.openSkillDetails('${skill._id}')">
        <div class="skill-card-top">
          <span class="skill-emoji">${skill.emoji || '✨'}</span>
          <span class="skill-cat-badge">${skill.category}</span>
        </div>
        <div class="skill-name">${skill.name}</div>
        <div class="skill-desc">${skill.desc}</div>
        <div class="skill-card-footer">
          <div class="skill-user">
            <div class="skill-avatar">${skill.initials || '??'}</div>
            <div>
              <div class="skill-username">${skill.ownerName} ${isOwner ? '<b style="color:var(--accent2); font-size:11px;">[Owner]</b>':''}</div>
              <div class="skill-rating">⭐ 5.0 (Active)</div>
            </div>
          </div>
          <div class="skill-cost">⚡ ${skill.hours || 1}h/wk</div>
        </div>
      </div>
    `;
  }

  // --- USER WALLET ACCOUNTING ELEMENT CONTROLS ---
  function renderWalletAccountingView() {
    if (state.user) {
      document.getElementById('wallet-balance-val').innerText = `${state.user.credits || 0} hours`;
      document.getElementById('wallet-stat-earned').innerText = `${state.user.totalEarned || 0}h`;
      document.getElementById('wallet-stat-spent').innerText = `${state.user.totalSpent || 0}h`;
      document.getElementById('wallet-stat-done').innerText = state.user.sessionsDone || 0;
    }
    const historyList = document.getElementById('transaction-history-list');
    if (historyList) {
      historyList.innerHTML = state.transactions.map(t => `
        <div class="transaction-item">
          <div style="display:flex; align-items:center; gap:12px;">
            <div class="transaction-icon">${t.icon}</div>
            <div>
              <div class="transaction-title">${t.title}</div>
              <div class="transaction-date">${t.date}</div>
            </div>
          </div>
          <div class="transaction-amount ${t.type}">${t.credits > 0 ? '+' : ''}${t.credits}h</div>
        </div>
      `).join('');
    }
  }

  // --- PROFILE OPERATION WORKFLOW MANAGEMENTS ---
  function renderProfileCRUDLayout() {
    const unauthSection = document.getElementById('profile-unauth');
    const authSection = document.getElementById('profile-auth');

    if (!state.token) { unauthSection.style.display = 'block'; authSection.style.display = 'none'; return; }
    unauthSection.style.display = 'none'; authSection.style.display = 'grid';

    renderOwnedCRUDGridStack();
    renderStaticUpcomingSessionsStack();
    toggleDeleteVerificationView(false);
  }

  function renderOwnedCRUDGridStack() {
    const container = document.getElementById('my-crud-skills-container');
    if (!container) return;
    const mySkills = state.skills.filter(s => s.owner === state.user.id);

    if (!mySkills.length) { container.innerHTML = `<div class="empty-state"><p>You haven't listed any skillset offerings yet.</p></div>`; return; }

    container.innerHTML = mySkills.map(s => {
      const students = state.classRosters[s._id] || [];
      const feeds = state.classBroadcasts[s._id] || [];

      return `
      <div class="crud-manage-card" style="margin-bottom: 2rem; border-left: 4px solid var(--accent); position: relative;">
        <div style="display:flex; gap:8px; margin-bottom: 0.75rem;">
          <input type="text" class="form-input" style="width:50px; font-size:20px; text-align:center; margin:0;" id="crud-emoji-${s._id}" value="${s.emoji}">
          <input type="text" class="form-input" style="flex:1; font-weight:700; margin:0;" id="crud-name-${s._id}" value="${s.name}">
        </div>
        <textarea class="form-input" style="margin-bottom:0.75rem;" id="crud-desc-${s._id}" rows="2">${s.desc}</textarea>
        
        <div class="crud-actions-row" style="margin-bottom: 1.25rem;">
          <button class="btn-danger-action" onclick="App.deleteSkill('${s._id}')">Delete Listing</button>
          <button class="btn-save-action" onclick="App.updateSkill('${s._id}')">Save Changes</button>
        </div>

        <div class="classroom-workspace-box" style="background: rgba(14,14,14,0.02); border: 1px solid var(--border); padding: 1rem; border-radius: 8px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
            <span style="font-size: 13px; font-weight: 700; color: var(--ink-soft);">👥 Registered Students: <b style="color: var(--accent2); font-size:14px;">${students.length}</b></span>
            <button class="btn-ghost" style="padding: 2px 8px; font-size: 11px;" onclick="App.toggleRosterView('${s._id}')">Toggle Student List</button>
          </div>

          <div id="roster-list-${s._id}" style="display:none; font-size:12px; background:#fff; padding:8px; border-radius:6px; margin-bottom:1rem; border:1px solid var(--border);">
            ${students.length === 0 ? '<i style="color:var(--ink-muted)">No students signed up yet.</i>' : students.map(student => `
              <div style="display:flex; justify-content:space-between; padding:4px 0; border-bottom:1px dashed var(--border);">
                <span><b>${student.name}</b> (${student.email})</span>
                <span style="color:var(--ink-muted); font-size:11px;">Joined: ${student.dateJoined}</span>
              </div>
            `).join('')}
          </div>

          <div class="broadcast-chatbox-wrapper">
            <label style="font-size: 11px; font-weight: 700; display: block; margin-bottom: 4px; color: var(--ink-muted);">BROADCAST NOTIFICATIONS (Google Meet/Zoom Links):</label>
            <div style="display: flex; gap: 6px;">
              <input type="text" class="form-input" style="margin:0; font-size:12px; padding:6px;" id="broadcast-input-${s._id}" placeholder="Paste virtual classroom link or announcement here..." />
              <button class="btn-primary" style="padding: 0 12px; font-size: 12px; border-radius:6px;" onclick="App.submitClassBroadcast('${s._id}')">Send</button>
            </div>

            <div id="broadcast-feed-${s._id}" style="margin-top: 8px; font-size: 12px; color: var(--ink-soft); max-height:80px; overflow-y:auto;">
              ${feeds.map(f => `
                <div style="background:#fff; border:1px solid var(--border); border-radius:4px; padding:6px; margin-top:4px; line-height:1.4;">
                  🚀 <b>Link/Alert:</b> ${f.message} <span style="float:right; font-size:10px; color:var(--ink-muted);">${f.timestamp}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

      </div>
    `;}).join('');
  }

  function toggleRosterView(id) {
    const roster = document.getElementById(`roster-list-${id}`);
    if (roster) roster.style.display = roster.style.display === 'none' ? 'block' : 'none';
  }

  function submitClassBroadcast(skillId) {
    const input = document.getElementById(`broadcast-input-${skillId}`);
    if (!input || !input.value.trim()) {
      toast('❌ Input announcement box cannot be blank.');
      return;
    }

    const students = state.classRosters[skillId] || [];
    if (students.length === 0) {
      toast('⚠️ Cannot broadcast link: No students registered yet.');
      return;
    }

    const newMessageText = input.value.trim();
    
    if (!state.classBroadcasts[skillId]) state.classBroadcasts[skillId] = [];
    state.classBroadcasts[skillId].unshift({
      message: newMessageText,
      timestamp: "Just Now"
    });

    input.value = ''; 
    renderOwnedCRUDGridStack(); 
    toast('🚀 Notification updates broadcasted out to all registered users!');
  }

  function renderStaticUpcomingSessionsStack() {
    const el = document.getElementById('upcoming-sessions-stack');
    if (!el) return;
    el.innerHTML = state.upcomingSessions.map(s => `
      <div class="session-card">
        <span class="session-badge badge-${s.role}">${s.role.toUpperCase()}</span>
        <div style="display:flex; align-items:center; gap:10px; margin-top:8px;">
          <span style="font-size:24px;">${s.emoji}</span>
          <div>
            <div style="font-weight:700;">${s.name}</div>
            <div style="font-size:13px; color:var(--ink-soft);">${s.role === 'learning' ? 'Teacher' : 'Student'}: ${s.user} — 📅 ${s.date}</div>
          </div>
        </div>
      </div>
    `).join('');
  }

  // --- CRUD ATOMIC REQUEST RECEPTORS ---
  async function addSkill() {
    const name = document.getElementById('new-skill-name').value.trim();
    const emoji = document.getElementById('new-skill-emoji').value.trim();
    const desc = document.getElementById('new-skill-desc').value.trim();
    const category = document.getElementById('new-skill-cat').value;
    const hours = document.getElementById('new-skill-hours').value;

    if (!name || !desc || !category) { toast('❌ Please complete the title, category, and description fields.'); return; }

    try {
      const res = await fetch(`${API_BASE}/skills`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${state.token}` },
        body: JSON.stringify({
          name, category, desc, hours, emoji: emoji || '✨',
          ownerName: state.user.name,
          initials: state.user.name.split(' ').map(n=>n[0]).join('').toUpperCase()
        })
      });
      if (res.ok) {
        toast('✨ Service listing compiled and published!');
        document.getElementById('new-skill-name').value = '';
        document.getElementById('new-skill-emoji').value = '';
        document.getElementById('new-skill-desc').value = '';
        document.getElementById('new-skill-cat').value = '';
        await loadMasterSkillsetsFromBackend();
        renderProfileCRUDLayout();
      }
    } catch (err) { toast('Error writing resource item record.'); }
  }

  async function updateSkill(id) {
    const name = document.getElementById(`crud-name-${id}`).value.trim();
    const emoji = document.getElementById(`crud-emoji-${id}`).value.trim();
    const desc = document.getElementById(`crud-desc-${id}`).value.trim();

    try {
      const res = await fetch(`${API_BASE}/skills/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${state.token}` },
        body: JSON.stringify({ name, emoji, desc })
      });
      if (res.ok) { toast('✅ Skill details updated!'); await loadMasterSkillsetsFromBackend(); }
    } catch (err) { toast('Failed to modify database document configuration.'); }
  }

  async function deleteSkill(id) {
    if (!confirm('Permanently delete this skill listing? This action cannot be undone.')) return;
    try {
      const res = await fetch(`${API_BASE}/skills/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${state.token}` }
      });
      if (res.ok) { toast('🗑️ Skill listing permanently removed.'); await loadMasterSkillsetsFromBackend(); renderProfileCRUDLayout(); }
    } catch (err) { toast('Deletion payload rejected.'); }
  }

  function openSkillDetails(id) {
    const target = state.skills.find(s => s._id === id);
    if (!target) return;
    const overlay = document.getElementById('modal-overlay');
    const content = document.getElementById('modal-content');

    const isOwner = state.user && target.owner === state.user.id;

    content.innerHTML = `
      <div style="font-size:44px; margin-bottom:1rem;">${target.emoji}</div>
      <h2 style="font-family:var(--font-display); font-size:26px; margin-bottom:0.5rem;">${target.name}</h2>
      <span class="skill-cat-badge" style="display:inline-block; margin-bottom:1.25rem;">${target.category}</span>
      <p style="color:var(--ink-soft); line-height:1.6; margin-bottom:2.25rem;">${target.desc}</p>
      <div style="display:flex; justify-content:space-between; align-items:center; border-top:1px solid var(--border); padding-top:1.25rem;">
        <span>Instructor: <b>${target.ownerName}</b> ${isOwner ? '<i style="color:var(--ink-muted)">(You)</i>' : ''}</span>
        ${
          isOwner 
          ? `<button class="btn-ghost" style="color:var(--ink-muted); border:1px solid var(--border); cursor: not-allowed;" disabled>Your Own Listing</button>` 
          : `<button class="btn-primary" onclick="App.bookSession('${target._id}')">Book Barter (⚡ ${target.hours || 1}h)</button>`
        }
      </div>
    `;
    overlay.classList.add('show');
  }

  // --- WALLET DEDUCTION & TRANSACTION LOG ENGINE ---
  function bookSession(id) {
    if (!state.token || !state.user) {
      closeModal();                     
      openAuthModal();                  
      toast('🔒 Please sign into your account to book barter sessions.'); 
      return;
    }

    const target = state.skills.find(s => s._id === id);
    if (!target) return;

    // 1. Check if user has sufficient credits to register
    const hoursCost = parseInt(target.hours) || 1;
    if ((state.user.credits || 0) < hoursCost) {
      toast('❌ Insufficient credits! Teach a skill to earn more hours.');
      return;
    }

    // 2. Perform Account Balance Calculations
    state.user.credits = (state.user.credits || 0) - hoursCost;
    state.user.totalSpent = (state.user.totalSpent || 0) + hoursCost;

    // Update localStorage cache database so changes persist on subsequent logins
    localStorage.setItem('user', JSON.stringify(state.user));

    // 3. Prepend a new record item directly into the ledger transactions array stack
    state.transactions.unshift({
      type: 'spend',
      title: `Booked: ${target.name} with ${target.ownerName}`,
      date: 'Just Now',
      credits: -hoursCost,
      icon: target.emoji || '✨'
    });

    // 4. Update the scheduled upcoming session panel tracker object
    state.upcomingSessions.unshift({
      id: Date.now(),
      name: target.name,
      user: target.ownerName,
      date: 'Just Now',
      emoji: target.emoji || '✨',
      role: 'learning'
    });
    
    // Simulate real-time roster updates for target teacher dashboard
    if (state.classRosters[id]) {
      const alreadyListed = state.classRosters[id].some(st => st.email === state.user.email);
      if (!alreadyListed) {
        state.classRosters[id].push({
          name: state.user.name,
          email: state.user.email,
          dateJoined: "Just Now"
        });
      }
    }

    closeModal(); 
    toast(`⏳ Session requested! Deducted ${hoursCost}h from your wallet balance.`); 

    // Synchronize UI view displays to show changes immediately
    updateNavigationAuthStateDisplay();
    renderActiveViewContexts();
  }
  
  function closeModal() { document.getElementById('modal-overlay').classList.remove('show'); }

  function toggleDeleteVerificationView(show) {
    const box = document.getElementById('delete-verification-box');
    if (!box) return;
    box.style.display = show ? 'block' : 'none';
    if (!show) {
      document.getElementById('delete-confirm-password').value = '';
    }
  }

  async function submitAccountDeletion() {
    const password = document.getElementById('delete-confirm-password').value;
    if (!password) {
      toast('❌ Verification password input is blank.');
      return;
    }

    if (!confirm('WARNING!\n\nAre you absolutely sure you want to permanently delete your account? All your published listings will be cleared immediately.')) {
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/auth/delete-account`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${state.token}` 
        },
        body: JSON.stringify({ password })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Identity verification sequence failed.');

      state.token = null; state.user = null;
      localStorage.clear();
      
      updateNavigationAuthStateDisplay();
      goTo('home');
      await loadMasterSkillsetsFromBackend();
      
      toast('🗑️ Your account was successfully deleted.');
    } catch (err) {
      toast(`❌ Error: ${err.message}`);
    }
  }

  function updateNavigationAuthStateDisplay() {
    const box = document.getElementById('nav-auth-box');
    if (!box) return;

    if (state.token && state.user) {
      box.innerHTML = `
        <div class="nav-wallet" onclick="App.goTo('wallet')" style="cursor:pointer; margin-right:8px;">
          <span class="nav-wallet-label">Wallet</span>
          <span class="nav-wallet-value">${state.user.credits || 0}h</span>
        </div>
        <span style="font-weight:700; font-size:13px; color:var(--ink-soft)">👤 ${state.user.name.split(' ')[0]}</span>
        <button class="btn-ghost" style="padding:4px 10px; font-size:12px;" onclick="App.logout()">Logout</button>
      `;
    } else {
      box.innerHTML = `<button class="btn-primary" style="padding:8px 16px;" onclick="App.openAuthModal()">Sign In</button>`;
    }
  }

  function openAuthModal() { document.getElementById('auth-modal-overlay').classList.add('show'); setAuthTab('login'); }
  function closeAuthModal() { document.getElementById('auth-modal-overlay').classList.remove('show'); }
  
  function setAuthTab(tab) {
    state.authTab = tab;
    document.getElementById('auth-login-fields').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('auth-register-fields').style.display = tab === 'register' ? 'block' : 'none';
    document.getElementById('auth-tab-login').className = tab === 'login' ? 'btn-primary' : 'btn-ghost';
    document.getElementById('auth-tab-register').className = tab === 'register' ? 'btn-primary' : 'btn-ghost';
  }

  async function submitLogin() {
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      storeSession(data.token, data.user);
    } catch (e) { toast(`❌ Access Denied: ${e.message}`); }
  }

  async function submitRegister() {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      storeSession(data.token, data.user);
    } catch (e) { toast(`❌ Registration Refused: ${e.message}`); }
  }

  function storeSession(token, user) {
    state.token = token; state.user = user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    updateNavigationAuthStateDisplay(); closeAuthModal(); renderActiveViewContexts();
    toast(`Welcome back, ${user.name}!`);
  }

  function logout() {
    state.token = null; state.user = null;
    localStorage.clear(); updateNavigationAuthStateDisplay(); goTo('home'); toast('Logged out safely.');
  }

  function toast(m) {
    const el = document.getElementById('toast');
    if (!el) return; el.innerText = m; el.classList.add('show');
    setTimeout(() => el.classList.remove('show'), 3000);
  }

  return {
  init,
  goTo,
  setCategory,
  openSkillDetails,
  bookSession,
  closeModal,

  openAuthModal,
  closeAuthModal,
  setAuthTab,
  submitLogin,
  submitRegister,
  logout,

  addSkill,
  updateSkill,
  deleteSkill,

  toggleRosterView,
  submitClassBroadcast,

  toggleDeleteVerificationView,
  submitAccountDeletion
};
})();

document.addEventListener('DOMContentLoaded', App.init);