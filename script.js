const $ = (id) => document.getElementById(id);

function showError(inp, err, msg) {
    if (err) err.textContent = "⚠️ " + msg;
    if (inp) { inp.classList.remove("input-error"); void inp.offsetWidth; inp.classList.add("input-error"); }
}
function clearError(inp, err) {
    if (err) err.textContent = "";
    if (inp) inp.classList.remove("input-error");
}
function speakText(text) {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const msg = new SpeechSynthesisUtterance(text); msg.rate = 0.95;
        window.speechSynthesis.speak(msg);
    }
}
function startVoiceToInput(btn, targetInput, errorEl) {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) return showError(targetInput, errorEl, "Voice typing not supported here. Try Chrome!");
    const rec = new Speech(); rec.lang = "en-US"; btn.textContent = "🔴"; rec.start();
    rec.onresult = (e) => { targetInput.value = e.results.item(0).item(0).transcript; clearError(targetInput, errorEl); btn.textContent = "🎤"; };
    rec.onerror = () => { btn.textContent = "🎤"; };
}
function animateSectionPenguin(svgId, msgId, messageText) {
    const svg = $(svgId), msgEl = $(msgId);
    if (msgEl && messageText) msgEl.textContent = messageText;
    if (svg) { svg.classList.remove("penguin-look"); void svg.offsetWidth; svg.classList.add("penguin-look"); clearTimeout(svg._t); svg._t = setTimeout(() => svg.classList.remove("penguin-look"), 1200); }
}

let currentZoom = 100;
if ($("zoomInBtn")) $("zoomInBtn").onclick = () => { if (currentZoom < 150) { currentZoom += 10; document.body.style.zoom = currentZoom + "%"; } };
if ($("zoomOutBtn")) $("zoomOutBtn").onclick = () => { if (currentZoom > 80) { currentZoom -= 10; document.body.style.zoom = currentZoom + "%"; } };
if ($("zoomResetBtn")) $("zoomResetBtn").onclick = () => { currentZoom = 100; document.body.style.zoom = "100%"; };

const darkModeBtn = $("darkModeBtn");
if (localStorage.getItem("darkMode") === "enabled") { document.body.classList.add("dark-mode"); if (darkModeBtn) darkModeBtn.textContent = "☀️ Light Theme"; }
if (darkModeBtn) darkModeBtn.onclick = () => { document.body.classList.toggle("dark-mode"); const d = document.body.classList.contains("dark-mode"); localStorage.setItem("darkMode", d ? "enabled" : "disabled"); darkModeBtn.textContent = d ? "☀️ Light Theme" : "🌙 Dark Theme"; };
if ($("printBtn")) $("printBtn").onclick = () => window.print();

let deferredInstallPrompt = null;
const installAppBtn = $("installAppBtn");
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredInstallPrompt = e; if (installAppBtn) installAppBtn.style.display = "inline-block"; });
if (installAppBtn) installAppBtn.onclick = async () => {
    if (deferredInstallPrompt) { deferredInstallPrompt.prompt(); const c = await deferredInstallPrompt.userChoice; if (c.outcome === "accepted") installAppBtn.textContent = "✅ VELOCARE INSTALLED"; deferredInstallPrompt = null; }
    else alert("📲 To install VeloCare App:\n• Chrome/Edge: Click the Install icon in the address bar or menu (⋮) → 'Install VeloCare'.\n• iPhone/iPad (Safari): Tap Share → 'Add to Home Screen'.");
};
const loginScreen = $("loginScreen"), mainApp = $("mainApp"), gameCenterPage = $("gameCenterPage"), openGameCenterBtn = $("openGameCenterBtn");
const usernameInput = $("usernameInput"), emailInput = $("emailInput"), passwordInput = $("passwordInput"), confirmPasswordInput = $("confirmPasswordInput");
const loginError = $("loginError"), penguinSpeech = $("penguinSpeech");

if (usernameInput) usernameInput.oninput = () => { clearError(usernameInput, loginError); const v = usernameInput.value.trim(); if (penguinSpeech) penguinSpeech.textContent = v ? `Hi ${v}! 👋` : "Welcome to VeloCare! 👋"; };
if (emailInput) emailInput.oninput = () => clearError(emailInput, loginError);
if (passwordInput) passwordInput.oninput = () => clearError(passwordInput, loginError);
if (confirmPasswordInput) confirmPasswordInput.oninput = () => clearError(confirmPasswordInput, loginError);

function showPlanner(userObj) {
    if ($("welcomeUserText")) $("welcomeUserText").textContent = "👋 Welcome, " + userObj.name + "!";
    if ($("welcomeEmailText")) $("welcomeEmailText").textContent = userObj.email;
    if (loginScreen) loginScreen.style.display = "none";
    if (gameCenterPage) gameCenterPage.style.display = "none";
    if (mainApp) mainApp.style.display = "block";
    if (openGameCenterBtn) openGameCenterBtn.style.display = "inline-block";
}
const savedAccount = JSON.parse(localStorage.getItem("plannerAccount"));
if (savedAccount) showPlanner(savedAccount);

if ($("loginBtn")) $("loginBtn").onclick = () => {
    const name = usernameInput.value.trim(), email = emailInput.value.trim(), pass = passwordInput.value, confirmPass = confirmPasswordInput.value;
    if (!name) return showError(usernameInput, loginError, "Enter your username first!");
    if (!email || !email.includes("@")) return showError(emailInput, loginError, "Enter a valid email address!");
    if (pass.length < 4) return showError(passwordInput, loginError, "Create a password (at least 4 characters)!");
    if (pass !== confirmPass) return showError(confirmPasswordInput, loginError, "Passwords do not match!");
    const account = { name, email, pass }; localStorage.setItem("plannerAccount", JSON.stringify(account));
    if (loginScreen) loginScreen.style.display = "none";
    if ($("successUserSubtext")) $("successUserSubtext").textContent = `Welcome, ${name}! Opening your VeloCare Planner...`;
    if ($("loginSuccessScreen")) { $("loginSuccessScreen").style.display = "block"; setTimeout(() => { $("loginSuccessScreen").style.display = "none"; showPlanner(account); }, 1800); }
    else showPlanner(account);
};
if ($("logoutBtn")) $("logoutBtn").onclick = () => {
    localStorage.removeItem("plannerAccount");
    if (mainApp) mainApp.style.display = "none"; if (gameCenterPage) gameCenterPage.style.display = "none"; if (openGameCenterBtn) openGameCenterBtn.style.display = "none";
    if (loginScreen) loginScreen.style.display = "block";
    usernameInput.value = ""; emailInput.value = ""; passwordInput.value = ""; confirmPasswordInput.value = "";
};

const themeBgContainer = $("themeBgContainer");
const THEME_CLASSES = ["theme-stationery", "theme-health", "theme-water", "theme-shopping", "theme-fitness", "theme-food", "theme-home", "theme-work", "theme-travel", "theme-general"];
const THEME_ICONS = {
    default: ["💧", "💊", "✏️", "💰", "🏃", "🍎", "✅", "✨", "🩺", "📚", "🥤", "🛍️"],
    stationery: ["✏️", "📚", "📓", "✂️", "🖍️", "📏", "🖊️", "📎"], health: ["💊", "🩺", "❤️", "🏥", "🩹", "🧬", "🌡️", "🍎"],
    water: ["💧", "🌊", "🥤", "💦", "🧊", "🚰", "🫧", "💙"], shopping: ["💰", "🛍️", "💳", "🧾", "🪙", "💵", "🛒", "🏷️"],
    fitness: ["🏃", "🚶", "👟", "🧘", "🏋️", "⚡", "🚴", "🏅"], food: ["🍔", "🍕", "🍎", "🥗", "☕", "🍰", "🍱", "🥑"],
    home: ["🧹", "🧺", "🧼", "🧽", "✨", "🏡", "🪴", "🛏️"], work: ["💻", "📧", "📱", "📊", "🗂️", "⚡", "🖥️", "📅"],
    travel: ["🚗", "🚌", "✈️", "🗺️", "⛽", "🎒", "🚆", "🧭"], general: ["✅", "⭐", "🚀", "🎯", "💡", "✨", "🌟", "📌"]
};

function applyDynamicTheme(themeKey) {
    document.body.classList.remove(...THEME_CLASSES);
    if (themeBgContainer) themeBgContainer.innerHTML = "";
    const activeKey = (themeKey && Object.prototype.hasOwnProperty.call(THEME_ICONS, themeKey)) ? themeKey : "default";
    if (activeKey !== "default") document.body.classList.add("theme-" + activeKey);
    const chosenIcons = THEME_ICONS[activeKey] || THEME_ICONS.default;
    if (themeBgContainer) {
        for (let i = 0; i < 20; i++) {
            const span = document.createElement("span"); span.className = "floating-theme-icon"; span.textContent = chosenIcons[i % chosenIcons.length];
            span.style.left = Math.random() * 95 + "vw"; span.style.fontSize = (24 + Math.random() * 22) + "px";
            span.style.animationDuration = (7 + Math.random() * 7) + "s"; span.style.animationDelay = (Math.random() * 4) + "s";
            themeBgContainer.appendChild(span);
        }
    }
}
applyDynamicTheme("default");

function detectThemeFromText(text) {
    const t = text.toLowerCase();
    if (t.includes("pen") || t.includes("book") || t.includes("study") || t.includes("read") || t.includes("exam")) return "stationery";
    if (t.includes("health") || t.includes("tablet") || t.includes("medicine") || t.includes("pill") || t.includes("doctor")) return "health";
    if (t.includes("water") || t.includes("drink") || t.includes("hydrate") || t.includes("bottle") || t.includes("glass")) return "water";
    if (t.includes("walk") || t.includes("run") || t.includes("exercise") || t.includes("gym") || t.includes("yoga")) return "fitness";
    if (t.includes("food") || t.includes("eat") || t.includes("cook") || t.includes("lunch") || t.includes("dinner")) return "food";
    if (t.includes("clean") || t.includes("wash") || t.includes("laundry") || t.includes("room") || t.includes("home")) return "home";
    if (t.includes("work") || t.includes("email") || t.includes("call") || t.includes("meeting") || t.includes("laptop")) return "work";
    if (t.includes("travel") || t.includes("bus") || t.includes("train") || t.includes("trip") || t.includes("car")) return "travel";
    if (t.includes("buy") || t.includes("shop") || t.includes("bill") || t.includes("pay") || t.includes("money")) return "shopping";
    return "general";
}
if ($("resetThemeBtn")) $("resetThemeBtn").onclick = () => applyDynamicTheme("default");
const fullScreenClueOverlay = $("fullScreenClueOverlay"), fullScreenClueTitle = $("fullScreenClueTitle"), fullScreenClueList = $("fullScreenClueList");
const closeFullScreenClueBtn = $("closeFullScreenClueBtn"), taskSolutionBox = $("taskSolutionBox"), taskSolutionPreview = $("taskSolutionPreview"), viewMoreCluesBtn = $("viewMoreCluesBtn");
let lastGeneratedTaskTitle = "", lastGenerated10Clues = new Array(), clueTypingTimer = null;

function build10CluesForTask(taskText) {
    return [
        `1. Define the exact finish line for "${taskText}" before starting.`,
        "2. Clear clutter from your workspace so you can focus smoothly.",
        "3. Break the work into one small 2-minute starter action right now.",
        "4. Put your phone on Do Not Disturb until this step is done.",
        "5. Gather any tools, notes, or links needed in one place.",
        "6. Focus on steady progress rather than perfection on the first pass.",
        "7. Check off sub-steps mentally as you move forward.",
        "8. Do a quick 30-second quality check once finished.",
        "9. Watch the live 2-minute Focus Timer countdown on your task card.",
        "10. Click Completed once the timer finishes to claim your +2 Coins!"
    ];
}

function openFullScreen10Clues(taskText, cluesArray) {
    if (!fullScreenClueOverlay || !fullScreenClueList) return;
    clearInterval(clueTypingTimer);
    if (fullScreenClueTitle) fullScreenClueTitle.textContent = `💡 10 Expert Clues for: "${taskText}"`;
    fullScreenClueList.innerHTML = ""; fullScreenClueOverlay.style.display = "flex";
    let idx = 0;
    function typeNextClue() {
        if (idx >= cluesArray.length) return;
        const item = document.createElement("div"); item.className = "clue-item-card"; fullScreenClueList.appendChild(item);
        const fullLine = cluesArray.at(idx); let charPos = 0;
        clueTypingTimer = setInterval(() => {
            charPos += 3; item.textContent = fullLine.slice(0, charPos);
            if (charPos >= fullLine.length) { item.textContent = fullLine; clearInterval(clueTypingTimer); idx++; setTimeout(typeNextClue, 90); }
        }, 16);
    }
    typeNextClue();
}

function showMinimizedClueBox(taskText, cluesArray) {
    if (!taskSolutionBox || !taskSolutionPreview) return;
    taskSolutionPreview.textContent = `💡 Top Clues for "${taskText}":\n${cluesArray.at(0)}\n${cluesArray.at(1)}\n${cluesArray.at(2)}`;
    taskSolutionBox.style.display = "block";
}
if (closeFullScreenClueBtn) closeFullScreenClueBtn.onclick = () => { clearInterval(clueTypingTimer); fullScreenClueOverlay.style.display = "none"; if (lastGeneratedTaskTitle && lastGenerated10Clues.length) showMinimizedClueBox(lastGeneratedTaskTitle, lastGenerated10Clues); };
if (viewMoreCluesBtn) viewMoreCluesBtn.onclick = () => { if (lastGeneratedTaskTitle && lastGenerated10Clues.length) openFullScreen10Clues(lastGeneratedTaskTitle, lastGenerated10Clues); };

const MIN_FOCUS_SECONDS = 120;
const taskPriority = $("taskPriority"), taskTime = $("taskTime"), taskInput = $("taskInput"), taskError = $("taskError"), taskList = $("taskList"), quickTasksBox = $("quickTasksBox");
if (taskInput) taskInput.onfocus = () => { if (quickTasksBox) quickTasksBox.style.display = "flex"; animateSectionPenguin("taskPenguinSvg", "taskPenguinMsg", "Looking at your ideas! Pick or type one 👀"); };
document.querySelectorAll(".chip-btn").forEach(btn => {
    btn.onclick = () => { const c = btn.getAttribute("data-task"); if (taskInput) taskInput.value = c; clearError(taskInput, taskError); if (quickTasksBox) quickTasksBox.style.display = "none"; applyDynamicTheme(detectThemeFromText(c)); animateSectionPenguin("taskPenguinSvg", "taskPenguinMsg", `Great pick: "${c}"! Click Add ✨`); };
});
let tasks = JSON.parse(localStorage.getItem("myTasksV3")) || new Array();
function isSpamTask(text) { const c = text.trim().toLowerCase(); return c.length < 4 || /^(.)\1+$/.test(c) || !/[a-zA-Z]/.test(c) || tasks.some(t => t.text.toLowerCase() === c); }
if ($("voiceTaskBtn")) $("voiceTaskBtn").onclick = () => startVoiceToInput($("voiceTaskBtn"), taskInput, taskError);

function saveAndRenderTasks() {
    localStorage.setItem("myTasksV3", JSON.stringify(tasks)); if (!taskList) return; taskList.innerHTML = "";
    tasks.forEach((task, i) => {
        const li = document.createElement("li"); if (task.done) li.classList.add("completed");
        const infoWrapper = document.createElement("div"); infoWrapper.className = "task-info-wrapper";
        const span = document.createElement("span"); span.className = "task-text";
        span.textContent = `${task.done ? "✅" : "⬜"} ${task.priority} | ${task.text}${task.time ? ` [⏰ ${task.time}]` : ""}`;
        infoWrapper.appendChild(span);

        const rem = Math.max(0, MIN_FOCUS_SECONDS - Math.floor((Date.now() - (task.createdAt || 0)) / 1000));
        if (!task.done && rem > 0) {
            const tb = document.createElement("div"); tb.className = "focus-timer-pill"; tb.setAttribute("data-created", task.createdAt || 0);
            tb.textContent = `⏳ Focus Timer: ${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, "0")} left`; infoWrapper.appendChild(tb);
        } else if (!task.done) {
            const rb = document.createElement("div"); rb.className = "focus-ready-pill"; rb.textContent = "🟢 Focus Timer Complete — Click task to mark Completed!"; infoWrapper.appendChild(rb);
        }

        if (task.done) {
            const row = document.createElement("div"); row.className = "task-status-row";
            const lbl = document.createElement("span"); lbl.className = "task-completed-label"; lbl.textContent = "Completed"; row.appendChild(lbl);
            if (!task.coinsClaimed) {
                const cb = document.createElement("button"); cb.type = "button"; cb.className = "inline-claim-btn"; cb.textContent = "Claim +2 Coins";
                cb.onclick = (e) => { e.stopPropagation(); tasks.at(i).coinsClaimed = true; tasks.at(i).claimed = true; saveAndRenderTasks(); if (typeof claimTaskCoinsDirectly === "function") claimTaskCoinsDirectly(2); animateSectionPenguin("taskPenguinSvg", "taskPenguinMsg", "Woohoo! +2 Coins claimed! 🎉"); };
                row.appendChild(cb);
            } else { const tag = document.createElement("span"); tag.className = "claimed-badge-tag"; tag.textContent = "✔ +2 Coins Claimed"; row.appendChild(tag); }
            infoWrapper.appendChild(row);
        }
        infoWrapper.onclick = () => handleTaskToggle(i);
        const delBtn = document.createElement("button"); delBtn.textContent = "Delete"; delBtn.className = "delete-btn";
        delBtn.onclick = () => { tasks.splice(i, 1); saveAndRenderTasks(); };
        li.append(infoWrapper, delBtn); taskList.appendChild(li);
    });
}
function handleTaskToggle(i) {
    const task = tasks.at(i); if (!task) return;
    if (!task.done) {
        const elSec = Math.floor((Date.now() - (task.createdAt || 0)) / 1000);
        if (elSec < MIN_FOCUS_SECONDS) {
            const rem = MIN_FOCUS_SECONDS - elSec; animateSectionPenguin("taskPenguinSvg", "taskPenguinMsg", `Hold on! Focus for ${rem}s more ⏳`);
            return showError(taskInput, taskError, `Minimum Focus Timer: Work on "${task.text}" for ${rem} more second(s) first!`);
        }
    }
    clearError(taskInput, taskError); task.done = !task.done; saveAndRenderTasks(); applyDynamicTheme(detectThemeFromText(task.text));
    if (task.done) {
        animateSectionPenguin("taskPenguinSvg", "taskPenguinMsg", "Task Completed! Click Claim +2 Coins 🪙");
        if (!task.claimed && typeof triggerClaimNotification === "function") { task.claimed = true; localStorage.setItem("myTasksV3", JSON.stringify(tasks)); triggerClaimNotification(2, "YOU COMPLETED A TASK +2 COINS"); }
    }
}
saveAndRenderTasks();

setInterval(() => {
    document.querySelectorAll(".focus-timer-pill").forEach(b => {
        const rem = Math.max(0, MIN_FOCUS_SECONDS - Math.floor((Date.now() - (Number(b.getAttribute("data-created")) || 0)) / 1000));
        if (rem > 0) b.textContent = `⏳ Focus Timer: ${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, "0")} left`;
        else { b.className = "focus-ready-pill"; b.textContent = "🟢 Focus Timer Complete — Click task to mark Completed!"; }
    });
}, 1000);

if ($("addTaskBtn")) $("addTaskBtn").onclick = () => {
    const text = taskInput.value.trim();
    if (!text) return showError(taskInput, taskError, "Enter a task first before clicking Add!");
    if (isSpamTask(text)) { animateSectionPenguin("taskPenguinSvg", "taskPenguinMsg", "No random spam! Enter a real task 🐧"); return showError(taskInput, taskError, "Enter a real, unique task (min 4 letters)!"); }
    clearError(taskInput, taskError);
    tasks.push({ text, priority: taskPriority.value, time: taskTime.value, done: false, claimed: false, coinsClaimed: false, createdAt: Date.now() });
    saveAndRenderTasks(); applyDynamicTheme(detectThemeFromText(text));
    lastGeneratedTaskTitle = text; lastGenerated10Clues = build10CluesForTask(text);
    openFullScreen10Clues(lastGeneratedTaskTitle, lastGenerated10Clues);
    animateSectionPenguin("taskPenguinSvg", "taskPenguinMsg", `Generated 10 clues for "${text}"! 💡`);
    taskInput.value = ""; taskTime.value = ""; if (quickTasksBox) quickTasksBox.style.display = "none";
};
if (taskInput) {
    taskInput.oninput = () => { clearError(taskInput, taskError); const v = taskInput.value.trim(); if (v.length >= 2) { animateSectionPenguin("taskPenguinSvg", "taskPenguinMsg", `Analyzing "${v}"... 👀`); applyDynamicTheme(detectThemeFromText(v)); } };
    taskInput.addEventListener("keydown", (e) => { if (e.key === "Enter" && $("addTaskBtn")) $("addTaskBtn").click(); });
}
if ($("readTasksBtn")) $("readTasksBtn").onclick = () => { const p = tasks.filter(t => !t.done); speakText(p.length ? `You have ${p.length} pending tasks. ` + p.map((t, idx) => `Task ${idx + 1}: ${t.text}`).join(". ") : "You have no pending tasks right now."); };

const medNameInput = $("medNameInput"), medDoseInput = $("medDoseInput"), medAlarmTime = $("medAlarmTime"), medTimerMins = $("medTimerMins"), medError = $("medError"), medList = $("medList"), activeAlarmBanner = $("activeAlarmBanner"), stopAlarmBtn = $("stopAlarmBtn");
let medicines = JSON.parse(localStorage.getItem("myMedicines")) || new Array(), alarmRingInterval = null, healthSectionOpenedAt = Date.now();
function playBeepSound() { try { const ctx = new (window.AudioContext || window.webkitAudioContext)(), osc = ctx.createOscillator(); osc.type = "sine"; osc.frequency.setValueAtTime(880, ctx.currentTime); osc.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.4); } catch (e) {} }
function triggerMedicineAlarm(medName, dose) {
    if (activeAlarmBanner) { activeAlarmBanner.style.display = "block"; activeAlarmBanner.textContent = `🚨 MEDICINE ALARM: Time to take ${medName} (${dose})!`; }
    if (stopAlarmBtn) stopAlarmBtn.style.display = "inline-block";
    applyDynamicTheme("health"); animateSectionPenguin("healthPenguinSvg", "healthPenguinMsg", `Alarm ringing for ${medName}! 🚨`); playBeepSound(); speakText(`Medicine Reminder! Take ${medName}, ${dose}.`);
    if (!alarmRingInterval) alarmRingInterval = setInterval(() => { playBeepSound(); speakText(`Reminder: Please take ${medName}.`); }, 6000);
}
if (stopAlarmBtn) stopAlarmBtn.onclick = () => { clearInterval(alarmRingInterval); alarmRingInterval = null; window.speechSynthesis.cancel(); if (activeAlarmBanner) activeAlarmBanner.style.display = "none"; stopAlarmBtn.style.display = "none"; };
function saveAndRenderMeds() {
    localStorage.setItem("myMedicines", JSON.stringify(medicines)); if (!medList) return; medList.innerHTML = "";
    medicines.forEach((med, i) => { const li = document.createElement("li"), span = document.createElement("span"), delBtn = document.createElement("button"); span.textContent = `💊 ${med.name} (${med.dose}) — ⏰ Alarm: ${med.displayTime}`; delBtn.textContent = "Delete"; delBtn.className = "delete-btn"; delBtn.onclick = () => { medicines.splice(i, 1); saveAndRenderMeds(); }; li.append(span, delBtn); medList.appendChild(li); });
}
saveAndRenderMeds();
if (medNameInput) { medNameInput.onfocus = () => animateSectionPenguin("healthPenguinSvg", "healthPenguinMsg", "Checking your medicine details... 💊"); medNameInput.oninput = () => clearError(medNameInput, medError); }
if ($("addMedBtn")) $("addMedBtn").onclick = () => {
    const name = medNameInput.value.trim(), dose = medDoseInput.value.trim() || "1 Tablet", timeVal = medAlarmTime.value, minsVal = Number(medTimerMins.value);
    if (!name || name.length < 3) return showError(medNameInput, medError, "Enter a real medicine or tablet name first!");
    if (!timeVal && (!medTimerMins.value.trim() || minsVal <= 0)) return showError(medAlarmTime, medError, "Pick an alarm clock time OR enter minutes!");
    clearError(medNameInput, medError); clearError(medAlarmTime, medError);
    let targetTimestamp = null, displayTime = timeVal;
    if (minsVal > 0) { targetTimestamp = Date.now() + minsVal * 60000; displayTime = `In ${minsVal} min(s) (${new Date(targetTimestamp).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })})`; }
    medicines.push({ name, dose, timeVal, targetTimestamp, displayTime, rang: false }); saveAndRenderMeds(); applyDynamicTheme("health");
    const medElapsed = Math.floor((Date.now() - healthSectionOpenedAt) / 1000);
    if (medElapsed >= MIN_FOCUS_SECONDS) { healthSectionOpenedAt = Date.now(); animateSectionPenguin("healthPenguinSvg", "healthPenguinMsg", `Alarm set for ${name}! +2 Coins ready 🪙`); if (typeof triggerClaimNotification === "function") triggerClaimNotification(2, "HEALTH ALARM SET +2 COINS"); }
    else animateSectionPenguin("healthPenguinSvg", "healthPenguinMsg", `Alarm saved! Wait ${MIN_FOCUS_SECONDS - medElapsed}s focus timer for coins ⏳`);
    medNameInput.value = ""; medDoseInput.value = ""; medAlarmTime.value = ""; medTimerMins.value = "";
};
setInterval(() => { const hhmm = new Date().toTimeString().slice(0, 5); let u = false; medicines.forEach(m => { if (!m.rang && ((m.targetTimestamp && Date.now() >= m.targetTimestamp) || (m.timeVal && m.timeVal === hhmm))) { m.rang = true; u = true; triggerMedicineAlarm(m.name, m.dose); } }); if (u) saveAndRenderMeds(); }, 2000);
if (document.querySelector(".health-card")) document.querySelector(".health-card").addEventListener("click", () => applyDynamicTheme("health"));
const waterGoalSelect = $("waterGoalSelect"), waterGoalBadge = $("waterGoalBadge"), waterBar = $("waterBar"), waterStatusText = $("waterStatusText");
let dailyWaterGoal = Number(localStorage.getItem("veloWaterGoal")) || 8;
if (waterGoalSelect) waterGoalSelect.value = dailyWaterGoal;
let lastWaterDrinkAt = Number(localStorage.getItem("veloLastWaterDrinkAt")) || 0;
function getTodayWaterKey() { return "veloWater_" + new Date().toISOString().split("T").at(0); }
let waterGlasses = Number(localStorage.getItem(getTodayWaterKey())) || 0;

function saveAndRenderWater() {
    localStorage.setItem(getTodayWaterKey(), waterGlasses); localStorage.setItem("veloWaterGoal", dailyWaterGoal);
    const ml = waterGlasses * 250, litersGoal = (dailyWaterGoal * 250) / 1000, left = Math.max(dailyWaterGoal - waterGlasses, 0), pct = Math.min(Math.round((waterGlasses / dailyWaterGoal) * 100), 100);
    if (waterGoalBadge) waterGoalBadge.innerHTML = left === 0 ? `🏆 Awesome! You finished all <strong>${dailyWaterGoal} glasses</strong> (${litersGoal}L) today!` : `🎯 Target: Take <strong>${dailyWaterGoal} glasses</strong> (250ml each) to finish <strong>${litersGoal}L</strong> — <strong>${left}</strong> left!`;
    if (waterBar && waterStatusText) {
        waterBar.style.width = pct + "%";
        if (waterGlasses >= dailyWaterGoal) {
            waterBar.style.backgroundColor = "#10b981"; waterStatusText.textContent = `🎉 Goal Reached! ${waterGlasses} / ${dailyWaterGoal} Glasses (${ml} ml) — 100%`;
            if (!localStorage.getItem(getTodayWaterKey() + "_rewarded") && typeof triggerClaimNotification === "function") { localStorage.setItem(getTodayWaterKey() + "_rewarded", "yes"); triggerClaimNotification(5, "DAILY WATER GOAL REACHED +5 COINS"); }
        } else { waterBar.style.backgroundColor = "#0ea5e9"; waterStatusText.textContent = `${waterGlasses} / ${dailyWaterGoal} Glasses (${ml} ml) — ${pct}%`; }
    }
}
saveAndRenderWater();

function logWaterWithFocusCheck(glassesToAdd) {
    const sinceLast = Math.floor((Date.now() - lastWaterDrinkAt) / 1000);
    if (lastWaterDrinkAt > 0 && sinceLast < MIN_FOCUS_SECONDS) return animateSectionPenguin("waterPenguinSvg", "waterPenguinMsg", `Sip slowly! Wait ${MIN_FOCUS_SECONDS - sinceLast}s before logging next drink ⏳`);
    lastWaterDrinkAt = Date.now(); localStorage.setItem("veloLastWaterDrinkAt", lastWaterDrinkAt);
    waterGlasses += glassesToAdd; saveAndRenderWater(); applyDynamicTheme("water");
    animateSectionPenguin("waterPenguinSvg", "waterPenguinMsg", `Great hydration! +${glassesToAdd * 250}ml logged 💧`);
}
if (waterGoalSelect) waterGoalSelect.onchange = () => { dailyWaterGoal = Number(waterGoalSelect.value); saveAndRenderWater(); applyDynamicTheme("water"); animateSectionPenguin("waterPenguinSvg", "waterPenguinMsg", "Daily water goal updated! 🎯"); };
if ($("addGlassBtn")) $("addGlassBtn").onclick = () => logWaterWithFocusCheck(1);
if ($("addBottleBtn")) $("addBottleBtn").onclick = () => logWaterWithFocusCheck(2);
if ($("resetWaterBtn")) $("resetWaterBtn").onclick = () => { waterGlasses = 0; lastWaterDrinkAt = 0; localStorage.removeItem("veloLastWaterDrinkAt"); saveAndRenderWater(); applyDynamicTheme("water"); };
if (document.querySelector(".water-card")) document.querySelector(".water-card").addEventListener("click", () => applyDynamicTheme("water"));
const WORLD_CURRENCIES = [
    ["LKR", "Sri Lanka - Sri Lankan Rupee"], ["USD", "United States - US Dollar"], ["EUR", "Eurozone - Euro"], ["GBP", "United Kingdom - British Pound"],
    ["INR", "India - Indian Rupee"], ["AUD", "Australia - Australian Dollar"], ["CAD", "Canada - Canadian Dollar"], ["JPY", "Japan - Japanese Yen"],
    ["AED", "UAE - Emirati Dirham"], ["SAR", "Saudi Arabia - Saudi Riyal"], ["QAR", "Qatar - Qatari Riyal"], ["KWD", "Kuwait - Kuwaiti Dinar"],
    ["OMR", "Oman - Omani Rial"], ["BHD", "Bahrain - Bahraini Dinar"], ["SGD", "Singapore - Singapore Dollar"], ["MYR", "Malaysia - Malaysian Ringgit"],
    ["CNY", "China - Chinese Yuan"], ["KRW", "South Korea - South Korean Won"], ["CHF", "Switzerland - Swiss Franc"], ["NZD", "New Zealand - New Zealand Dollar"],
    ["BDT", "Bangladesh - Bangladeshi Taka"], ["PKR", "Pakistan - Pakistani Rupee"], ["NPR", "Nepal - Nepalese Rupee"], ["MVR", "Maldives - Maldivian Rufiyaa"],
    ["THB", "Thailand - Thai Baht"], ["IDR", "Indonesia - Indonesian Rupiah"], ["PHP", "Philippines - Philippine Peso"], ["VND", "Vietnam - Vietnamese Đồng"],
    ["ZAR", "South Africa - South African Rand"], ["NGN", "Nigeria - Nigerian Naira"], ["KES", "Kenya - Kenyan Shilling"], ["EGP", "Egypt - Egyptian Pound"]
];
let activeCurrency = localStorage.getItem("veloActiveCurrency") || "LKR";
let exchangeRatesFromUSD = JSON.parse(localStorage.getItem("veloRatesCache")) || { USD: 1, LKR: 295, EUR: 0.92, GBP: 0.79, INR: 84, AUD: 1.54, CAD: 1.39, JPY: 154, AED: 3.67, SAR: 3.75, SGD: 1.34 };

const activeCurrencySelect = $("activeCurrencySelect"), convAmountInput = $("convAmountInput"), convFromSelect = $("convFromSelect"), convToSelect = $("convToSelect"), convResultBanner = $("convResultBanner");
function populateCurrencyDropdowns() {
    const html = WORLD_CURRENCIES.map(([code, label]) => `<option value="${code}">${code} — ${label}</option>`).join("");
    if (activeCurrencySelect) { activeCurrencySelect.innerHTML = html; activeCurrencySelect.value = activeCurrency; }
    if (convFromSelect && convToSelect) { convFromSelect.innerHTML = html; convToSelect.innerHTML = html; convFromSelect.value = activeCurrency; convToSelect.value = activeCurrency === "USD" ? "LKR" : "USD"; }
}
populateCurrencyDropdowns();
function updateCurrencyLabels() { document.querySelectorAll(".curr-code-label").forEach(el => { el.textContent = activeCurrency; }); }
updateCurrencyLabels();

function calculateConversion() {
    if (!convAmountInput || !convFromSelect || !convToSelect || !convResultBanner) return;
    const amt = parseFloat(convAmountInput.value) || 0, from = convFromSelect.value, to = convToSelect.value;
    const rFrom = exchangeRatesFromUSD[from], rTo = exchangeRatesFromUSD[to];
    if (!rFrom || !rTo) { convResultBanner.textContent = `Fetching live rate for ${from} → ${to}...`; return; }
    convResultBanner.textContent = `${amt.toLocaleString()} ${from} = ${((amt / rFrom) * rTo).toLocaleString(undefined, { maximumFractionDigits: 4 })} ${to}`;
}
async function fetchLiveExchangeRates() {
    try { const res = await fetch("https://er-api.com"), data = await res.json(); if (data && data.rates) { exchangeRatesFromUSD = data.rates; localStorage.setItem("veloRatesCache", JSON.stringify(exchangeRatesFromUSD)); calculateConversion(); } } catch (e) { calculateConversion(); }
}
fetchLiveExchangeRates();
if (convAmountInput) convAmountInput.oninput = () => { calculateConversion(); animateSectionPenguin("expensePenguinSvg", "expensePenguinMsg", "Converting currencies live! 💱"); };
if (convFromSelect) convFromSelect.onchange = () => { calculateConversion(); animateSectionPenguin("expensePenguinSvg", "expensePenguinMsg", "Updated source currency!"); };
if (convToSelect) convToSelect.onchange = () => { calculateConversion(); animateSectionPenguin("expensePenguinSvg", "expensePenguinMsg", "Updated target currency!"); };
if ($("swapCurrencyBtn")) $("swapCurrencyBtn").onclick = () => { const t = convFromSelect.value; convFromSelect.value = convToSelect.value; convToSelect.value = t; calculateConversion(); animateSectionPenguin("expensePenguinSvg", "expensePenguinMsg", "Swapped currencies! ⇄"); };
const expenseCategory = $("expenseCategory"), expenseName = $("expenseName"), expenseAmount = $("expenseAmount"), expenseError = $("expenseError"), expenseList = $("expenseList");
const totalAmountDisplay = $("totalAmount"), categorySummary = $("categorySummary"), budgetInput = $("budgetInput"), budgetError = $("budgetError"), budgetBar = $("budgetBar"), budgetStatusText = $("budgetStatusText");
let dailyLimit = Number(localStorage.getItem("dailyLkrLimit")) || 5000, expenses = JSON.parse(localStorage.getItem("myExpensesV2")) || new Array(), lastExpenseAddedAt = 0;

function saveAndRenderExpenses() {
    localStorage.setItem("myExpensesV2", JSON.stringify(expenses)); if (!expenseList) return; expenseList.innerHTML = "";
    let total = 0; const catTotals = { "🍔 Food": 0, "💊 Medicine": 0, "🚌 Travel": 0, "💡 Bills": 0, "🛍️ Other": 0 };
    expenses.forEach((exp, i) => {
        total += exp.cost; if (catTotals[exp.category] !== undefined) catTotals[exp.category] += exp.cost;
        const li = document.createElement("li"), span = document.createElement("span"), delBtn = document.createElement("button");
        span.textContent = `${exp.category} | ${exp.item} — ${exp.cost} ${activeCurrency}`; delBtn.textContent = "Delete"; delBtn.className = "delete-btn";
        delBtn.onclick = () => { expenses.splice(i, 1); saveAndRenderExpenses(); }; li.append(span, delBtn); expenseList.appendChild(li);
    });
    if (totalAmountDisplay) totalAmountDisplay.textContent = total;
    if (categorySummary) categorySummary.innerHTML = Object.keys(catTotals).map(cat => `<div class="cat-pill">${cat}: ${catTotals[cat]} ${activeCurrency}</div>`).join("");
    const pct = Math.min((total / dailyLimit) * 100, 100);
    if (budgetBar) budgetBar.style.width = pct + "%";
    if (budgetStatusText && budgetBar) {
        if (total > dailyLimit) { budgetBar.style.backgroundColor = "#ef4444"; budgetStatusText.textContent = `⚠️ Over Limit! (${total} / ${dailyLimit} ${activeCurrency})`; }
        else if (pct >= 75) { budgetBar.style.backgroundColor = "#f59e0b"; budgetStatusText.textContent = `Careful: ${total} / ${dailyLimit} ${activeCurrency} used`; }
        else { budgetBar.style.backgroundColor = "#22c55e"; budgetStatusText.textContent = `Budget Safe: ${total} / ${dailyLimit} ${activeCurrency} used`; }
    }
}
saveAndRenderExpenses();

if (activeCurrencySelect) activeCurrencySelect.onchange = () => { activeCurrency = activeCurrencySelect.value; localStorage.setItem("veloActiveCurrency", activeCurrency); updateCurrencyLabels(); saveAndRenderExpenses(); if (convFromSelect) { convFromSelect.value = activeCurrency; calculateConversion(); } applyDynamicTheme("shopping"); animateSectionPenguin("expensePenguinSvg", "expensePenguinMsg", `Budget currency set to ${activeCurrency}! 💰`); };
if (budgetInput) budgetInput.oninput = () => clearError(budgetInput, budgetError);
if ($("setBudgetBtn")) $("setBudgetBtn").onclick = () => { const lim = Number(budgetInput.value); if (!budgetInput.value.trim() || lim <= 0) return showError(budgetInput, budgetError, `Enter a valid ${activeCurrency} limit first!`); clearError(budgetInput, budgetError); dailyLimit = lim; localStorage.setItem("dailyLkrLimit", dailyLimit); budgetInput.value = ""; saveAndRenderExpenses(); applyDynamicTheme("shopping"); animateSectionPenguin("expensePenguinSvg", "expensePenguinMsg", `New limit: ${dailyLimit} ${activeCurrency}!`); };
if (expenseName) { expenseName.onfocus = () => { applyDynamicTheme("shopping"); animateSectionPenguin("expensePenguinSvg", "expensePenguinMsg", "Logging an expense... 👀"); }; expenseName.oninput = () => clearError(expenseName, expenseError); }
if (expenseAmount) expenseAmount.oninput = () => clearError(expenseAmount, expenseError);
if ($("addExpenseBtn")) $("addExpenseBtn").onclick = () => {
    const item = expenseName.value.trim(), cost = Number(expenseAmount.value);
    if (!item) return showError(expenseName, expenseError, "Enter the item name first!");
    if (!expenseAmount.value.trim() || cost <= 0) return showError(expenseAmount, expenseError, `Enter a valid ${activeCurrency} amount first!`);
    const expElapsed = Math.floor((Date.now() - lastExpenseAddedAt) / 1000);
    if (lastExpenseAddedAt > 0 && expElapsed < MIN_FOCUS_SECONDS) { const w = MIN_FOCUS_SECONDS - expElapsed; animateSectionPenguin("expensePenguinSvg", "expensePenguinMsg", `Focus Timer: Wait ${w}s before next entry ⏳`); return showError(expenseName, expenseError, `Minimum Focus Timer: Wait ${w} more second(s) before adding another expense!`); }
    clearError(expenseName, expenseError); clearError(expenseAmount, expenseError); lastExpenseAddedAt = Date.now(); expenses.push({ category: expenseCategory.value, item, cost }); saveAndRenderExpenses(); applyDynamicTheme(detectThemeFromText(item) || "shopping"); animateSectionPenguin("expensePenguinSvg", "expensePenguinMsg", `Saved "${item}" (${cost} ${activeCurrency})! ✅`); expenseName.value = ""; expenseAmount.value = "";
};
const aiQueryInput = $("aiQueryInput"), aiError = $("aiError"), aiReplyBox = $("aiReplyBox"), voiceAiBtn = $("voiceAiBtn");
if (voiceAiBtn) voiceAiBtn.onclick = () => startVoiceToInput(voiceAiBtn, aiQueryInput, aiError);
if (aiQueryInput) { aiQueryInput.onfocus = () => animateSectionPenguin("aiPenguinSvg", "aiPenguinMsg", "Listening closely to your question... 👀"); aiQueryInput.oninput = () => clearError(aiQueryInput, aiError); }
if ($("askAiSearchBtn")) $("askAiSearchBtn").onclick = () => {
    const rawQ = aiQueryInput.value.trim(), q = rawQ.toLowerCase();
    if (!q) return showError(aiQueryInput, aiError, "Type or speak a question for the AI first!");
    clearError(aiQueryInput, aiError); animateSectionPenguin("aiPenguinSvg", "aiPenguinMsg", "Here is your smart answer! ✨");
    const acc = JSON.parse(localStorage.getItem("plannerAccount")), user = acc ? acc.name : "Friend", pending = tasks.filter(t => !t.done), total = Number(totalAmountDisplay ? totalAmountDisplay.textContent : 0), litersGoal = (dailyWaterGoal * 250) / 1000;
    if (q.includes("water") || q.includes("drink")) { applyDynamicTheme("water"); aiReplyBox.textContent = `💧 Hydration: ${waterGlasses}/${dailyWaterGoal} glasses (${waterGlasses * 250}ml / ${litersGoal}L goal) today!`; }
    else if (q.includes("medicine") || q.includes("tablet") || q.includes("health")) { applyDynamicTheme("health"); aiReplyBox.textContent = medicines.length ? `💊 Medicines: ${medicines.map(m => `${m.name} (${m.displayTime})`).join(", ")}` : "💊 No medicine alarms set right now."; }
    else if (q.includes("task")) { aiReplyBox.textContent = pending.length ? `📋 Pending (${pending.length}): ${pending.map(t => t.text).join(", ")}` : "📋 All tasks are completed!"; }
    else { aiReplyBox.textContent = `Hi ${user}! "${rawQ}" — Pending tasks: ${pending.length}, Spent: ${total} ${activeCurrency}, Medicines: ${medicines.length}, Water: ${waterGlasses}/${dailyWaterGoal} glasses.`; }
    aiQueryInput.value = "";
};
if ($("askAiBtn")) $("askAiBtn").onclick = () => { const total = Number(totalAmountDisplay ? totalAmountDisplay.textContent : 0), left = Math.max(dailyWaterGoal - waterGlasses, 0); animateSectionPenguin("aiPenguinSvg", "aiPenguinMsg", "Generated your personalized daily advice! 💡"); if (aiReplyBox) aiReplyBox.textContent = `✨ Smart Advice: Finish ${tasks.filter(t => !t.done).length} pending task(s), keep spending under ${dailyLimit} ${activeCurrency} (spent ${total}), and drink ${left} more glass(es) of water today!`; };
if ($("fullReportBtn")) $("fullReportBtn").onclick = () => { const acc = JSON.parse(localStorage.getItem("plannerAccount")), user = acc ? acc.name : "User", total = Number(totalAmountDisplay ? totalAmountDisplay.textContent : 0); animateSectionPenguin("aiPenguinSvg", "aiPenguinMsg", "Full daily report is ready! 📊"); if (aiReplyBox) aiReplyBox.textContent = `📊 DAILY REPORT (${new Date().toLocaleDateString()}) — ${user}\n📋 Tasks Done: ${tasks.filter(t => t.done).length}/${tasks.length}\n💰 Spent: ${total} / ${dailyLimit} ${activeCurrency}\n💊 Medicines: ${medicines.length}\n💧 Water: ${waterGlasses}/${dailyWaterGoal} glasses (${waterGlasses * 250}ml)`; };
if ($("readAiBtn")) $("readAiBtn").onclick = () => { if (aiReplyBox) speakText(aiReplyBox.textContent); };

function playMinecraftXpSound() {
    try { const ctx = new (window.AudioContext || window.webkitAudioContext)(), now = ctx.currentTime; [880, 1174.66, 1396.91, 1760].forEach((freq, idx) => { const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = "sine"; osc.frequency.setValueAtTime(freq, now + idx * 0.055); gain.gain.setValueAtTime(0.16, now + idx * 0.055); gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.16); osc.connect(gain); gain.connect(ctx.destination); osc.start(now + idx * 0.055); osc.stop(now + idx * 0.055 + 0.17); }); } catch (e) {}
}

const DAILY_COIN_LIMIT = 100, userCoinsDisplay = $("userCoinsDisplay"), dailyCoinsEarnedDisplay = $("dailyCoinsEarnedDisplay"), gamesLeftCol = $("gamesLeftCol"), gamesRightCol = $("gamesRightCol");
const arcadeStage = $("arcadeStage"), activeGameTitle = $("activeGameTitle"), activeGameDesc = $("activeGameDesc"), activeGameBody = $("activeGameBody"), unlockToast = $("unlockToast"), claimRewardToast = $("claimRewardToast"), claimToastText = $("claimToastText"), claimRewardBtn = $("claimRewardBtn");
let userCoins = Number(localStorage.getItem("veloUserCoins")) || 0, unlockedGameIds = JSON.parse(localStorage.getItem("veloUnlockedGames")) || new Array(), pendingClaimAmount = 0, activeGameInterval = null;
function getTodayCoinKey() { return "veloDailyCoins_" + new Date().toISOString().split("T").at(0); }
let dailyCoinsEarned = Number(localStorage.getItem(getTodayCoinKey())) || 0;
if (openGameCenterBtn) openGameCenterBtn.onclick = () => { if (mainApp) mainApp.style.display = "none"; if (gameCenterPage) gameCenterPage.style.display = "block"; renderArcadeColumns(); window.scrollTo({ top: 0, behavior: "smooth" }); };
if ($("backToPlannerBtn")) $("backToPlannerBtn").onclick = () => { clearInterval(activeGameInterval); if (arcadeStage) arcadeStage.style.display = "none"; if (gameCenterPage) gameCenterPage.style.display = "none"; if (mainApp) mainApp.style.display = "block"; window.scrollTo({ top: 0, behavior: "smooth" }); };
const ARCADE_GAMES = [
    { id: 1, name: "💧 Water Drop Catch", diff: "Easy", cost: 10, type: "catch", desc: "Catch falling water drops & stars!" },
    { id: 2, name: "🧠 Health Trivia", diff: "Easy", cost: 20, type: "quiz", desc: "Answer quick wellness questions!" },
    { id: 3, name: "⚡ Speed Clicker", diff: "Easy", cost: 30, type: "tap", desc: "Tap the star as fast as possible in 10s!" },
    { id: 4, name: "🎲 Lucky Wellness Roll", diff: "Easy", cost: 40, type: "dice", desc: "Roll higher than the AI bot!" },
    { id: 5, name: "🎨 Color Match", diff: "Easy", cost: 50, type: "color", desc: "Pick the matching color button!" },
    { id: 6, name: "🔢 Number Guess", diff: "Easy", cost: 60, type: "guess", desc: "Guess the secret number (1-15)!" },
    { id: 7, name: "➕ Quick Math Sprint", diff: "Medium", cost: 70, type: "math", desc: "Solve fast addition!" },
    { id: 8, name: "🔤 Word Unscramble", diff: "Medium", cost: 80, type: "word", desc: "Unscramble the healthy habit word!" },
    { id: 9, name: "⏱️ 5-Second Reflex", diff: "Medium", cost: 90, type: "reflex", desc: "Stop the timer right at 5.0 seconds!" },
    { id: 10, name: "🃏 Emoji Memory Flip", diff: "Medium", cost: 100, type: "quiz", desc: "Test your wellness memory!" },
    { id: 11, name: "✊ Rock Paper Scissors", diff: "Medium", cost: 110, type: "rps", desc: "Beat VeloCare AI in RPS!" },
    { id: 12, name: "👀 Odd Emoji Out", diff: "Medium", cost: 120, type: "color", desc: "Spot the right choice fast!" },
    { id: 13, name: "💣 Bomb Dodger", diff: "Hard", cost: 130, type: "catch", desc: "Fast falling items—avoid bombs!" },
    { id: 14, name: "⌨️ Word Scramble Pro", diff: "Hard", cost: 140, type: "word", desc: "Unscramble tricky focus words!" },
    { id: 15, name: "🌈 Color Trap", diff: "Hard", cost: 150, type: "color", desc: "Click the target color quickly!" },
    { id: 16, name: "🧮 Hard Math Blitz", diff: "Hard", cost: 160, type: "math", desc: "High-speed mental math challenge!" },
    { id: 17, name: "🎯 Moving Target", diff: "Hard", cost: 170, type: "tap", desc: "Hit the target in 10 seconds!" },
    { id: 18, name: "🧩 Master Riddle", diff: "Hard", cost: 180, type: "quiz", desc: "Solve tricky health riddles!" },
    { id: 19, name: "🔥 Extreme Meteor Rain", diff: "Extreme", cost: 190, type: "catch", desc: "Ultra-fast meteor & vitamin storm!" },
    { id: 20, name: "👑 VeloCare Grand Boss", diff: "Extreme", cost: 200, type: "math", desc: "Ultimate brain & reflex finale!" }
];

function showUnlockToast(htmlText) { if (!unlockToast) return; unlockToast.innerHTML = htmlText; unlockToast.style.display = "block"; clearTimeout(unlockToast._t); unlockToast._t = setTimeout(() => { unlockToast.style.display = "none"; }, 3600); }
function triggerClaimNotification(coinsToOffer, messageText) { if (dailyCoinsEarned >= DAILY_COIN_LIMIT) return showUnlockToast("🪙 Daily Coin Cap (100/100) reached!"); pendingClaimAmount += coinsToOffer; if (claimToastText) claimToastText.textContent = `${messageText} (Ready: +${pendingClaimAmount})`; if (claimRewardToast) claimRewardToast.style.display = "flex"; }
function claimTaskCoinsDirectly(coinsAmount) {
    if (dailyCoinsEarned >= DAILY_COIN_LIMIT) return showUnlockToast("🪙 Daily Coin Cap (100/100) reached!");
    playMinecraftXpSound();
    const allowed = Math.min(coinsAmount, DAILY_COIN_LIMIT - dailyCoinsEarned);
    userCoins += allowed; dailyCoinsEarned += allowed; pendingClaimAmount = Math.max(0, pendingClaimAmount - allowed);
    if (pendingClaimAmount === 0 && claimRewardToast) claimRewardToast.style.display = "none";
    localStorage.setItem("veloUserCoins", userCoins); localStorage.setItem(getTodayCoinKey(), dailyCoinsEarned);
    let newlyUnlocked = new Array();
    ARCADE_GAMES.forEach(g => { if (userCoins >= g.cost && !unlockedGameIds.includes(g.id)) { unlockedGameIds.push(g.id); newlyUnlocked.push(g.name); } });
    localStorage.setItem("veloUnlockedGames", JSON.stringify(unlockedGameIds));
    showUnlockToast(newlyUnlocked.length > 0 ? `🎉 Claimed +${allowed} Coins!<br>🔓 UNLOCKED: ${newlyUnlocked.join(", ")}!` : `✨ Claimed +${allowed} Coins! (Balance: 🪙 ${userCoins})`);
    renderArcadeColumns();
}
if (claimRewardBtn) claimRewardBtn.onclick = () => { if (pendingClaimAmount <= 0) return; const a = pendingClaimAmount; pendingClaimAmount = 0; if (claimRewardToast) claimRewardToast.style.display = "none"; claimTaskCoinsDirectly(a); };
function buildGameCardHtml(g) {
    const isUnlocked = unlockedGameIds.includes(g.id) || userCoins >= g.cost;
    if (isUnlocked && !unlockedGameIds.includes(g.id)) { unlockedGameIds.push(g.id); localStorage.setItem("veloUnlockedGames", JSON.stringify(unlockedGameIds)); }
    const btnHtml = isUnlocked ? `<button class="health-btn" style="padding:6px 12px; font-size:13px;" onclick="launchArcadeGame(${g.id})">▶ Play Now</button>` : `<button disabled style="background:#94a3b8; padding:6px 12px; font-size:12px; cursor:not-allowed;">🔒 Need ${g.cost - userCoins} more</button>`;
    return `<div class="game-tile ${isUnlocked ? "unlocked" : "locked"}"><span class="diff-badge diff-${g.diff}">${g.diff}</span><div style="font-weight:bold; font-size:14px; margin:4px 0;">#${g.id} ${g.name}</div><div style="font-size:12px; color:#64748b; margin-bottom:8px;">Unlock: 🪙 ${g.cost} Coins</div>${btnHtml}</div>`;
}
function renderArcadeColumns() {
    if (userCoinsDisplay) userCoinsDisplay.textContent = userCoins;
    if (dailyCoinsEarnedDisplay) dailyCoinsEarnedDisplay.textContent = dailyCoinsEarned;
    if (gamesLeftCol) gamesLeftCol.innerHTML = ARCADE_GAMES.slice(0, 10).map(buildGameCardHtml).join("");
    if (gamesRightCol) gamesRightCol.innerHTML = ARCADE_GAMES.slice(10, 20).map(buildGameCardHtml).join("");
}
renderArcadeColumns();
if ($("closeGameBtn")) $("closeGameBtn").onclick = () => { clearInterval(activeGameInterval); if (arcadeStage) arcadeStage.style.display = "none"; };

window.launchArcadeGame = function(id) {
    const g = ARCADE_GAMES.find(item => item.id === id);
    if (!g || !arcadeStage || !activeGameBody) return;
    clearInterval(activeGameInterval); arcadeStage.style.display = "block";
    if (activeGameTitle) activeGameTitle.textContent = `#${g.id} ${g.name} (${g.diff})`;
    if (activeGameDesc) activeGameDesc.textContent = g.desc;
    arcadeStage.scrollIntoView({ behavior: "smooth" });
    const target = ["RED", "BLUE", "GREEN"].at(Math.floor(Math.random() * 3));
    activeGameBody.innerHTML = `<h4>Click the <strong>${target}</strong> button!</h4><button style="background:#ef4444; margin:5px;" onclick="this.parentElement.innerHTML='${target === "RED" ? "🎉 Correct!" : "❌ Wrong!"}'">RED</button><button style="background:#3b82f6; margin:5px;" onclick="this.parentElement.innerHTML='${target === "BLUE" ? "🎉 Correct!" : "❌ Wrong!"}'">BLUE</button><button style="background:#22c55e; margin:5px;" onclick="this.parentElement.innerHTML='${target === "GREEN" ? "🎉 Correct!" : "❌ Wrong!"}'">GREEN</button>`;
};
