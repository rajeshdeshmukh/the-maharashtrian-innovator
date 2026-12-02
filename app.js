import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// 1. YAHAN APNA FIREBASE CONFIG PASTE KAREIN
const firebaseConfig = {
  apiKey: "AIzaSyDW4lN-iYew0QQ3caqfrJjcAbPK9CZ6a2w",
  authDomain: "the-maharashtrian-innovator.firebaseapp.com",
  projectId: "the-maharashtrian-innovator",
  storageBucket: "the-maharashtrian-innovator.firebasestorage.app",
  messagingSenderId: "366370909121",
  appId: "1:366370909121:web:60c08c1a87d28c524d9d40",
  measurementId: "G-C6RV1KD6R8"
};
// Apna Admin Password yahan set karein taaki sirf aap project upload kar sakein
const ADMIN_PASSWORD = "Rajesh@500Days"; 

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const projectsCol = collection(db, "projects");

let allProjects = [];

// Load Projects from Firebase
async function loadProjects() {
  const loadingText = document.getElementById("loadingText");
  try {
    const q = query(projectsCol, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    allProjects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    loadingText.style.display = "none";
    renderProjects(allProjects);
  } catch (err) {
    loadingText.innerText = "Firebase config add karne ke baad projects yahan dikhenge.";
    console.error(err);
  }
}

// Render Cards
function renderProjects(list) {
  const grid = document.getElementById("projectsGrid");
  if (list.length === 0) {
    grid.innerHTML = `<p class="text-slate-400 col-span-full text-center py-8">No projects found.</p>`;
    return;
  }

  grid.innerHTML = list.map(p => `
    <div onclick="openProject('${p.id}')" class="cursor-pointer bg-slate-900/80 border border-slate-800 hover:border-orange-500/60 rounded-2xl overflow-hidden transition group">
      <div class="aspect-video bg-slate-950 overflow-hidden relative">
        <img src="${p.circuitImg}" alt="${p.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
        <span class="absolute top-3 left-3 bg-orange-500 text-slate-950 text-xs font-bold px-2.5 py-1 rounded-md">${p.day}</span>
        <span class="absolute top-3 right-3 bg-slate-950/90 text-slate-200 text-xs px-2.5 py-1 rounded-md border border-slate-700">${p.board}</span>
      </div>
      <div class="p-5">
        <h3 class="font-bold text-lg text-white group-hover:text-orange-400 transition">${p.title}</h3>
        <p class="text-xs text-slate-400 mt-2 line-clamp-1">Components: ${p.components}</p>
        <div class="mt-4 flex items-center justify-between text-xs text-orange-400 font-medium">
          <span>View Code & Circuit →</span>
        </div>
      </div>
    </div>
  `).join("");
}

// Open Full Project Details
window.openProject = (id) => {
  const p = allProjects.find(item => item.id === id);
  if (!p) return;

  const escapedCode = p.code.replace(/</g, "&lt;").replace(/>/g, "&gt;");

  document.getElementById("detailContent").innerHTML = `
    <div class="flex flex-wrap items-center gap-2 mb-2">
      <span class="bg-orange-500 text-slate-950 text-xs font-bold px-2.5 py-1 rounded">${p.day}</span>
      <span class="bg-slate-800 text-slate-300 text-xs px-2.5 py-1 rounded">${p.board}</span>
    </div>
    <h2 class="text-2xl font-bold text-white mb-4">${p.title}</h2>
    
    ${p.video ? `<a href="${p.video}" target="_blank" class="inline-block mb-6 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-lg">▶ Watch Reel / YouTube Video</a>` : ""}

    <div class="mb-6">
      <h3 class="text-sm font-semibold text-orange-400 uppercase tracking-wider mb-2">1. Circuit Diagram</h3>
      <img src="${p.circuitImg}" class="w-full rounded-xl border border-slate-800 bg-slate-950" />
    </div>

    <div class="grid md:grid-cols-2 gap-4 mb-6">
      <div class="bg-slate-950 p-4 rounded-xl border border-slate-800">
        <h3 class="text-sm font-semibold text-orange-400 mb-2">2. Components Required</h3>
        <p class="text-sm text-slate-300">${p.components}</p>
      </div>
      <div class="bg-slate-950 p-4 rounded-xl border border-slate-800">
        <h3 class="text-sm font-semibold text-orange-400 mb-2">3. Pinout Connections</h3>
        <pre class="text-xs text-slate-300 whitespace-pre-wrap font-mono">${p.pinout}</pre>
      </div>
    </div>

    <div>
      <div class="flex items-center justify-between mb-2">
        <h3 class="text-sm font-semibold text-orange-400 uppercase tracking-wider">4. Arduino / ESP Source Code</h3>
        <div class="flex gap-2">
          <button onclick="copyCode('${p.id}')" id="copyBtn-${p.id}" class="bg-orange-500 hover:bg-orange-600 text-slate-950 text-xs font-bold px-3 py-1.5 rounded-lg">Copy Code</button>
          <button onclick="downloadIno('${p.id}')" class="bg-slate-800 hover:bg-slate-700 text-white text-xs px-3 py-1.5 rounded-lg">Download .ino</button>
        </div>
      </div>
      <pre class="rounded-xl overflow-x-auto text-xs border border-slate-800"><code class="language-cpp">${escapedCode}</code></pre>
    </div>
  `;

  hljs.highlightAll();
  document.getElementById("detailModal").classList.remove("hidden");
};

window.closeDetailModal = () => document.getElementById("detailModal").classList.add("hidden");
window.openAdminModal = () => document.getElementById("adminModal").classList.remove("hidden");
window.closeAdminModal = () => document.getElementById("adminModal").classList.add("hidden");

// Copy Code Function
window.copyCode = (id) => {
  const p = allProjects.find(item => item.id === id);
  navigator.clipboard.writeText(p.code);
  const btn = document.getElementById(`copyBtn-${id}`);
  btn.innerText = "Copied! ✓";
  setTimeout(() => btn.innerText = "Copy Code", 2000);
};

// Download .ino File Function
window.downloadIno = (id) => {
  const p = allProjects.find(item => item.id === id);
  const blob = new Blob([p.code], { type: "text/plain" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${p.title.replace(/\s+/g, "_")}.ino`;
  link.click();
};

// Submit New Project
document.getElementById("projectForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const secret = document.getElementById("adminSecret").value;
  if (secret !== ADMIN_PASSWORD) {
    alert("Wrong Admin Password!");
    return;
  }

  const newProject = {
    day: document.getElementById("pDay").value,
    board: document.getElementById("pBoard").value,
    title: document.getElementById("pTitle").value,
    video: document.getElementById("pVideo").value,
    circuitImg: document.getElementById("pCircuitImg").value,
    components: document.getElementById("pComponents").value,
    pinout: document.getElementById("pPinout").value,
    code: document.getElementById("pCode").value,
    createdAt: serverTimestamp()
  };

  await addDoc(projectsCol, newProject);
  alert("Project Published Live!");
  e.target.reset();
  closeAdminModal();
  loadProjects();
});

// Search & Filter
function applyFilters() {
  const term = document.getElementById("searchInput").value.toLowerCase();
  const board = document.getElementById("boardFilter").value;
  const filtered = allProjects.filter(p => {
    const matchText = p.title.toLowerCase().includes(term) || p.day.toLowerCase().includes(term) || p.components.toLowerCase().includes(term);
    const matchBoard = board === "ALL" || p.board === board;
    return matchText && matchBoard;
  });
  renderProjects(filtered);
}

document.getElementById("searchInput").addEventListener("input", applyFilters);
document.getElementById("boardFilter").addEventListener("change", applyFilters);

loadProjects();