import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDVqnID1Wayz-wZ1UTY6dKlP1jlo9JOCeE",
  authDomain: "isrbikerideplannergpx.firebaseapp.com",
  projectId: "isrbikerideplannergpx",
  storageBucket: "isrbikerideplannergpx.firebasestorage.app",
  messagingSenderId: "743182235502",
  appId: "1:743182235502:web:93c2b26e16164af2a2337f"
};

// אימייל המנהל (ללא סיסמה בקוד! הסיסמה מאומתת בצורה מאובטחת ב-Firebase)
const ADMIN_EMAIL = "noff.orb@gmail.com";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

let routesDB = [
    {
        id: 1, name: "יער בן שמן - סינגל ענבה", region: "shfela", location: "יער בן שמן",
        distance: 8.5, type: "offroad", difficulty: "בינוני", elevation: 145, avgSpeed: 15,
        condition: "שביל מהודק ומוצל חלקית", safety: "גבוהה",
        poi: ["תל חדיד", "מצפור מודיעין", "ברזי מים בכניסה"],
        gear: ["קסדה", "כפפות", "1.5 ליטר מים", "ערכת תיקון פנצ'רים"],
        color: "#2e7d32",
        coords: [[31.9565,34.9482],[31.9610,34.9535],[31.9632,34.9600],[31.9589,34.9655],[31.9510,34.9540],[31.9565,34.9482]]
    },
    {
        id: 2, name: "פארק הירקון מזרח", region: "center", location: "תל אביב / רמת גן",
        distance: 14.0, type: "paved", difficulty: "קל", elevation: 25, avgSpeed: 20,
        condition: "אספלט חלק ומסומן, מופרד מכלי רכב", safety: "גבוהה מאוד",
        poi: ["שפך הירקון", "שבע טחנות", "פארק הצפרות"],
        gear: ["קסדה", "מים", "פנסים לערב"],
        color: "#0277bd",
        coords: [[32.1008,34.7770],[32.0991,34.7924],[32.1035,34.8112],[32.1110,34.8380]]
    },
    {
        id: 3, name: "שבילי נחל שורק וגבעת ברנר", region: "shfela", location: "מזכרת בתיה",
        distance: 11.5, type: "gravel", difficulty: "קל", elevation: 60, avgSpeed: 18,
        condition: "כורכר מהודק בין פרדסים", safety: "טובה",
        poi: ["מאגר חולדה", "תצפית גבעת ברנר"],
        gear: ["קסדה", "2 ליטר מים", "משקפי שמש", "קרם הגנה"],
        color: "#f57c00",
        coords: [[31.8536,34.8398],[31.8480,34.8310],[31.8410,34.8250],[31.8325,34.8180],[31.8536,34.8398]]
    },
    {
        id: 4, name: "אגמון החולה המעגלי", region: "north", location: "עמק החולה",
        distance: 8.5, type: "family", difficulty: "קל", elevation: 15, avgSpeed: 14,
        condition: "דרך סלולה ורחבה ללא רכבים", safety: "גבוהה ביותר",
        poi: ["מצפור העופות", "האי הצף"],
        gear: ["מים", "כובע", "משקפת", "חטיף אנרגיה"],
        color: "#00838f",
        coords: [[33.1060,35.6020],[33.1120,35.6110],[33.1080,35.6220],[33.0960,35.6070],[33.1060,35.6020]]
    },
    {
        id: 5, name: "מכתש רמון - סינגל המצוק", region: "south", location: "מצפה רמון",
        distance: 16.0, type: "offroad", difficulty: "מאתגר", elevation: 290, avgSpeed: 13,
        condition: "אבני מדבר ודרדרת קלה", safety: "בינונית",
        poi: ["מרכז המבקרים", "תצפית גמל"],
        gear: ["3 ליטר מים", "ג'יפה בצמיגים", "טלפון טעון"],
        color: "#c62828",
        coords: [[30.6095,34.8010],[30.6140,34.8150],[30.6060,34.8320],[30.5980,34.8220],[30.6095,34.8010]]
    }
];

let currentUser = null;
let map, routeLayer, markersGroup;
window.selectedRouteId = null;

function getProfiles() {
    return JSON.parse(localStorage.getItem('isrbike_profiles') || '{}');
}
function saveProfile(email, data) {
    const profiles = getProfiles();
    profiles[email.toLowerCase()] = data;
    localStorage.setItem('isrbike_profiles', JSON.stringify(profiles));
}

onAuthStateChanged(auth, (user) => {
    if (user) {
        const email = user.email.toLowerCase();
        const profiles = getProfiles();
        const saved = profiles[email] || {};
        const isAdmin = email === ADMIN_EMAIL.toLowerCase();

        currentUser = {
            name: saved.name || (isAdmin ? "נוף" : email.split('@')[0]),
            email,
            role: isAdmin ? "admin" : (saved.role || "free"),
            age: saved.age || 20,
            weight: saved.weight || 68,
            bike: saved.bike || "offroad",
            climb: saved.climb || "בינוני",
            freq: saved.freq || "mid",
            favorites: saved.favorites || []
        };
        enterApp();
    } else {
        currentUser = null;
        document.getElementById('authModal').classList.remove('hidden');
    }
});

window.switchAuthTab = (tab, btn) => {
    document.querySelectorAll('.modal-tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-login').classList.toggle('hidden', tab !== 'login');
    document.getElementById('tab-register').classList.toggle('hidden', tab !== 'register');
};

window.handleLogin = async () => {
    const email = document.getElementById('loginEmail').value.trim();
    const pass = document.getElementById('loginPass').value;
    const err = document.getElementById('loginErr');
    err.textContent = '';

    if (!email || !pass) {
        err.textContent = "נא להזין אימייל וסיסמה.";
        return;
    }

    try {
        await signInWithEmailAndPassword(auth, email, pass);
    } catch (e) {
        err.textContent = "אימייל או סיסמה שגויים (או שטרם הגדרת את firebaseConfig בקובץ app.js).";
    }
};

window.handleRegister = async () => {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const pass = document.getElementById('regPass').value;
    const age = parseInt(document.getElementById('regAge').value, 10) || 20;
    const weight = parseInt(document.getElementById('regWeight').value, 10) || 68;
    const freq = document.getElementById('regFreq').value;
    const bike = document.getElementById('regBike').value;
    const climb = document.getElementById('regClimb').value;
    const err = document.getElementById('regErr');
    err.textContent = '';

    if (!name || !email.includes('@') || pass.length < 6) {
        err.textContent = "נא למלא שם, אימייל תקין וסיסמה של לפחות 6 תווים.";
        return;
    }

    try {
        await createUserWithEmailAndPassword(auth, email, pass);
        saveProfile(email, { name, role: "free", age, weight, freq, bike, climb, favorites: [] });
    } catch (e) {
        err.textContent = "שגיאה ביצירת החשבון: ודא שהאימייל לא קיים ושהגדרת Firebase.";
    }
};

window.handleLogout = async () => {
    await signOut(auth);
};

window.openProModal = () => document.getElementById('proModal').classList.remove('hidden');

window.activatePro = () => {
    if (!currentUser) return;
    currentUser.role = 'pro';
    saveProfile(currentUser.email, currentUser);
    document.getElementById('proModal').classList.add('hidden');
    enterApp();
};

function isProOrAdmin() {
    return currentUser && (currentUser.role === 'pro' || currentUser.role === 'admin');
}

function enterApp() {
    document.getElementById('authModal').classList.add('hidden');
    document.getElementById('welcomeHeader').textContent = `היי ${currentUser.name}! 🚴‍♂️`;

    const badge = document.getElementById('roleBadge');
    const upgBtn = document.getElementById('upgradeBtn');
    const admPanel = document.getElementById('adminPanel');

    if (currentUser.role === 'admin') {
        badge.textContent = "מנהל תוכן (גישה מלאה)";
        badge.className = "badge badge-admin";
        upgBtn.classList.add('hidden');
        admPanel.classList.remove('hidden');
    } else if (currentUser.role === 'pro') {
        badge.textContent = "מנוי Pro ⭐";
        badge.className = "badge badge-pro";
        upgBtn.classList.add('hidden');
        admPanel.classList.add('hidden');
    } else {
        badge.textContent = "משתמש רשום (חינם)";
        badge.className = "badge";
        upgBtn.classList.remove('hidden');
        admPanel.classList.add('hidden');
    }

    if (!map) {
        map = L.map('map').setView([31.85, 34.9], 9);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
        markersGroup = L.layerGroup().addTo(map);
    }

    renderPersonalizedRecommendations();
    renderFavorites();
    window.applyFilters();
}

function renderPersonalizedRecommendations() {
    const rec = routesDB.filter(r => r.type === currentUser.bike || r.difficulty === currentUser.climb).slice(0, 2);
    const list = rec.length ? rec : routesDB.slice(0, 2);
    document.getElementById('persTitle').textContent = `היי ${currentUser.name}, הנה מסלולים שמתאימים בדיוק לפרופיל שלך:`;
    document.getElementById('persContent').innerHTML = list.map(r => `
        <span class="tag" style="cursor:pointer; background:#c8e6c9; color:#1b5e20; font-weight:bold; padding:6px 12px;" onclick="selectRoute(${r.id})">
            ⭐ ${r.name} (${r.distance} ק"מ • ${r.difficulty})
        </span>
    `).join(' ');
}

window.applyFilters = () => {
    const region = document.getElementById('filterRegion').value;
    const type = document.getElementById('filterType').value;
    const diff = document.getElementById('filterDiff').value;
    const maxDist = parseFloat(document.getElementById('filterDist').value);

    let list = routesDB.filter(r => {
        if (region !== 'all' && r.region !== region) return false;
        if (type !== 'all' && r.type !== type) return false;
        if (diff !== 'all' && r.difficulty !== diff) return false;
        if (r.distance > maxDist) return false;
        return true;
    });

    if (list.length === 0) list = routesDB.slice(0, 2);
    document.getElementById('resCount').textContent = list.length;

    document.getElementById('routesList').innerHTML = list.map(r => `
        <div class="route-card ${r.id === window.selectedRouteId ? 'active' : ''}" onclick="selectRoute(${r.id})">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>${r.name}</strong>
                <div>
                    <span class="tag">${r.distance} ק"מ</span>
                    ${currentUser.role === 'admin' ? `<button class="btn btn-danger" style="padding:2px 8px; font-size:0.75rem;" onclick="event.stopPropagation(); deleteRoute(${r.id})">מחק</button>` : ''}
                </div>
            </div>
            <small style="color:var(--muted);">📍 ${r.location} | ⛰️ +${r.elevation} מ' | ⚡ ${r.difficulty}</small>
        </div>
    `).join('');

    if (list.length > 0) window.selectRoute(list[0].id);
};

function evaluateTimeSlot(hour, route) {
    const durMins = Math.round((route.distance / route.avgSpeed) * 60) + 10;
    const endTotal = hour * 60 + durMins;
    const retStr = `${String(Math.floor(endTotal / 60) % 24).padStart(2, '0')}:${String(endTotal % 60).padStart(2, '0')}`;
    const startStr = `${String(hour).padStart(2, '0')}:00`;

    let rating = "מצוין", pillClass = "pill-best", temp = "20°C", note = "תנאים נוחים ואור יום";
    if (hour >= 7 && hour <= 9) { temp = "18°C"; note = "בוקר נעים ועומס נמוך"; }
    else if (hour >= 15 && hour <= 17) { temp = "21°C"; note = "אחה"צ אידיאלי וחזרה באור"; }
    else if (hour >= 11 && hour <= 14) {
        rating = route.region === "south" ? "פחות כדאי" : "סביר";
        pillClass = route.region === "south" ? "pill-poor" : "pill-ok";
        temp = route.region === "south" ? "29°C" : "25°C";
        note = route.region === "south" ? "חם במדבר" : "חם יחסית — מים וצל";
    } else {
        rating = "חשכה"; pillClass = "pill-poor"; temp = "14°C"; note = "חובה פנסים";
    }
    return { startStr, retStr, rating, pillClass, temp, note };
}

window.applySlotTime = (startStr) => {
    document.getElementById('startTime').value = startStr;
    if (window.selectedRouteId) window.selectRoute(window.selectedRouteId);
};

window.selectRoute = (id) => {
    window.selectedRouteId = id;
    const route = routesDB.find(r => r.id === id);
    if (!route) return;

    document.getElementById('mapTitle').textContent = route.name;
    markersGroup.clearLayers();
    if (routeLayer) map.removeLayer(routeLayer);
    routeLayer = L.polyline(route.coords, { color: route.color, weight: 5 }).addTo(map);
    L.marker(route.coords[0]).bindPopup(`התחלה: ${route.name}`).addTo(markersGroup);
    map.fitBounds(routeLayer.getBounds(), { padding: [30, 30] });

    const startTime = document.getElementById('startTime').value || "15:30";
    const [h, m] = startTime.split(':').map(Number);
    const durMins = Math.round((route.distance / route.avgSpeed) * 60) + 10;
    const tot = h * 60 + m + durMins;
    const retTime = `${String(Math.floor(tot / 60) % 24).padStart(2, '0')}:${String(tot % 60).padStart(2, '0')}`;

    const slotsHtml = [7, 9, 12, 15, 17, 19].map(ch => {
        const s = evaluateTimeSlot(ch, route);
        return `
            <div class="time-slot ${h === ch ? 'selected-slot' : ''}" onclick="applySlotTime('${s.startStr}')">
                <div class="slot-top"><span>יציאה ${s.startStr}</span><span class="slot-pill ${s.pillClass}">${s.rating}</span></div>
                <div class="slot-sub">חזרה ~${s.retStr} • ${s.temp}</div>
                <div class="slot-sub">${s.note}</div>
            </div>
        `;
    }).join('');

    const proCalories = Math.round(currentUser.weight * route.distance * 0.65);
    const waterLiters = (route.distance / 8 * 0.5).toFixed(1);
    const unlocked = isProOrAdmin();

    const details = document.getElementById('routeDetails');
    details.classList.remove('hidden');
    details.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
            <h2 style="margin:0;">${route.name}</h2>
            <div style="display:flex; gap:8px;">
                <button class="btn ${unlocked ? '' : 'btn-pro'}" onclick="${unlocked ? `downloadGPX(${route.id})` : 'openProModal()'}">
                    ${unlocked ? '⬇️ הורד קובץ GPX' : '🔒 הורדת GPX (שדרג ל-Pro)'}
                </button>
                <button class="btn btn-outline" onclick="${unlocked ? `toggleFavorite(${route.id})` : 'openProModal()'}">
                    ${unlocked ? '⭐ שמור למועדפים' : '🔒 מועדפים (Pro)'}
                </button>
            </div>
        </div>
        <div class="stats-grid">
            <div class="stat-box"><span class="val">${route.distance} ק"מ</span><span class="lbl">מרחק</span></div>
            <div class="stat-box"><span class="val">+${route.elevation} מ'</span><span class="lbl">טיפוס</span></div>
            <div class="stat-box"><span class="val">${durMins} דק'</span><span class="lbl">זמן רכיבה</span></div>
            <div class="stat-box"><span class="val">${retTime}</span><span class="lbl">שעת חזרה</span></div>
            <div class="stat-box"><span class="val">${unlocked ? proCalories : '🔒 Pro'}</span><span class="lbl">קלוריות אישיות</span></div>
        </div>
        <div class="detail-section bg-blue">
            <strong>🧭 תכנן רכיבה (מתי הכי כדאי לצאת למסלול הזה?):</strong>
            <div class="time-slots-grid">${slotsHtml}</div>
        </div>
        <div class="detail-section bg-green">
            <strong>מצב המסלול:</strong> ${route.condition} | <strong>בטיחות:</strong> ${route.safety}<br>
            <strong>נקודות עניין:</strong> ${route.poi.map(p => `<span class="tag">📍 ${p}</span>`).join('')}
        </div>
        ${unlocked ? `
            <div class="detail-section bg-pro">
                <strong>⭐ תכנון Pro אישי ל${currentUser.name} (${currentUser.weight} ק"ג, גיל ${currentUser.age}):</strong><br>
                • <strong>צריכת מים מומלצת:</strong> לפחות ${waterLiters} ליטר.<br>
                <div class="checklist" style="margin-top:8px;">
                    <strong>צ'קליסט ציוד:</strong>
                    ${route.gear.map(g => `<label><input type="checkbox"> ${g}</label>`).join('')}
                </div>
            </div>
        ` : `
            <div class="locked-box">
                <strong>🔒 תכנון Pro אישי נעול</strong><br>
                שדרג ל-Pro כדי לפתוח קלוריות אישיות, הורדת GPX וצ'קליסט ציוד.
                <br><button class="btn btn-pro" style="margin-top:8px; padding:6px 14px;" onclick="openProModal()">שדרג ל-Pro</button>
            </div>
        `}
    `;
};

window.downloadGPX = (id) => {
    if (!isProOrAdmin()) return window.openProModal();
    const route = routesDB.find(r => r.id === id);
    if (!route) return;
    let gpx = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="ISRBike">
<trk><name>${route.name}</name><trkseg>
`;
    route.coords.forEach(c => gpx += `<trkpt lat="${c[0]}" lon="${c[1]}"></trkpt>
`);
    gpx += `</trkseg></trk></gpx>`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([gpx], { type: 'application/gpx+xml' }));
    a.download = `ISRBike_${route.id}.gpx`;
    a.click();
};

window.toggleFavorite = (id) => {
    if (!isProOrAdmin()) return window.openProModal();
    if (!currentUser.favorites) currentUser.favorites = [];
    if (!currentUser.favorites.includes(id)) currentUser.favorites.push(id);
    saveProfile(currentUser.email, currentUser);
    renderFavorites();
};

function renderFavorites() {
    const favs = currentUser.favorites || [];
    document.getElementById('favCount').textContent = favs.length;
    const el = document.getElementById('favContainer');
    if (!isProOrAdmin()) { el.innerHTML = 'זמין למנויי <strong>Pro</strong> בלבד.'; return; }
    if (favs.length === 0) { el.innerHTML = 'עדיין לא שמרת מסלולים.'; return; }
    el.innerHTML = favs.map(id => {
        const r = routesDB.find(x => x.id === id);
        return r ? `<div style="padding:4px 0; border-bottom:1px solid #eee; cursor:pointer; color:var(--primary);" onclick="selectRoute(${r.id})">⭐ ${r.name}</div>` : '';
    }).join('');
}

window.adminAddRoute = () => {
    const name = document.getElementById('admName').value.trim();
    const dist = parseFloat(document.getElementById('admDist').value);
    const region = document.getElementById('admRegion').value;
    const msg = document.getElementById('admMsg');
    if (!name || isNaN(dist)) { msg.style.color = 'red'; msg.textContent = 'נא למלא שם ומרחק.'; return; }
    routesDB.push({
        id: Date.now(), name, region, location: "נוסף ע"י מנהל", distance: dist,
        type: "offroad", difficulty: "בינוני", elevation: 110, avgSpeed: 16,
        condition: "חדש", safety: "טובה", poi: ["נקודת התחלה"], gear: ["קסדה", "מים"],
        color: "#6a1b9a", coords: [[31.85, 34.84], [31.86, 34.85], [31.85, 34.84]]
    });
    msg.style.color = 'green';
    msg.textContent = `המסלול "${name}" נוסף!`;
    window.applyFilters();
};

window.deleteRoute = (id) => {
    routesDB = routesDB.filter(r => r.id !== id);
    window.applyFilters();
};
