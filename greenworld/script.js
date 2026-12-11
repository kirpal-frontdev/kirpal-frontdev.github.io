const AI_ANSWERS = {
  "Why do people litter?": "People litter for a mix of practical and psychological reasons. One major factor is convenience — if there are no nearby bins, people may drop rubbish rather than carry it. Social influence also plays a big role: when an area already has litter, it signals that littering is normal. A lack of personal responsibility, habits formed from a young age, and emotions like laziness or rushing all contribute. Overall, littering happens because of a combination of environment, social behaviour, and individual mindset.",
  "What is littering and why is it a problem?": "Littering is when people drop or leave waste in public places instead of putting it in a bin. It's a serious problem because it makes areas dirty and unsafe, harms wildlife who can ingest or become tangled in waste, pollutes waterways and soil, and costs communities millions in clean-up each year. It also creates a 'broken windows' effect — littered areas attract more litter, leading to a cycle of neglect.",
  "How do we stop littering?": "Stopping littering takes a mix of education, convenience, and accountability. Key steps include: placing more bins in public spaces, running awareness campaigns in schools and on social media, organising community clean-ups to build pride in local areas, and enforcing fines for littering in high-traffic zones. The most effective long-term change happens when convenience, awareness, and community pride all work together.",
  "How can I live eco-friendly?": "You can live eco-friendly by: reducing single-use plastic and choosing reusable alternatives, recycling correctly and composting food waste, conserving water and energy at home, supporting sustainable and ethical brands, choosing public transport or cycling where possible, eating less meat and more plant-based foods, and spreading awareness in your community. Every small action adds up!",
  "What are the effects of plastic pollution?": "Plastic pollution has devastating effects on our planet. It kills over 1 million sea birds and 100,000 marine mammals every year through ingestion and entanglement. Microplastics have been found in drinking water, food, and even human blood. Plastic breaks down slowly — a plastic bottle can take 450 years to decompose. It clogs waterways, damages ecosystems, and contaminates soil. Reducing plastic use is one of the most impactful things we can do for the environment."
};
const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};

// THEME
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  $('themeToggle').textContent = t === 'dark' ? '☀️' : '🌙';
}
applyTheme(store.get('gw-theme') || 'light');
$('themeToggle').addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next); store.set('gw-theme', next);
});

// MOBILE NAV
function toggleMobileNav() { $('mobileNav').classList.toggle('open'); }
document.querySelectorAll('#mobileNav a').forEach(a => a.addEventListener('click', () => $('mobileNav').classList.remove('open')));

// SIGN-UP STATE (demo only: only a "signed up" flag and first name are remembered, never the password)
function isSignedUp() { return store.get('gw-signed-up') === 'true'; }

// SIGN-UP MODAL
function resetSignupForm() {
  ['su-name', 'su-email', 'su-pass'].forEach(id => $(id).value = '');
  ['err-name', 'err-email', 'err-pass'].forEach(id => $(id).textContent = '');
}
function openModal() { hideSignupNotice(); $('signupModal').classList.add('open'); }
function closeModal() { $('signupModal').classList.remove('open'); }
function handleModalClick(e) { if (e.target === e.currentTarget) closeModal(); }
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
function submitSignup() {
  const name = $('su-name').value.trim(), email = $('su-email').value.trim(), pass = $('su-pass').value;
  let ok = true;
  ['err-name', 'err-email', 'err-pass'].forEach(id => $(id).textContent = '');
  if (!name) { $('err-name').textContent = 'Please enter your name'; ok = false; }
  if (!email || !/\S+@\S+\.\S+/.test(email)) { $('err-email').textContent = 'Please enter a valid email'; ok = false; }
  if (pass.length < 9) { $('err-pass').textContent = 'Password must be at least 9 characters'; ok = false; }
  if (ok) {
    store.set('gw-signed-up', 'true');
    store.set('gw-name', name);
    store.del('gw-chat');                         // drop any old chat that has the generic greeting
    $('aiMessages').innerHTML = greetingHTML();   // greeting now includes the user's name
    resetSignupForm();   // clear the fields so nothing is left behind
    closeModal();
    setTimeout(() => alert(`Welcome to GreenWorld, ${name}! 🌿 You can now use our AI chatbot.`), 50);
  }
}


// SIGN-UP NOTICE (shown when a visitor who hasn't signed up tries the chatbot)
(function injectNoticeStyles() {
  const s = document.createElement('style');
  s.textContent = `
  .gw-notice{position:fixed;bottom:104px;right:28px;z-index:310;width:min(320px,calc(100vw - 32px));background:var(--surface);color:var(--text);border:1px solid var(--border);border-left:4px solid var(--green);border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.18);padding:16px 18px;font-family:'DM Sans',sans-serif;font-size:.9rem;line-height:1.5;display:none;animation:slideUp .3s ease}
  .gw-notice.show{display:block}
  .gw-notice p{margin-bottom:12px}
  .gw-notice-actions{display:flex;gap:8px;align-items:center}
  .gw-notice .btn-signup{padding:6px 18px}
  .gw-notice-close{background:none;border:none;color:var(--text-muted);cursor:pointer;font-size:.85rem;padding:6px 8px}
  .gw-notice-close:hover{color:var(--green)}`;
  document.head.appendChild(s);
  const n = document.createElement('div');
  n.className = 'gw-notice'; n.id = 'signupNotice'; n.setAttribute('role', 'alert');
  n.innerHTML = '<p>🔒 Please sign up in order to use our AI chatbot.</p><div class="gw-notice-actions"><button class="btn-signup" onclick="openModal()">Sign Up</button><button class="gw-notice-close" onclick="hideSignupNotice()">Dismiss</button></div>';
  document.body.appendChild(n);
})();
let noticeTimer;
function showSignupNotice() {
  $('signupNotice').classList.add('show');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(hideSignupNotice, 6000);
}
function hideSignupNotice() { clearTimeout(noticeTimer); $('signupNotice').classList.remove('show'); }

// OLDER POSTS (home page only)
//assets
const olderPosts = [
  { img: '../assets/ocean-plastic-image.png', date: 'Jan 15, 2025', title: 'Protect Oceans from Plastic 🌊', excerpt: 'Reduce ocean pollution by cutting down on plastic use and supporting community clean-up efforts. Healthier oceans mean a healthier planet for future generations.' },
  { img: '../assets/tree-planting-image.png', date: 'Jan 10, 2025', title: 'Plant More Trees 🌳', excerpt: "Trees absorb carbon dioxide and help fight climate change. Here's how to get involved: plant trees, support reforestation projects, and help green our planet." },
  { img: '../assets/save-energy-image.png', date: 'Jan 5, 2025', title: 'Save Energy at Home ⚡', excerpt: 'Turn off unused lights and use energy-efficient appliances to reduce your carbon footprint. Small changes at home can make a big difference for the environment.' }
];
let postsExpanded = false;
function toggleOlderPosts() {
  const btn = $('olderBtn');
  if (postsExpanded) {
    document.querySelectorAll('.extra-post').forEach(p => p.remove());
    btn.textContent = '« Older Entries';
  } else {
    olderPosts.forEach(p => {
      const card = document.createElement('div');
      card.className = 'post-card extra-post';
      card.innerHTML = `<img src="${p.img}" alt="${p.title}" loading="lazy"><div class="post-body"><p class="post-date">${p.date}</p><p class="post-title">${p.title}</p><p class="post-excerpt">${p.excerpt}</p><p class="post-read-more">Read more →</p></div>`;
      $('postsGrid').appendChild(card);
    });
    btn.textContent = 'Hide older entries';
  }
  postsExpanded = !postsExpanded;
}

// CHATBOT
function escapeHTML(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
function greetingHTML() {
  const name = store.get('gw-name');
  const hi = name ? `Hi ${escapeHTML(name)}!` : 'Hi!';
  return `<div class="msg-bot">👋 ${hi} I'm the GreenWorld assistant. Tap a question below to learn about environmental topics!</div>`;
}
const FALLBACK = "That's a great question! Try one of the quick questions below to learn more about litter, plastic and living sustainably.";
const TYPE_DELAY = 700;   // ms the "typing" dots show before the answer starts
const MS_PER_CHAR = 28;   // higher = slower typing (about 35 characters per second)
let aiOpen = false, typing = false;

function setQuestionsDisabled(d) { document.querySelectorAll('.ai-q-btn').forEach(b => b.disabled = d); }
function toggleAI() {
  // Visitors who haven't signed up can't open the chatbot
  if (!aiOpen && !isSignedUp()) { showSignupNotice(); return; }
  aiOpen = !aiOpen;
  $('aiWindow').classList.toggle('open', aiOpen);
  if (aiOpen && !typing) loadChatHistory();
}
function askQuestion(btn) {
  if (typing) return;
  if (!isSignedUp()) { toggleAI(); return; }
  typing = true; setQuestionsDisabled(true);
  const q = btn.textContent, msgs = $('aiMessages');
  const userMsg = document.createElement('div');
  userMsg.className = 'msg-user'; userMsg.textContent = q;
  msgs.appendChild(userMsg);
  const bot = document.createElement('div');
  bot.className = 'msg-bot typing-dots'; bot.innerHTML = '<span></span><span></span><span></span>';
  msgs.appendChild(bot);
  msgs.scrollTo({ top: msgs.scrollHeight, behavior: 'smooth' });

  setTimeout(() => {
    const answer = AI_ANSWERS[q] || FALLBACK;
    bot.className = 'msg-bot'; bot.textContent = '';
    const start = performance.now();
    (function step(now) {
      if (!bot.isConnected) { typing = false; setQuestionsDisabled(false); return; }  // chat was cleared
      const n = Math.min(answer.length, Math.floor((now - start) / MS_PER_CHAR));
      bot.textContent = answer.slice(0, n);
      msgs.scrollTop = msgs.scrollHeight;
      if (n < answer.length) requestAnimationFrame(step);
      else { typing = false; setQuestionsDisabled(false); saveChatHistory(); }
    })(start);
  }, TYPE_DELAY);
}
function clearChat() { $('aiMessages').innerHTML = greetingHTML(); store.del('gw-chat'); }
function saveChatHistory() { store.set('gw-chat', $('aiMessages').innerHTML); }
function loadChatHistory() { const s = store.get('gw-chat'); $('aiMessages').innerHTML = s || greetingHTML(); }