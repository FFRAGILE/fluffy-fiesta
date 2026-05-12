 // ================= Themes =================
const THEMES = [
    { name: 'Rainbow', class: '', label: 'RGB', accent: '#667eea', accent2: '#764ba2', gradientStart: '#ff0000', gradientEnd: '#ff00ff' },
    { name: 'Green', class: 'theme-green', label: 'Green', accent: '#2ecc71', accent2: '#27ae60', gradientStart: '#0f2e1f', gradientEnd: '#1a5c2a' },
    { name: 'Blue', class: 'theme-blue', label: 'Blue', accent: '#3498db', accent2: '#2980b9', gradientStart: '#0a1f2e', gradientEnd: '#153d5c' },
    { name: 'Purple', class: 'theme-purple', label: 'Purple', accent: '#9b59b6', accent2: '#8e44ad', gradientStart: '#1a0f2e', gradientEnd: '#3d1a5c' }
];
let currentThemeIndex = 0;
let customAccent = null, customAccent2 = null;
let data = { boxes: [], connections: [], widgetPositions: {} };
let openSidebarBoxId = null;
let unlockedBoxes = {};
let themeMenuOpen = false;

// ================= Particle System =================
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animationFrameId;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Particle {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.2;
        this.pulseSpeed = Math.random() * 0.02 + 0.01;
        this.pulseOffset = Math.random() * Math.PI * 2;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.x < -50) this.x = canvas.width + 50;
        if (this.x > canvas.width + 50) this.x = -50;
        if (this.y < -50) this.y = canvas.height + 50;
        if (this.y > canvas.height + 50) this.y = -50;
    }
    draw() {
        const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
        const accent2 = getComputedStyle(document.documentElement).getPropertyValue('--accent2').trim();
        const pulse = Math.sin(Date.now() * this.pulseSpeed + this.pulseOffset) * 0.3 + 0.7;
        const alpha = this.opacity * pulse;
        ctx.beginPath();
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 3);
        gradient.addColorStop(0, accent);
        gradient.addColorStop(0.5, accent2);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.globalAlpha = alpha;
        ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = accent;
        ctx.globalAlpha = alpha * 1.5;
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

function initParticles() {
    particles = [];
    const particleCount = Math.min(Math.floor((canvas.width * canvas.height) / 15000), 1500);
    for (let i = 0; i < particleCount; i++) particles.push(new Particle());
}
function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    animationFrameId = requestAnimationFrame(animateParticles);
}
function restartParticleSystem() {
    if (animationFrameId) cancelAnimationFrame(animationFrameId);
    initParticles();
    animateParticles();
}
window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });

// ================= Theme Menu Toggle =================
const themeBox = document.getElementById('themeBox');
const themeOptions = document.getElementById('themeOptions');
themeBox.addEventListener('click', function(e) {
    e.stopPropagation();
    themeMenuOpen = !themeMenuOpen;
    themeOptions.classList.toggle('active', themeMenuOpen);
});
document.addEventListener('click', function(e) {
    if (!e.target.closest('.theme-box') && !e.target.closest('.theme-options')) {
        themeMenuOpen = false;
        themeOptions.classList.remove('active');
    }
});

// ================= Theme Functions =================
function applyTheme(index) {
    document.body.className = document.body.className.replace(/theme-\w+/g, '').trim();
    if (index === 'custom' && customAccent && customAccent2) {
        document.body.classList.add('theme-custom');
        document.documentElement.style.setProperty('--custom-accent', customAccent);
        document.documentElement.style.setProperty('--custom-accent2', customAccent2);
        document.documentElement.style.setProperty('--accent', customAccent);
        document.documentElement.style.setProperty('--accent2', customAccent2);
        document.documentElement.style.setProperty('--gradient-start', '#000');
        document.documentElement.style.setProperty('--gradient-end', '#000');
    } else if (typeof index === 'number') {
        const t = THEMES[index];
        if (t.class) document.body.classList.add(t.class);
        document.documentElement.style.setProperty('--accent', t.accent);
        document.documentElement.style.setProperty('--accent2', t.accent2);
        document.documentElement.style.setProperty('--gradient-start', t.gradientStart);
        document.documentElement.style.setProperty('--gradient-end', t.gradientEnd);
    }
    updateActiveThemeCircle(index);
    updateMainTitleGradient();
    restartParticleSystem();
    localStorage.setItem('linkdoni-theme', index === 'custom' ? 'custom' : String(index));
    if (index === 'custom') {
        localStorage.setItem('custom-accent', customAccent);
        localStorage.setItem('custom-accent2', customAccent2);
    } else {
        localStorage.removeItem('custom-accent');
        localStorage.removeItem('custom-accent2');
    }
}

function loadTheme() {
    const s = localStorage.getItem('linkdoni-theme');
    if (s === 'custom') {
        customAccent = localStorage.getItem('custom-accent') || '#667eea';
        customAccent2 = localStorage.getItem('custom-accent2') || '#764ba2';
        applyTheme('custom');
    } else if (s && !isNaN(parseInt(s))) {
        currentThemeIndex = parseInt(s);
        applyTheme(currentThemeIndex);
    } else {
        applyTheme(0);
    }
}

function updateActiveThemeCircle(index) {
    document.querySelectorAll('.theme-circle').forEach(c => c.classList.remove('active'));
    if (index === 'custom') document.getElementById('customThemeBtn')?.classList.add('active');
    else if (typeof index === 'number') {
        const circle = document.querySelector(`.theme-circle[data-index='${index}']`);
        if (circle) circle.classList.add('active');
    }
}

function updateMainTitleGradient() {
    const mt = document.querySelector('.header-title');
    if (mt) {
        const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
        const accent2 = getComputedStyle(document.documentElement).getPropertyValue('--accent2').trim();
        mt.style.background = `linear-gradient(45deg, ${accent}, ${accent2})`;
        mt.style.webkitBackgroundClip = 'text';
        mt.style.webkitTextFillColor = 'transparent';
        mt.style.backgroundClip = 'text';
    }
}

document.querySelectorAll('.theme-circle').forEach(circle => {
    circle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (circle.classList.contains('custom')) {
            openCustomThemeModal();
            themeMenuOpen = false;
            themeOptions.classList.remove('active');
            return;
        }
        const idx = parseInt(circle.dataset.index);
        if (!isNaN(idx)) {
            applyTheme(idx);
            themeMenuOpen = false;
            themeOptions.classList.remove('active');
        }
    });
});

// ================= Custom Theme Modal =================
function openCustomThemeModal() {
    document.getElementById('customPrimary').value = customAccent || '#667eea';
    document.getElementById('customSecondary').value = customAccent2 || '#764ba2';
    document.getElementById('customPrimaryHex').value = customAccent || '#667eea';
    document.getElementById('customSecondaryHex').value = customAccent2 || '#764ba2';
    updateLivePreview();
    document.getElementById('customThemeModal').classList.add('show');
}
function closeCustomModal() { document.getElementById('customThemeModal').classList.remove('show'); }
function updateLivePreview() {
    const primary = document.getElementById('customPrimary').value;
    const secondary = document.getElementById('customSecondary').value;
    document.getElementById('customPrimaryHex').value = primary;
    document.getElementById('customSecondaryHex').value = secondary;
    const preview = document.querySelector('.preview-circle');
    preview.style.background = `linear-gradient(135deg, ${primary}, ${secondary})`;
    const applyBtn = document.querySelector('.apply-btn');
    applyBtn.style.background = `linear-gradient(135deg, ${primary}, ${secondary})`;
}
function syncColorFromHex(type) {
    const hexInput = document.getElementById(type === 'primary' ? 'customPrimaryHex' : 'customSecondaryHex');
    const colorInput = document.getElementById(type === 'primary' ? 'customPrimary' : 'customSecondary');
    let value = hexInput.value.trim();
    if (/^#?[0-9A-Fa-f]{6}$/.test(value)) {
        if (!value.startsWith('#')) value = '#' + value;
        colorInput.value = value;
        hexInput.value = value;
        updateLivePreview();
    }
}
function setCustomColors(primary, secondary) {
    document.getElementById('customPrimary').value = primary;
    document.getElementById('customSecondary').value = secondary;
    document.getElementById('customPrimaryHex').value = primary;
    document.getElementById('customSecondaryHex').value = secondary;
    updateLivePreview();
}
function applyCustomTheme() {
    customAccent = document.getElementById('customPrimary').value;
    customAccent2 = document.getElementById('customSecondary').value;
    applyTheme('custom');
    closeCustomModal();
}
document.getElementById('customThemeModal')?.addEventListener('click', function(e) { if (e.target === this) closeCustomModal(); });
document.getElementById('customPrimaryHex')?.addEventListener('keydown', function(e) { if (e.key === 'Enter') syncColorFromHex('primary'); });
document.getElementById('customSecondaryHex')?.addEventListener('keydown', function(e) { if (e.key === 'Enter') syncColorFromHex('secondary'); });

// ================= Prompt Modal =================
let promptResolve = null;
function promptAsync(message, defaultValue = '') {
    return new Promise((resolve) => {
        promptResolve = resolve;
        document.getElementById('promptMessage').textContent = message;
        const input = document.getElementById('promptInput');
        input.value = defaultValue;
        document.getElementById('promptModal').classList.add('show');
        input.focus();
    });
}
document.getElementById('promptOk').addEventListener('click', () => {
    if (promptResolve) { promptResolve(document.getElementById('promptInput').value.trim()); promptResolve = null; }
    document.getElementById('promptModal').classList.remove('show');
});
document.getElementById('promptCancel').addEventListener('click', () => {
    if (promptResolve) { promptResolve(null); promptResolve = null; }
    document.getElementById('promptModal').classList.remove('show');
});
document.getElementById('promptModal').addEventListener('click', function(e) {
    if (e.target === this) { if (promptResolve) promptResolve(null); promptResolve = null; this.classList.remove('show'); }
});
document.getElementById('promptInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') document.getElementById('promptOk').click();
    else if (e.key === 'Escape') document.getElementById('promptCancel').click();
});

// ================= File System Access (IndexedDB) =================
const DB_NAME = 'linkdoni-files';
const DB_STORE = 'fileHandles';
function openFileDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = (e) => { const db = e.target.result; if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE); };
        request.onsuccess = (e) => resolve(e.target.result);
        request.onerror = () => reject(request.error);
    });
}
async function storeFileHandle(linkId, fileHandle) {
    const db = await openFileDB();
    const tx = db.transaction(DB_STORE, 'readwrite');
    const store = tx.objectStore(DB_STORE);
    await store.put(fileHandle, String(linkId));
    await tx.done;
}
async function getFileHandle(linkId) {
    const db = await openFileDB();
    const tx = db.transaction(DB_STORE, 'readonly');
    const store = tx.objectStore(DB_STORE);
    const handle = await store.get(String(linkId));
    await tx.done;
    return handle || null;
}
async function removeFileHandle(linkId) {
    const db = await openFileDB();
    const tx = db.transaction(DB_STORE, 'readwrite');
    const store = tx.objectStore(DB_STORE);
    await store.delete(String(linkId));
    await tx.done;
}

// ================= Browse File =================
browseFileForBox.lastHandle = {};
async function browseFileForBox(boxId) {
    try {
        if (!window.showOpenFilePicker) {
            alert('File System Access API not supported. Use Chrome, Edge, or Opera.');
            return;
        }
        const [fileHandle] = await window.showOpenFilePicker();
        const file = await fileHandle.getFile();
        const fileName = file.name;
        const fileId = `${boxId}-${Date.now()}`;
        await storeFileHandle(fileId, fileHandle);
        browseFileForBox.lastHandle[boxId] = { fileId, fileName };
        const nameInput = document.getElementById(`linkName-${boxId}`);
        const urlInput = document.getElementById(`linkUrl-${boxId}`);
        if (nameInput) nameInput.value = fileName;
        if (urlInput) urlInput.value = `file://${fileName}`;
    } catch (err) {
        if (err.name !== 'AbortError') alert('Could not access file.');
    }
}

// ================= View Modes =================
const VIEW_MODES = ['grid', 'sidebar', 'accordion', 'tree'];
const VIEW_LABELS = { grid: 'Grid', sidebar: 'Sidebar', accordion: 'Accordion', tree: 'Tree' };
let currentViewMode = 'grid';
function getViewLabel() { return VIEW_LABELS[currentViewMode]; }

// ================= Data Helpers =================
function ensureLinkIds(box) {
    if (!box.links) box.links = [];
    box.links.forEach(link => {
        if (!link.id) link.id = `l_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    });
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        if (m === '"') return '&quot;';
        return m;
    });
}

// ================= Card Rendering (بدون دکمه‌های مدیریتی) =================
function renderLinksHTML(links, boxId) {
    if (!links.length) return '<div class="empty-box-message">No links yet!</div>';
    return links.map((link, i) => {
        const isFile = link.type === 'file';
        const extraClass = isFile ? 'file-link' : '';
        const fileIdAttr = isFile && link.fileId ? `data-file-id="${link.fileId}"` : '';
        const href = isFile ? '#' : link.url;
        return `
        <div class="link-item ${extraClass}" draggable="true" data-box-id="${boxId}" data-link-index="${i}" data-link-id="${link.id}">
            <a href="${href}" ${fileIdAttr} target="_blank" rel="noopener noreferrer">
                <span class="link-icon">${isFile ? '📄' : '🔗'}</span>
                <span class="link-name">${escapeHtml(link.name)}</span>
                <button class="delete-link" data-action="deleteLink" data-box-id="${boxId}" data-link-index="${i}">✕</button>
            </a>
            <div class="connector" data-link-id="${link.id}" title="Drag to connect"></div>
        </div>`;
    }).join('');
}

function createBoxCard(box) {
    const card = document.createElement('div');
    card.className = 'box';
    card.dataset.boxId = box.id;
    if (box.color) card.style.borderColor = box.color;
    const isLocked = box.locked && !unlockedBoxes[box.id];
    if (isLocked) card.classList.add('locked-content');
    card.innerHTML = `
        <div class="box-header">
            <div class="box-title" data-box-id="${box.id}">${escapeHtml(box.title)}</div>
        </div>
        <div class="add-link-form">
            <input type="text" id="linkName-${box.id}" class="mini-input" placeholder="Link name">
            <input type="text" id="linkUrl-${box.id}" class="mini-input" placeholder="URL" oninput="autoSuggestName(${box.id})">
            <button class="file-browse-btn" id="fileBtn-${box.id}" title="Browse local file">📁</button>
            <button class="add-link-btn" data-action="addLink" data-box-id="${box.id}">＋</button>
        </div>
        <div class="links-list" id="linksList-${box.id}">${renderLinksHTML(box.links, box.id)}</div>
        ${isLocked ? `
        <div class="lock-overlay" id="lockOverlay-${box.id}">
            <p>🔐 Box is locked</p>
            <input type="password" id="lockPass-${box.id}" placeholder="Password" data-box-id="${box.id}">
            <p id="lockError-${box.id}" style="color:var(--danger); display:none;">Wrong password!</p>
        </div>` : ''}
    `;
    const fileBtn = card.querySelector(`#fileBtn-${box.id}`);
    if (fileBtn) fileBtn.addEventListener('click', (e) => { e.preventDefault(); browseFileForBox(box.id); });
    const passInput = card.querySelector(`#lockPass-${box.id}`);
    if (passInput) passInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); unlockBox(box.id); } });
    return card;
}

// ================= Context Menu (راست‌کلیک با Ctrl) =================
let contextMenu = null;
let contextMenuBoxId = null;

function createContextMenu() {
    if (contextMenu) contextMenu.remove();
    contextMenu = document.createElement('div');
    contextMenu.className = 'context-menu';
    contextMenu.id = 'contextMenu';
    contextMenu.style.cssText = `
        position: fixed;
        z-index: 9999;
        background: rgba(0,0,0,0.95);
        backdrop-filter: blur(20px);
        border: 1px solid var(--accent);
        border-radius: 16px;
        padding: 8px;
        min-width: 200px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.8), 0 0 20px rgba(102,126,234,0.2);
        opacity: 0;
        transform: scale(0.9);
        transition: opacity 0.2s, transform 0.2s;
        pointer-events: none;
    `;
    document.body.appendChild(contextMenu);
    return contextMenu;
}

function showContextMenu(boxId, x, y) {
    const box = data.boxes.find(b => b.id === boxId);
    if (!box) return;
    
    contextMenuBoxId = boxId;
    const menu = createContextMenu();
    const lockEmoji = box.locked ? '🔓' : '🔒';
    const lockText = box.locked ? 'Unlock Box' : 'Lock Box';
    const colorDot = box.color ? `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${box.color};margin-right:8px;"></span>` : '🎨';
    
    menu.innerHTML = `
        <div class="context-menu-item" data-action="pickColor">
            <span>${colorDot} Change Color</span>
            ${box.color ? '<span class="context-menu-shortcut">↩️ Reset</span>' : ''}
        </div>
        <div class="context-menu-item" data-action="toggleLock">
            <span>${lockEmoji} ${lockText}</span>
        </div>
        <div class="context-menu-item" data-action="editTitle">
            <span>✏️ Rename</span>
        </div>
        <div class="context-menu-separator"></div>
        <div class="context-menu-item context-menu-danger" data-action="deleteBox">
            <span>🗑️ Delete Box</span>
        </div>
    `;
    
    menu.style.left = Math.min(x, window.innerWidth - 220) + 'px';
    menu.style.top = Math.min(y, window.innerHeight - 250) + 'px';
    menu.style.pointerEvents = 'auto';
    
    requestAnimationFrame(() => {
        menu.style.opacity = '1';
        menu.style.transform = 'scale(1)';
    });
}

function hideContextMenu() {
    if (contextMenu) {
        contextMenu.style.opacity = '0';
        contextMenu.style.transform = 'scale(0.9)';
        contextMenu.style.pointerEvents = 'none';
        contextMenuBoxId = null;
    }
}

// راست‌کلیک فقط با Ctrl (در تمام حالت‌ها)
document.addEventListener('contextmenu', function(e) {
    if (!e.ctrlKey) return; // فقط وقتی Ctrl پایین باشه
    const boxCard = e.target.closest('.box');
    if (boxCard) {
        e.preventDefault();
        const boxId = parseInt(boxCard.dataset.boxId);
        showContextMenu(boxId, e.clientX, e.clientY);
    }
});

// کلیک روی آیتم‌های منو
document.addEventListener('click', function(e) {
    const menuItem = e.target.closest('.context-menu-item');
    if (menuItem && contextMenuBoxId !== null) {
        const action = menuItem.dataset.action;
        const boxId = contextMenuBoxId;
        hideContextMenu();
        
        if (action === 'pickColor') {
            if (e.target.closest('.context-menu-shortcut')) {
                resetBoxColor(boxId);
            } else {
                pickBoxColor(boxId);
            }
        } else if (action === 'toggleLock') toggleLock(boxId);
        else if (action === 'editTitle') editBoxTitle(boxId);
        else if (action === 'deleteBox') deleteBox(boxId);
    } else if (!e.target.closest('.context-menu')) {
        hideContextMenu();
    }
});

// بستن منو با تغییر حالت یا خروج از Tree
function closeContextMenuIfOpen() {
    hideContextMenu();
}

// ================= Tree Mode: Desktop Overlay =================
let treeOverlay = null;
let ctrlPressed = false;
let isDragging = false;

function setTreeWidgetsCursor() {
    if (!treeOverlay) return;
    const wrappers = treeOverlay.querySelectorAll('.tree-widget');
    wrappers.forEach(w => {
        w.classList.toggle('ctrl-active', ctrlPressed);
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Control' && !ctrlPressed) {
        ctrlPressed = true;
        setTreeWidgetsCursor();
    }
});
document.addEventListener('keyup', (e) => {
    if (e.key === 'Control' && ctrlPressed) {
        ctrlPressed = false;
        isDragging = false;
        setTreeWidgetsCursor();
        // حذف بستن خودکار منو با رها کردن Ctrl
    }
});
window.addEventListener('blur', () => {
    ctrlPressed = false;
    isDragging = false;
    setTreeWidgetsCursor();
    closeContextMenuIfOpen();
});

document.addEventListener('wheel', function(e) {
    if (e.ctrlKey && isDragging) {
        e.preventDefault();
    }
}, { passive: false });

function defaultPos(id, defX, defY) {
    if (!data.widgetPositions) data.widgetPositions = {};
    if (!data.widgetPositions[id]) data.widgetPositions[id] = { x: defX, y: defY, scale: 1 };
    return data.widgetPositions[id];
}

function makeDraggable(wrapper, onSave, setScaleObj) {
    wrapper.addEventListener('mousedown', (e) => {
        if (!e.ctrlKey || e.button !== 0) return; // فقط کلیک چپ با Ctrl
        if (e.target.closest('button, input, .connector, a')) return;
        e.preventDefault();

        isDragging = true;

        const startLeft = wrapper.offsetLeft;
        const startTop = wrapper.offsetTop;
        const startMouseX = e.clientX;
        const startMouseY = e.clientY;
        let currentScale = parseFloat(wrapper.dataset.scale) || 1;

        const onMouseMove = (moveEvent) => {
            const dx = moveEvent.clientX - startMouseX;
            const dy = moveEvent.clientY - startMouseY;
            wrapper.style.left = (startLeft + dx) + 'px';
            wrapper.style.top = (startTop + dy) + 'px';
            drawConnections();
        };

        const onWheel = (wheelEvent) => {
            wheelEvent.preventDefault();
            const delta = wheelEvent.deltaY > 0 ? -0.05 : 0.05;
            const newScale = Math.min(3, Math.max(0.5, currentScale + delta));
            if (newScale === currentScale) return;

            const mouseX = wheelEvent.clientX;
            const mouseY = wheelEvent.clientY;
            const oldScale = currentScale;
            const scaleRatio = newScale / oldScale;

            const currentLeft = parseInt(wrapper.style.left) || startLeft;
            const currentTop = parseInt(wrapper.style.top) || startTop;

            const newLeft = mouseX - (mouseX - currentLeft) * scaleRatio;
            const newTop = mouseY - (mouseY - currentTop) * scaleRatio;

            wrapper.style.left = newLeft + 'px';
            wrapper.style.top = newTop + 'px';
            wrapper.style.transform = `scale(${newScale})`;
            wrapper.dataset.scale = newScale;

            currentScale = newScale;
            drawConnections();
        };

        const onMouseUp = (upEvent) => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            document.removeEventListener('wheel', onWheel, { passive: false });

            isDragging = false;

            const finalLeft = parseInt(wrapper.style.left);
            const finalTop = parseInt(wrapper.style.top);
            const finalScale = parseFloat(wrapper.dataset.scale) || 1;

            onSave(finalLeft, finalTop, finalScale);
            if (setScaleObj) setScaleObj(finalScale);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
        document.addEventListener('wheel', onWheel, { passive: false });
    });
}

function renderTreeLayout() {
    if (treeOverlay) treeOverlay.remove();
    document.getElementById('boxesContainer').innerHTML = '';
    document.body.classList.add('tree-mode');

    treeOverlay = document.createElement('div');
    treeOverlay.className = 'tree-canvas';
    treeOverlay.id = 'treeCanvas';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'connectionsSvg';
    svg.classList.add('connections-svg');
    treeOverlay.appendChild(svg);

    // --- Title Widget ---
    const titlePos = defaultPos('title', 100, 80);
    const titleWidget = document.createElement('div');
    titleWidget.className = 'tree-widget tree-widget-title';
    titleWidget.style.left = titlePos.x + 'px';
    titleWidget.style.top = titlePos.y + 'px';
    titleWidget.style.transform = `scale(${titlePos.scale || 1})`;
    titleWidget.dataset.scale = titlePos.scale || 1;
    titleWidget.textContent = 'welcome';
    makeDraggable(titleWidget,
        (x, y, scale) => { data.widgetPositions.title = { x, y, scale }; saveData(); },
        (scale) => { if (data.widgetPositions.title) data.widgetPositions.title.scale = scale; }
    );
    treeOverlay.appendChild(titleWidget);

    // --- Clock Widget ---
    const clockPos = defaultPos('clock', 100, 200);
    const clockWidget = document.createElement('div');
    clockWidget.className = 'tree-widget tree-widget-clock';
    clockWidget.id = 'treeClock';
    clockWidget.style.left = clockPos.x + 'px';
    clockWidget.style.top = clockPos.y + 'px';
    clockWidget.style.transform = `scale(${clockPos.scale || 1})`;
    clockWidget.dataset.scale = clockPos.scale || 1;
    clockWidget.textContent = '--:--';
    makeDraggable(clockWidget,
        (x, y, scale) => { data.widgetPositions.clock = { x, y, scale }; saveData(); },
        (scale) => { if (data.widgetPositions.clock) data.widgetPositions.clock.scale = scale; }
    );
    treeOverlay.appendChild(clockWidget);

    // --- Stats Widget ---
    const statsPos = defaultPos('stats', 100, 320);
    const statsWidget = document.createElement('div');
    statsWidget.className = 'tree-widget tree-widget-stat';
    statsWidget.id = 'treeStats';
    statsWidget.style.left = statsPos.x + 'px';
    statsWidget.style.top = statsPos.y + 'px';
    statsWidget.style.transform = `scale(${statsPos.scale || 1})`;
    statsWidget.dataset.scale = statsPos.scale || 1;
    statsWidget.innerHTML = `<span>📦 <span id="treeBoxCount">${data.boxes.length}</span> Boxes</span> &nbsp; 🔗 <span id="treeLinkCount">${data.boxes.reduce((s,b) => s + b.links.length, 0)}</span> Links`;
    makeDraggable(statsWidget,
        (x, y, scale) => { data.widgetPositions.stats = { x, y, scale }; saveData(); },
        (scale) => { if (data.widgetPositions.stats) data.widgetPositions.stats.scale = scale; }
    );
    treeOverlay.appendChild(statsWidget);

    // --- Search & Controls Widget ---
    const searchPos = defaultPos('search', window.innerWidth/2 - 250, 80);
    const searchWidget = document.createElement('div');
    searchWidget.className = 'tree-widget tree-widget-search';
    searchWidget.style.left = searchPos.x + 'px';
    searchWidget.style.top = searchPos.y + 'px';
    searchWidget.style.transform = `scale(${searchPos.scale || 1})`;
    searchWidget.dataset.scale = searchPos.scale || 1;
    searchWidget.innerHTML = `
        <input type="text" class="search-input" id="treeSearchInput" placeholder="Search links & boxes... (Ctrl+F)" oninput="liveSearchTree()">
        <div class="controls" style="margin-top:5px;">
            <button class="btn" onclick="addNewBox()">＋ New Box</button>
            <button class="btn" onclick="exportData()">💾 Export</button>
            <button class="btn" onclick="importData()">📥 Import</button>
            <button class="btn" onclick="clearAll()">🗑️ Clear All</button>
            <button class="view-mode-btn" onclick="cycleViewMode()" id="treeViewModeBtn">${getViewLabel()}</button>
        </div>
    `;
    makeDraggable(searchWidget,
        (x, y, scale) => { data.widgetPositions.search = { x, y, scale }; saveData(); },
        (scale) => { if (data.widgetPositions.search) data.widgetPositions.search.scale = scale; }
    );
    treeOverlay.appendChild(searchWidget);

    // --- Theme Widget ---
    const themePos = defaultPos('theme', window.innerWidth - 120, 80);
    const themeWidget = document.createElement('div');
    themeWidget.className = 'tree-widget tree-widget-theme';
    themeWidget.style.left = themePos.x + 'px';
    themeWidget.style.top = themePos.y + 'px';
    themeWidget.style.transform = `scale(${themePos.scale || 1})`;
    themeWidget.dataset.scale = themePos.scale || 1;
    themeWidget.innerHTML = `<div class="theme-center"></div>`;
    themeWidget.addEventListener('click', (e) => {
        e.stopPropagation();
        themeMenuOpen = !themeMenuOpen;
        document.getElementById('themeOptions').classList.toggle('active', themeMenuOpen);
    });
    makeDraggable(themeWidget,
        (x, y, scale) => { data.widgetPositions.theme = { x, y, scale }; saveData(); },
        (scale) => { if (data.widgetPositions.theme) data.widgetPositions.theme.scale = scale; }
    );
    treeOverlay.appendChild(themeWidget);

    // --- Navigator Widget ---
    const navPos = defaultPos('navigator', window.innerWidth - 200, 200);
    const navWidget = document.createElement('div');
    navWidget.className = 'box-navigator';
    navWidget.style.position = 'absolute';
    navWidget.style.left = navPos.x + 'px';
    navWidget.style.top = navPos.y + 'px';
    navWidget.style.transform = `scale(${navPos.scale || 1})`;
    navWidget.dataset.scale = navPos.scale || 1;
    navWidget.style.pointerEvents = 'auto';
    navWidget.innerHTML = `
        <div class="navigator-label">📦 Boxes</div>
        <div class="navigator-list" id="treeNavigatorList"></div>
    `;
    makeDraggable(navWidget,
        (x, y, scale) => { data.widgetPositions.navigator = { x, y, scale }; saveData(); },
        (scale) => { if (data.widgetPositions.navigator) data.widgetPositions.navigator.scale = scale; }
    );
    treeOverlay.appendChild(navWidget);

    // --- Box Widgets ---
    data.boxes.forEach(box => {
        if (!box.treeX) box.treeX = 300 + Math.random() * 400;
        if (!box.treeY) box.treeY = 400 + Math.random() * 300;
        if (!box.treeScale) box.treeScale = 1;

        const wrapper = document.createElement('div');
        wrapper.className = 'tree-widget tree-widget-box';
        wrapper.style.left = box.treeX + 'px';
        wrapper.style.top = box.treeY + 'px';
        wrapper.style.transform = `scale(${box.treeScale})`;
        wrapper.dataset.scale = box.treeScale;
        wrapper.dataset.boxId = box.id;

        const card = createBoxCard(box);
        wrapper.appendChild(card);

        makeDraggable(wrapper,
            (x, y, scale) => {
                box.treeX = x;
                box.treeY = y;
                box.treeScale = scale;
                saveData();
            },
            (scale) => {
                box.treeScale = scale;
                saveData();
            }
        );
        treeOverlay.appendChild(wrapper);
    });

    document.body.appendChild(treeOverlay);
    setTreeWidgetsCursor();
    updateTreeClockAndStats();
    updateTreeNavigator();
    setTimeout(drawConnections, 50);
}

function updateTreeClockAndStats() {
    const clockEl = document.getElementById('treeClock');
    if (clockEl) {
        const now = new Date();
        clockEl.textContent = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');
    }
    const boxCountEl = document.getElementById('treeBoxCount');
    const linkCountEl = document.getElementById('treeLinkCount');
    if (boxCountEl) boxCountEl.textContent = data.boxes.length;
    if (linkCountEl) linkCountEl.textContent = data.boxes.reduce((s,b) => s + b.links.length, 0);
}

function updateTreeNavigator() {
    const list = document.getElementById('treeNavigatorList');
    if (!list) return;
    list.innerHTML = data.boxes.length ? data.boxes.map(box =>
        `<div class="navigator-item" onclick="scrollToBox(${box.id})">${escapeHtml(box.title)}</div>`
    ).join('') : '<div class="navigator-item" style="opacity:0.5;">No boxes</div>';
}

// ================= Connections =================
function drawConnections() {
    const svg = document.getElementById('connectionsSvg');
    if (!svg) return;
    svg.innerHTML = '';
    if (!data.connections || !data.connections.length) return;

    data.connections.forEach(conn => {
        const fromEl = document.querySelector(`.link-item[data-link-id="${conn.from}"]`);
        const toEl = document.querySelector(`.link-item[data-link-id="${conn.to}"]`);
        if (!fromEl || !toEl) return;
        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();
        const fromX = fromRect.right;
        const fromY = fromRect.top + fromRect.height/2;
        const toX = toRect.left;
        const toY = toRect.top + toRect.height/2;

        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        const midX = (fromX + toX) / 2;
        const d = `M ${fromX} ${fromY} C ${midX} ${fromY}, ${midX} ${toY}, ${toX} ${toY}`;
        path.setAttribute('d', d);
        path.setAttribute('stroke', 'var(--accent)');
        path.setAttribute('stroke-width', '2');
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke-dasharray', '5,3');
        path.style.pointerEvents = 'stroke';
        path.style.cursor = 'pointer';
        path.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            deleteConnection(conn.from, conn.to);
        });
        svg.appendChild(path);
    });
}

function deleteConnection(fromId, toId) {
    data.connections = data.connections.filter(c => !(c.from === fromId && c.to === toId));
    saveData();
    drawConnections();
}

function addConnection(fromId, toId) {
    if (fromId === toId) return;
    const exists = data.connections.some(c => c.from === fromId && c.to === toId);
    if (!exists) {
        data.connections.push({ from: fromId, to: toId });
        saveData();
        drawConnections();
    }
}

let drawingLine = null;
function startDrawingConnection(fromId, e) {
    const svg = document.getElementById('connectionsSvg');
    if (!svg) return;
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('stroke', 'var(--accent)');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke-dasharray', '5,3');
    svg.appendChild(path);
    drawingLine = { fromId, path, startX: e.clientX, startY: e.clientY };

    const onMouseMove = (moveEvent) => {
        if (!drawingLine) return;
        const x = moveEvent.clientX, y = moveEvent.clientY;
        const d = `M ${drawingLine.startX} ${drawingLine.startY} C ${(drawingLine.startX+x)/2} ${drawingLine.startY}, ${(drawingLine.startX+x)/2} ${y}, ${x} ${y}`;
        path.setAttribute('d', d);
    };
    const onMouseUp = (upEvent) => {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        if (drawingLine) {
            const target = document.elementFromPoint(upEvent.clientX, upEvent.clientY);
            const connector = target?.closest('.connector');
            if (connector && connector.dataset.linkId && connector.dataset.linkId !== drawingLine.fromId) {
                addConnection(drawingLine.fromId, connector.dataset.linkId);
            }
            svg.removeChild(path);
        }
        drawingLine = null;
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
}

// ================= View Mode Management =================
function applyViewMode() {
    document.getElementById('viewModeBtn').textContent = getViewLabel();
    const treeBtn = document.getElementById('treeViewModeBtn');
    if (treeBtn) treeBtn.textContent = getViewLabel();

    if (treeOverlay) {
        treeOverlay.remove();
        treeOverlay = null;
    }
    document.body.classList.remove('tree-mode');
    closeContextMenuIfOpen();

    if (!data.boxes.length) {
        document.getElementById('boxesContainer').innerHTML = '<div class="empty-state"><h3>No boxes yet!</h3></div>';
        updateHeaderStats();
        updateNavigatorList();
        return;
    }

    if (currentViewMode === 'tree') {
        renderTreeLayout();
    } else {
        renderViewLayout();
    }
    updateHeaderStats();
}

function renderViewLayout() {
    const container = document.getElementById('boxesContainer');
    container.innerHTML = '';
    if (!data.boxes.length) return;

    if (currentViewMode === 'grid') {
        const grid = document.createElement('div'); grid.className = 'boxes-grid';
        data.boxes.forEach(box => grid.appendChild(createBoxCard(box)));
        container.appendChild(grid);
    } else if (currentViewMode === 'sidebar') {
        const layout = document.createElement('div'); layout.className = 'sidebar-layout';
        const sidebar = document.createElement('div'); sidebar.className = 'sidebar';
        const main = document.createElement('div'); main.className = 'main-content';
        openSidebarBoxId = null;
        data.boxes.forEach((box, idx) => {
            const item = document.createElement('div'); item.className = 'sidebar-item'; item.textContent = box.title; item.dataset.boxId = box.id;
            if (box.color) item.style.borderColor = box.color;
            if (idx === 0) { item.classList.add('active'); main.appendChild(createBoxCard(box)); openSidebarBoxId = box.id; }
            sidebar.appendChild(item);
        });
        layout.appendChild(sidebar); layout.appendChild(main);
        container.appendChild(layout);
    } else if (currentViewMode === 'accordion') {
        const acc = document.createElement('div'); acc.className = 'accordion-layout';
        data.boxes.forEach(box => {
            const item = document.createElement('div'); item.className = 'accordion-item'; item.dataset.boxId = box.id;
            if (box.color) item.style.borderColor = box.color;
            const isLocked = box.locked && !unlockedBoxes[box.id];
            if (isLocked) item.classList.add('locked-content');
            item.innerHTML = `
                <div class="accordion-header"><span class="accordion-icon-dot"></span><span class="accordion-title-text">${escapeHtml(box.title)}</span></div>
                <div class="accordion-content"><div class="accordion-content-inner">
                    <div class="add-link-form">
                        <input type="text" id="linkName-${box.id}" class="mini-input" placeholder="Link name">
                        <input type="text" id="linkUrl-${box.id}" class="mini-input" placeholder="URL" oninput="autoSuggestName(${box.id})">
                        <button class="file-browse-btn" id="fileBtn-${box.id}">📁</button>
                        <button class="add-link-btn" data-action="addLink" data-box-id="${box.id}">＋</button>
                    </div>
                    <div class="links-list">${renderLinksHTML(box.links, box.id)}</div>
                    ${isLocked ? `<div class="lock-overlay"><input type="password" id="lockPass-${box.id}" placeholder="Password"></div>` : ''}
                </div></div>`;
            const fileBtn = item.querySelector(`#fileBtn-${box.id}`);
            if (fileBtn) fileBtn.addEventListener('click', (e) => { e.preventDefault(); browseFileForBox(box.id); });
            const passInput = item.querySelector(`#lockPass-${box.id}`);
            if (passInput) passInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); unlockBox(box.id); } });
            acc.appendChild(item);
        });
        container.appendChild(acc);
    }
    updateHeaderStats();
    updateNavigatorList();
}

function cycleViewMode() {
    currentViewMode = VIEW_MODES[(VIEW_MODES.indexOf(currentViewMode) + 1) % VIEW_MODES.length];
    applyViewMode();
}

// ================= Global Event Delegation =================
document.addEventListener('click', async function(e) {
    const connector = e.target.closest('.connector');
    if (connector) {
        e.stopPropagation();
        startDrawingConnection(connector.dataset.linkId, e);
        return;
    }

    const fileLink = e.target.closest('a[data-file-id]');
    if (fileLink) {
        e.preventDefault();
        const fileId = fileLink.dataset.fileId;
        const handle = await getFileHandle(fileId);
        if (handle) {
            try {
                if (await handle.queryPermission({ mode: 'read' }) !== 'granted') {
                    await handle.requestPermission({ mode: 'read' });
                }
                const file = await handle.getFile();
                window.open(URL.createObjectURL(file), '_blank');
            } catch { alert('Could not open file.'); }
        } else alert('File handle lost. Please re-add the file.');
        return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
        e.preventDefault(); e.stopPropagation();
        const action = actionBtn.dataset.action;
        const boxId = parseInt(actionBtn.dataset.boxId);
        if (action === 'addLink') addLinkToBox(boxId);
        else if (action === 'deleteLink') {
            const linkIndex = parseInt(actionBtn.dataset.linkIndex);
            deleteLink(e, boxId, linkIndex);
        }
    }
});

document.getElementById('boxesContainer').addEventListener('click', function(e) {
    const target = e.target;
    const accordionHeader = target.closest('.accordion-header');
    if (accordionHeader && !target.closest('.box-btn, .reset-color-btn, .add-link-btn, .delete-link, [data-action]')) {
        const item = accordionHeader.closest('.accordion-item');
        if (!item) return;
        const content = item.querySelector('.accordion-content');
        const isOpen = item.classList.contains('open');
        if (content.style.maxHeight === 'none') content.style.maxHeight = content.scrollHeight + 'px';
        if (isOpen) {
            content.style.maxHeight = content.scrollHeight + 'px';
            content.offsetHeight;
            content.style.maxHeight = '0px';
            item.classList.remove('open');
        } else {
            item.classList.add('open');
            content.style.maxHeight = '0px';
            content.offsetHeight;
            content.style.maxHeight = content.scrollHeight + 'px';
        }
        content.addEventListener('transitionend', function handler() {
            if (item.classList.contains('open')) content.style.maxHeight = 'none';
            content.removeEventListener('transitionend', handler);
        });
        return;
    }
    const sidebarItem = target.closest('.sidebar-item');
    if (sidebarItem) {
        const boxId = parseInt(sidebarItem.dataset.boxId);
        const main = document.querySelector('.main-content');
        if (!main) return;
        const isCurrentlyOpen = (openSidebarBoxId === boxId);
        document.querySelectorAll('.sidebar-item').forEach(el => el.classList.remove('active'));
        if (isCurrentlyOpen) {
            main.innerHTML = '';
            openSidebarBoxId = null;
            return;
        }
        sidebarItem.classList.add('active');
        main.innerHTML = '';
        const box = data.boxes.find(b => b.id === boxId);
        if (box) {
            const newCard = createBoxCard(box);
            newCard.classList.add('visible');
            main.appendChild(newCard);
            openSidebarBoxId = boxId;
        }
    }
});

// ================= Box Operations =================
async function addNewBox() {
    const title = await promptAsync('New box name:', 'New Box');
    if (title) {
        data.boxes.push({
            id: Date.now(),
            title,
            links: [],
            color: null,
            locked: false,
            password: null,
            treeX: 300 + Math.random() * 400,
            treeY: 400 + Math.random() * 300,
            treeScale: 1
        });
        saveData(); applyViewMode();
    }
}

async function editBoxTitle(id) {
    const box = data.boxes.find(b => b.id === id);
    if (box) {
        const newTitle = await promptAsync('New name:', box.title);
        if (newTitle) { box.title = newTitle; saveData(); applyViewMode(); }
    }
}

function deleteBox(id) {
    if (confirm('Delete this box?')) {
        const box = data.boxes.find(b => b.id === id);
        if (box) {
            const linkIds = box.links.map(l => l.id);
            data.connections = data.connections.filter(c => !linkIds.includes(c.from) && !linkIds.includes(c.to));
        }
        data.boxes = data.boxes.filter(b => b.id !== id);
        delete unlockedBoxes[id];
        saveData(); applyViewMode();
    }
}

function addLinkToBox(id) {
    const n = document.getElementById(`linkName-${id}`), u = document.getElementById(`linkUrl-${id}`);
    if (!n || !u) return;
    const name = n.value.trim(), url = u.value.trim();
    if (!name) { alert('Enter link name!'); return; }
    if (!url) { alert('Enter URL or choose a file!'); return; }
    const box = data.boxes.find(b => b.id === id);
    if (!box) return;
    const newLink = { id: `l_${Date.now()}_${Math.random().toString(36).slice(2,7)}`, name, url, type: 'url' };
    if (url.startsWith('file://')) {
        const stored = browseFileForBox.lastHandle[id];
        if (stored && stored.fileId) {
            newLink.type = 'file';
            newLink.fileId = stored.fileId;
            delete browseFileForBox.lastHandle[id];
        } else {
            alert('Please browse a file first.');
            return;
        }
    } else {
        if (!url.startsWith('http')) newLink.url = 'https://' + url;
    }
    box.links.push(newLink);
    saveData(); applyViewMode();
    n.value = ''; u.value = '';
}

function deleteLink(e, boxId, idx) {
    e.preventDefault(); e.stopPropagation();
    const b = data.boxes.find(b => b.id === boxId);
    if (b && b.links[idx]) {
        const link = b.links[idx];
        data.connections = data.connections.filter(c => c.from !== link.id && c.to !== link.id);
        if (link.type === 'file' && link.fileId) removeFileHandle(link.fileId);
        b.links.splice(idx, 1);
        saveData(); applyViewMode();
    }
}

// ================= Lock =================
async function toggleLock(boxId) {
    const box = data.boxes.find(b => b.id === boxId);
    if (!box) return;
    if (box.locked) {
        const pass = await promptAsync('Enter box password:');
        if (pass === box.password) { box.locked = false; delete unlockedBoxes[boxId]; saveData(); applyViewMode(); }
        else if (pass !== null) alert('Wrong password!');
    } else {
        const pass = await promptAsync('Set a password to lock this box:');
        if (pass) { box.locked = true; box.password = pass; unlockedBoxes[boxId] = false; saveData(); applyViewMode(); }
    }
}

function unlockBox(boxId) {
    const box = data.boxes.find(b => b.id === boxId);
    const input = document.getElementById(`lockPass-${boxId}`);
    const error = document.getElementById(`lockError-${boxId}`);
    if (!box || !input) return;
    if (input.value === box.password) {
        unlockedBoxes[boxId] = true;
        applyViewMode();
    } else {
        error.style.display = 'block';
        setTimeout(() => error.style.display = 'none', 2000);
    }
}

// ================= Box Color =================
function pickBoxColor(boxId) {
    const box = data.boxes.find(b => b.id === boxId);
    if (!box) return;
    const input = document.createElement('input'); input.type = 'color'; input.value = box.color || '#667eea';
    input.onchange = () => { box.color = input.value; saveData(); applyViewMode(); };
    input.click();
}

function resetBoxColor(boxId) {
    const box = data.boxes.find(b => b.id === boxId);
    if (box) { box.color = null; saveData(); applyViewMode(); }
}

// ================= Search =================
let searchTimer;
function liveSearch() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        const query = document.getElementById('searchInput').value.trim().toLowerCase();
        document.querySelectorAll('.box, .accordion-item').forEach(container => {
            const links = container.querySelectorAll('.link-item');
            let visibleLinks = 0;
            links.forEach(link => {
                const text = link.textContent.toLowerCase();
                if (!query || text.includes(query)) { link.style.display = ''; visibleLinks++; }
                else link.style.display = 'none';
            });
            const titleEl = container.querySelector('.box-title') || container.querySelector('.accordion-title-text');
            const boxTitle = titleEl ? titleEl.textContent.toLowerCase() : '';
            const boxMatches = !query || boxTitle.includes(query);
            if (query && !boxMatches && visibleLinks === 0) container.classList.add('dimmed');
            else container.classList.remove('dimmed');
        });
    }, 200);
}
document.getElementById('searchInput').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        const query = this.value.trim().toLowerCase();
        if (!query) return;
        const firstVisibleLink = document.querySelector('.link-item:not([style*="display: none"]) a');
        if (firstVisibleLink) firstVisibleLink.click();
    }
});

function liveSearchTree() {
    const query = document.getElementById('treeSearchInput')?.value.trim().toLowerCase() || '';
    document.querySelectorAll('.tree-widget-box').forEach(box => {
        const links = box.querySelectorAll('.link-item');
        let visible = 0;
        links.forEach(link => {
            const match = !query || link.textContent.toLowerCase().includes(query);
            link.style.display = match ? '' : 'none';
            if (match) visible++;
        });
        box.style.opacity = query && !visible ? '0.2' : '1';
    });
}

// ================= Keyboard Shortcuts =================
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.shiftKey && e.key === 'N') { e.preventDefault(); addNewBox(); }
    else if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        if (currentViewMode === 'tree') {
            document.getElementById('treeSearchInput')?.focus();
        } else {
            document.getElementById('searchInput').focus();
        }
    }
});

// ================= Clock & Stats =================
function updateClock() {
    const now = new Date();
    document.getElementById('clock').textContent = now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0');
}
function updateHeaderStats() {
    document.getElementById('boxCount').textContent = data.boxes.length;
    document.getElementById('linkCount').textContent = data.boxes.reduce((sum, box) => sum + box.links.length, 0);
}

// ================= Navigator =================
function updateNavigatorList() {
    const container = document.getElementById('navigatorList');
    if (!container) return;
    if (!data.boxes.length) {
        container.innerHTML = '<div class="navigator-item" style="opacity:0.5;">No boxes</div>';
        return;
    }
    container.innerHTML = '';
    data.boxes.forEach(box => {
        const item = document.createElement('div');
        item.className = 'navigator-item';
        item.textContent = box.title;
        item.dataset.boxId = box.id;
        item.addEventListener('click', (e) => { e.stopPropagation(); scrollToBox(box.id); });
        container.appendChild(item);
    });
}
function scrollToBox(boxId) {
    let targetBox = document.querySelector(`.box[data-box-id='${boxId}'], .accordion-item[data-box-id='${boxId}']`);
    if (!targetBox && currentViewMode === 'sidebar') {
        const sidebarItem = document.querySelector(`.sidebar-item[data-box-id='${boxId}']`);
        if (sidebarItem) {
            sidebarItem.click();
            setTimeout(() => {
                targetBox = document.querySelector(`.main-content .box[data-box-id='${boxId}']`);
                if (targetBox) targetBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
            return;
        }
    }
    if (targetBox) {
        targetBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
        targetBox.style.transition = 'box-shadow 0.2s';
        targetBox.style.boxShadow = `0 0 0 2px var(--accent), 0 0 0 4px var(--accent2)`;
        setTimeout(() => { targetBox.style.boxShadow = ''; }, 1000);
    }
}

// ================= Import/Export/Clear =================
function exportData() {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'linkdoni-backup.json';
    a.click();
    alert('Backup saved!');
}
function importData() {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json';
    input.onchange = e => {
        const file = e.target.files[0], reader = new FileReader();
        reader.onload = ev => {
            try {
                const imp = JSON.parse(ev.target.result);
                if (imp.boxes && Array.isArray(imp.boxes)) {
                    data.boxes = imp.boxes.map(b => ({
                        id: b.id || Date.now() + Math.random(),
                        title: b.title || 'Untitled',
                        links: Array.isArray(b.links) ? b.links.map(l => ({
                            id: l.id || `l_${Date.now()}_${Math.random().toString(36).slice(2,7)}`,
                            name: l.name || 'Link',
                            url: l.url || '#',
                            type: l.type || 'url',
                            fileId: l.fileId || null
                        })) : [],
                        color: b.color || null,
                        locked: !!b.locked,
                        password: b.password || null,
                        treeX: b.treeX || 300 + Math.random() * 400,
                        treeY: b.treeY || 400 + Math.random() * 300,
                        treeScale: b.treeScale || 1
                    }));
                    data.connections = imp.connections || [];
                    data.widgetPositions = imp.widgetPositions || {};
                    for (let key in data.widgetPositions) {
                        if (data.widgetPositions[key].scale === undefined) {
                            data.widgetPositions[key].scale = 1;
                        }
                    }
                    saveData(); applyViewMode(); alert('Data imported!');
                } else alert('Invalid file!');
            } catch { alert('Error reading file!'); }
        };
        reader.readAsText(file);
    };
    input.click();
}
function clearAll() {
    if (confirm('Delete all?')) {
        localStorage.removeItem('linkdoni-rgb-data');
        data.boxes = [];
        data.connections = [];
        data.widgetPositions = {};
        unlockedBoxes = {};
        applyViewMode();
        alert('Cleared!');
    }
}

// ================= Save/Load =================
function saveData() {
    localStorage.setItem('linkdoni-rgb-data', JSON.stringify(data));
    updateHeaderStats();
    updateNavigatorList();
    if (currentViewMode === 'tree') {
        updateTreeClockAndStats();
        updateTreeNavigator();
    }
}
function loadData() {
    const saved = localStorage.getItem('linkdoni-rgb-data');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.boxes && Array.isArray(parsed.boxes)) {
                data.boxes = parsed.boxes.map(b => {
                    if (!b.treeX) b.treeX = 300 + Math.random() * 400;
                    if (!b.treeY) b.treeY = 400 + Math.random() * 300;
                    if (!b.treeScale) b.treeScale = 1;
                    ensureLinkIds(b);
                    return b;
                });
            }
            data.connections = parsed.connections || [];
            data.widgetPositions = parsed.widgetPositions || {};
            for (let key in data.widgetPositions) {
                if (data.widgetPositions[key].scale === undefined) {
                    data.widgetPositions[key].scale = 1;
                }
            }
        } catch (e) {}
    }
    loadViewMode();
    updateNavigatorList();
}
function loadViewMode() {
    const saved = localStorage.getItem('linkdoni-view-mode');
    if (saved && VIEW_MODES.includes(saved)) currentViewMode = saved;
    applyViewMode();
}

// ================= Start =================
loadTheme();
loadData();
updateClock();
updateHeaderStats();
setInterval(updateClock, 1000);
setInterval(() => { if (currentViewMode === 'tree') updateTreeClockAndStats(); }, 1000);
restartParticleSystem();

window.autoSuggestName = function(boxId) {
    const urlInput = document.getElementById(`linkUrl-${boxId}`);
    const nameInput = document.getElementById(`linkName-${boxId}`);
    if (urlInput && nameInput && !nameInput.value.trim()) {
        let host = '';
        try { host = new URL(urlInput.value).hostname.replace('www.', ''); } catch(e) {}
        if (host) nameInput.value = host.split('.')[0].charAt(0).toUpperCase() + host.split('.')[0].slice(1);
    }
};