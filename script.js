const defaultPlayers = [
  { name: "Avery Brooks", position: "Forward", games: 10, points: 14, assists: 6, practices: 10, attended: 10, trend: "up" },
  { name: "Mia Carter", position: "Midfield", games: 10, points: 9, assists: 12, practices: 24, attended: 23, trend: "up" },
  { name: "Jordan Lee", position: "Defense", games: 9, points: 4, assists: 8, practices: 22, attended: 20, trend: "steady" },
  { name: "Sam Rivera", position: "Keeper", games: 10, points: 0, assists: 3, practices: 46, attended: 45, trend: "up" },
  { name: "Taylor Morgan", position: "Wing", games: 8, points: 11, assists: 5, practices: 23, attended: 20, trend: "steady" },
  { name: "Quinn Patel", position: "Defense", games: 9, points: 3, assists: 7, practices: 24, attended: 22, trend: "up" }
];

const defaultPractices = [
  {
    type: "practice",
    isoDate: "2026-06-25",
    day: "Thu",
    date: "Jun 25",
    time: "5:30 PM",
    location: "North Field",
    focus: "Passing lanes and quick transitions",
    tags: ["Cleats", "Water", "White tops"]
  },
  {
    type: "game",
    isoDate: "2026-06-27",
    day: "Sat",
    date: "Jun 27",
    time: "9:00 AM",
    location: "Community Park",
    focus: "Set pieces, finishing, and scrimmage reps",
    tags: ["Full kit", "Snack duty"]
  },
  {
    type: "practice",
    isoDate: "2026-06-30",
    day: "Tue",
    date: "Jun 30",
    time: "6:00 PM",
    location: "High School Turf",
    focus: "Defensive shape and keeper distribution",
    tags: ["Turf shoes", "Film after"]
  }
];

const defaultAnnouncements = [
  {
    title: "Away game uniforms",
    body: "Wear navy jerseys and bring white backups. Players should arrive 40 minutes before kickoff.",
    author: "Coach Dana",
    time: "Today"
  },
  {
    title: "Saturday practice moved",
    body: "Practice is at Community Park this Saturday because North Field is booked for a tournament.",
    author: "Team Manager",
    time: "Yesterday"
  },
  {
    title: "Hydration reminder",
    body: "Temperatures are climbing this week. Please bring a full bottle plus a backup.",
    author: "Coach Dana",
    time: "Mon"
  }
];

const sportImages = {
  soccer: {
    label: "soccer"
  },
  basketball: {
    label: "basketball"
  },
  baseball: {
    label: "baseball"
  },
  football: {
    label: "football"
  },
  volleyball: {
    label: "volleyball"
  },
  hockey: {
    label: "hockey"
  }
};

const teamSelect = document.querySelector("#teamSelect");
const sportSelect = document.querySelector("#sportSelect");
const teamForm = document.querySelector("#teamForm");
const newTeamName = document.querySelector("#newTeamName");
const newTeamSport = document.querySelector("#newTeamSport");
const deleteTeamButton = document.querySelector("#deleteTeamButton");
const statsRows = document.querySelector("#statsRows");
const playerSearch = document.querySelector("#playerSearch");
const playerForm = document.querySelector("#playerForm");
const newPlayerName = document.querySelector("#newPlayerName");
const newPlayerPosition = document.querySelector("#newPlayerPosition");
const newPlayerNumber = document.querySelector("#newPlayerNumber");
const statForm = document.querySelector("#statForm");
const statPlayer = document.querySelector("#statPlayer");
const statPoints = document.querySelector("#statPoints");
const statAssists = document.querySelector("#statAssists");
const statPresent = document.querySelector("#statPresent");
const scheduleList = document.querySelector("#scheduleList");
const practiceForm = document.querySelector("#practiceForm");
const eventType = document.querySelector("#eventType");
const practiceDate = document.querySelector("#practiceDate");
const practiceTime = document.querySelector("#practiceTime");
const practiceLocation = document.querySelector("#practiceLocation");
const practiceFocus = document.querySelector("#practiceFocus");
const announcementFeed = document.querySelector("#announcementFeed");
const announceForm = document.querySelector("#announceForm");
const announceTitle = document.querySelector("#announceTitle");
const announceBody = document.querySelector("#announceBody");
const calendarGrid = document.querySelector("#calendarGrid");
const calendarTitle = document.querySelector("#calendarTitle");
const calendarPrevious = document.querySelector("#calendarPrevious");
const calendarNext = document.querySelector("#calendarNext");
const activeTeamName = document.querySelector("#activeTeamName");
const activeSportName = document.querySelector("#activeSportName");
const activeRosterCount = document.querySelector("#activeRosterCount");
const activeNextEvent = document.querySelector("#activeNextEvent");
const topScorer = document.querySelector("#topScorer");
const topAssists = document.querySelector("#topAssists");
const topAttendance = document.querySelector("#topAttendance");
const gamesLogged = document.querySelector("#gamesLogged");
const authForm = document.querySelector("#authForm");
const authUsername = document.querySelector("#authUsername");
const authPassword = document.querySelector("#authPassword");
const authMessage = document.querySelector("#authMessage");
const signUpButton = document.querySelector("#signUpButton");
const signOutButton = document.querySelector("#signOutButton");
const accountName = document.querySelector("#accountName");

let currentAccount = localStorage.getItem("teamtrack.currentAccount") || "";
let teams = [];
let activeTeamId = "";
let practices = [];
let announcements = [];
let calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

function normalizeUsername(value) {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}

function accountKey(key) {
  return currentAccount ? `teamtrack.account.${currentAccount}.${key}` : key;
}

function loadAccounts() {
  const saved = localStorage.getItem("teamtrack.accounts");
  return saved ? JSON.parse(saved) : {};
}

function saveAccounts(accounts) {
  localStorage.setItem("teamtrack.accounts", JSON.stringify(accounts));
}

function loadData(key, fallback) {
  const saved = localStorage.getItem(accountKey(key));
  return saved ? JSON.parse(saved) : fallback;
}

function loadTeams() {
  const savedTeams = localStorage.getItem(accountKey("teamtrack.teams"));
  if (savedTeams) {
    const parsedTeams = JSON.parse(savedTeams).map(normalizeTeam);
    if (parsedTeams.length) return parsedTeams;
  }

  const migratedPlayers = loadData("teamtrack.players", defaultPlayers).map(normalizePlayer);
  const migratedSport = loadData("teamtrack.sport", "soccer");
  return [
    makeTeam("team-1", "Lightning Varsity", migratedSport, migratedPlayers),
    makeTeam("team-2", "Lightning JV", migratedSport, [
      { name: "New Player", position: "Player", games: 0, points: 0, assists: 0, practices: 0, attended: 0, trend: "steady" }
    ])
  ];
}

function makeTeam(id, name, sport, players) {
  return {
    id,
    name: name || "New Team",
    sport: sportImages[sport] ? sport : "soccer",
    players: players.map(normalizePlayer)
  };
}

function normalizeTeam(team) {
  return makeTeam(
    team.id || `team-${Date.now()}`,
    team.name,
    team.sport,
    Array.isArray(team.players) ? team.players : []
  );
}

function normalizePlayer(player) {
  return {
    name: player.name || "New Player",
    number: numberValue(player.number),
    position: player.position || "Player",
    games: numberValue(player.games),
    points: numberValue(player.points),
    assists: numberValue(player.assists),
    practices: numberValue(player.practices),
    attended: numberValue(player.attended),
    trend: player.trend || "steady"
  };
}

function activeTeam() {
  return teams.find((team) => team.id === activeTeamId) || teams[0];
}

function activePlayers() {
  return activeTeam().players;
}

function saveData() {
  if (!currentAccount) return;
  localStorage.setItem(accountKey("teamtrack.teams"), JSON.stringify(teams));
  localStorage.setItem(accountKey("teamtrack.activeTeamId"), activeTeam().id);
  localStorage.setItem(accountKey("teamtrack.practices"), JSON.stringify(practices));
  localStorage.setItem(accountKey("teamtrack.announcements"), JSON.stringify(announcements));
}

function loadAccountData() {
  teams = loadTeams();
  activeTeamId = localStorage.getItem(accountKey("teamtrack.activeTeamId")) || teams[0].id;
  if (!teams.some((team) => team.id === activeTeamId)) {
    activeTeamId = teams[0].id;
  }
  practices = loadData("teamtrack.practices", defaultPractices)
    .map((event) => normalizeEvent(event, activeTeamId));
  announcements = loadData("teamtrack.announcements", defaultAnnouncements);
  calendarMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
}

function showAuth(message = "") {
  document.body.classList.add("signed-out");
  document.body.classList.remove("signed-in");
  authMessage.textContent = message;
}

function showApp() {
  document.body.classList.add("signed-in");
  document.body.classList.remove("signed-out");
  accountName.textContent = currentAccount;
  loadAccountData();
  playerSearch.value = "";
  renderAll();
}

function createAccount() {
  const username = normalizeUsername(authUsername.value);
  const password = authPassword.value;
  if (!username || !password) {
    authMessage.textContent = "Enter a username and password first.";
    return;
  }
  const accounts = loadAccounts();
  if (accounts[username]) {
    authMessage.textContent = "That username already exists. Sign in instead.";
    return;
  }
  accounts[username] = { password };
  saveAccounts(accounts);
  currentAccount = username;
  localStorage.setItem("teamtrack.currentAccount", currentAccount);
  authForm.reset();
  showApp();
}

function signIn() {
  const username = normalizeUsername(authUsername.value);
  const password = authPassword.value;
  const accounts = loadAccounts();
  if (!accounts[username] || accounts[username].password !== password) {
    authMessage.textContent = "That username or password does not match.";
    return;
  }
  currentAccount = username;
  localStorage.setItem("teamtrack.currentAccount", currentAccount);
  authForm.reset();
  showApp();
}

function signOut() {
  currentAccount = "";
  localStorage.removeItem("teamtrack.currentAccount");
  teams = [];
  activeTeamId = "";
  practices = [];
  announcements = [];
  showAuth("Signed out. Sign in to open your saved team room.");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function numberValue(value) {
  return Math.max(0, Number(value) || 0);
}

function dateFromIso(isoDate) {
  return new Date(`${isoDate}T12:00:00`);
}

function isoFromLegacyDate(value) {
  const parsed = new Date(`${value}, ${new Date().getFullYear()} 12:00:00`);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString().slice(0, 10);
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
}

function normalizeEvent(event, fallbackTeamId) {
  const isoDate = event.isoDate || isoFromLegacyDate(event.date);
  const date = dateFromIso(isoDate);
  return {
    ...event,
    type: event.type === "game" ? "game" : "practice",
    teamId: event.teamId || fallbackTeamId,
    isoDate,
    day: date.toLocaleDateString("en-US", { weekday: "short" }),
    date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    tags: Array.isArray(event.tags) ? event.tags : []
  };
}

function startOfToday() {
  const today = new Date();
  return new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

function localIsoDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function teamEvents() {
  return practices.filter((event) => event.teamId === activeTeam().id);
}

function upcomingEvents() {
  return teamEvents()
    .filter((event) => dateFromIso(event.isoDate) >= startOfToday())
    .sort((a, b) => a.isoDate.localeCompare(b.isoDate));
}

function sportName(value) {
  const label = sportImages[value]?.label || value || "sport";
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function attendancePercent(player) {
  if (!player.practices) return "0%";
  return `${Math.round((player.attended / player.practices) * 100)}%`;
}

function rosterList() {
  return activePlayers().map((player, index) => ({ player, index }));
}

function renderSummary() {
  const players = activePlayers();
  const totalPoints = players.reduce((sum, player) => sum + player.points, 0);
  const totalPractices = players.reduce((sum, player) => sum + player.practices, 0);
  const totalAttended = players.reduce((sum, player) => sum + player.attended, 0);
  document.querySelector("#teamWins").textContent = teams.length;
  document.querySelector("#teamGoals").textContent = totalPoints;
  document.querySelector("#teamAttendance").textContent = totalPractices
    ? `${Math.round((totalAttended / totalPractices) * 100)}%`
    : "0%";
  const nextEvent = upcomingEvents()[0];
  document.querySelector("#teamNext").textContent = nextEvent?.day || "TBD";
}

function renderDashboard() {
  const team = activeTeam();
  const players = activePlayers();
  const nextEvent = upcomingEvents()[0];
  activeTeamName.textContent = team.name;
  activeSportName.textContent = sportName(team.sport);
  activeRosterCount.textContent = `${players.length} ${players.length === 1 ? "player" : "players"}`;
  activeNextEvent.textContent = nextEvent
    ? `${nextEvent.day} ${nextEvent.type === "game" ? "game" : "practice"}`
    : "No event set";
}

function renderInsights() {
  const players = activePlayers();
  const playerOrTbd = (player, value) => player ? `${player.name} (${value})` : "TBD";
  const scorer = [...players].sort((a, b) => b.points - a.points)[0];
  const passer = [...players].sort((a, b) => b.assists - a.assists)[0];
  const attendanceLeader = [...players]
    .filter((player) => player.practices > 0)
    .sort((a, b) => (b.attended / b.practices) - (a.attended / a.practices))[0];

  topScorer.textContent = playerOrTbd(scorer, `${scorer?.points || 0} pts`);
  topAssists.textContent = playerOrTbd(passer, `${passer?.assists || 0} ast`);
  topAttendance.textContent = attendanceLeader
    ? `${attendanceLeader.name} (${attendancePercent(attendanceLeader)})`
    : "TBD";
  gamesLogged.textContent = players.reduce((sum, player) => sum + player.games, 0);
}

function renderTeams() {
  teamSelect.innerHTML = teams
    .map((team) => `<option value="${team.id}">${escapeHtml(team.name)} (${escapeHtml(sportImages[team.sport]?.label || team.sport)})</option>`)
    .join("");
  teamSelect.value = activeTeam().id;
  deleteTeamButton.disabled = teams.length <= 1;
  deleteTeamButton.textContent = teams.length <= 1 ? "Keep Last Team" : "Delete Current Team";
}

function renderSport() {
  sportSelect.value = activeTeam().sport;
}

function renderPlayers(list = rosterList()) {
  statsRows.innerHTML = list.map(({ player, index }) => `
    <tr>
      <td>
        <input class="roster-input roster-input--name" data-index="${index}" data-field="name" value="${escapeHtml(player.name)}" aria-label="Player name">
      </td>
      <td>
        <input class="roster-input roster-input--short" data-index="${index}" data-field="number" type="number" min="0" max="99" value="${player.number}" aria-label="Jersey number">
      </td>
      <td>
        <input class="roster-input" data-index="${index}" data-field="position" value="${escapeHtml(player.position)}" aria-label="Position">
      </td>
      <td>
        <input class="roster-input roster-input--short" data-index="${index}" data-field="games" type="number" min="0" value="${player.games}" aria-label="Games">
      </td>
      <td>
        <input class="roster-input roster-input--short" data-index="${index}" data-field="points" type="number" min="0" value="${player.points}" aria-label="Points">
      </td>
      <td>
        <input class="roster-input roster-input--short" data-index="${index}" data-field="assists" type="number" min="0" value="${player.assists}" aria-label="Assists">
      </td>
      <td>
        <input class="roster-input roster-input--short" data-index="${index}" data-field="attended" type="number" min="0" value="${player.attended}" aria-label="Practices attended">
        /
        <input class="roster-input roster-input--short" data-index="${index}" data-field="practices" type="number" min="0" value="${player.practices}" aria-label="Total practices">
        <span class="trend" aria-label="${attendancePercent(player)} attendance">${attendancePercent(player)}</span>
      </td>
      <td>
        <button class="table-action" type="button" data-remove="${index}">Remove</button>
      </td>
    </tr>
  `).join("");
}

function renderPlayerOptions() {
  statPlayer.innerHTML = activePlayers()
    .map((player, index) => `<option value="${index}">${escapeHtml(player.name)}</option>`)
    .join("");
}

function renderSchedule() {
  const upcoming = practices
    .map((event, index) => ({ event, index }))
    .filter(({ event }) => event.teamId === activeTeam().id && dateFromIso(event.isoDate) >= startOfToday())
    .sort((a, b) => a.event.isoDate.localeCompare(b.event.isoDate));

  scheduleList.innerHTML = upcoming.length ? upcoming.map(({ event: practice, index }) => `
    <article class="schedule-card">
      <div class="schedule-card__date">
        <span>${escapeHtml(practice.type === "game" ? "Game" : "Practice")} - ${escapeHtml(practice.day)}, ${escapeHtml(practice.date)}</span>
        <span>${escapeHtml(practice.time)}</span>
      </div>
      <h3>${escapeHtml(practice.location)}</h3>
      <p>${escapeHtml(practice.focus)}</p>
      <div class="tag-row">
        ${practice.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
      </div>
      <button class="item-delete" type="button" data-delete-practice="${index}">Delete Session</button>
    </article>
  `).join("") : `<p class="empty-state">No upcoming games or practices for this team.</p>`;
}

function renderCalendar() {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const todayIso = localIsoDate();
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const cells = weekdays.map((day) => `<div class="calendar-weekday">${day}</div>`);

  for (let blank = 0; blank < firstDay; blank += 1) {
    cells.push('<div class="calendar-day calendar-day--blank" aria-hidden="true"></div>');
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const isoDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const events = teamEvents().filter((event) => event.isoDate === isoDate);
    const eventHtml = events.map((event) => `
      <span class="calendar-event calendar-event--${event.type}${isoDate < todayIso ? " calendar-event--past" : ""}">
        ${escapeHtml(event.type === "game" ? "Game" : "Practice")}: ${escapeHtml(event.time)}<br>${escapeHtml(event.location)}
      </span>
    `).join("");
    cells.push(`
      <div class="calendar-day${isoDate === todayIso ? " calendar-day--today" : ""}">
        <span class="calendar-date">${day}</span>
        ${eventHtml}
      </div>
    `);
  }

  calendarTitle.textContent = calendarMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  calendarGrid.innerHTML = cells.join("");
}

function renderAnnouncements() {
  announcementFeed.innerHTML = announcements.map((item, index) => `
    <article class="announcement-card">
      <div class="announcement-meta">
        <span>${escapeHtml(item.author)}</span>
        <span>${escapeHtml(item.time)}</span>
      </div>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.body)}</p>
      <button class="item-delete" type="button" data-delete-announcement="${index}">Delete Announcement</button>
    </article>
  `).join("");
}

function renderAll() {
  renderTeams();
  renderSport();
  renderDashboard();
  renderPlayers(rosterList());
  renderPlayerOptions();
  renderInsights();
  renderSchedule();
  renderCalendar();
  renderAnnouncements();
  renderSummary();
  saveData();
}

teamSelect.addEventListener("change", () => {
  activeTeamId = teamSelect.value;
  playerSearch.value = "";
  renderAll();
});

sportSelect.addEventListener("change", () => {
  activeTeam().sport = sportSelect.value;
  renderAll();
});

teamForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = `team-${Date.now()}`;
  teams.push(makeTeam(id, newTeamName.value.trim(), newTeamSport.value, []));
  activeTeamId = id;
  teamForm.reset();
  renderAll();
});

deleteTeamButton.addEventListener("click", () => {
  if (teams.length <= 1) return;
  const currentIndex = teams.findIndex((team) => team.id === activeTeamId);
  const nextTeam = teams[currentIndex + 1] || teams[currentIndex - 1] || teams[0];
  teams = teams.filter((team) => team.id !== activeTeamId);
  activeTeamId = nextTeam.id;
  playerSearch.value = "";
  renderAll();
});

playerSearch.addEventListener("input", () => {
  const query = playerSearch.value.trim().toLowerCase();
  const filtered = rosterList().filter(({ player }) =>
    `${player.name} ${player.position}`.toLowerCase().includes(query)
  );
  renderPlayers(filtered);
});

playerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  activePlayers().push(normalizePlayer({
    name: newPlayerName.value.trim(),
    number: Number(newPlayerNumber.value),
    position: newPlayerPosition.value.trim(),
    games: 0,
    points: 0,
    assists: 0,
    practices: 0,
    attended: 0,
    trend: "steady"
  }));
  playerForm.reset();
  playerSearch.value = "";
  renderAll();
});

statsRows.addEventListener("input", (event) => {
  const input = event.target.closest("[data-field]");
  if (!input) return;
  const player = activePlayers()[Number(input.dataset.index)];
  const field = input.dataset.field;
  player[field] = input.type === "number" ? numberValue(input.value) : input.value;
  if (field === "attended" && player.attended > player.practices) {
    player.practices = player.attended;
  }
  player.trend = player.points + player.assists > 0 ? "up" : "steady";
  renderSummary();
  renderDashboard();
  renderInsights();
  renderPlayerOptions();
  saveData();
});

statsRows.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  activePlayers().splice(Number(button.dataset.remove), 1);
  playerSearch.value = "";
  renderAll();
});

statForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const player = activePlayers()[Number(statPlayer.value)];
  if (!player) return;
  player.games += 1;
  player.points += Number(statPoints.value);
  player.assists += Number(statAssists.value);
  player.practices += 1;
  if (statPresent.checked) player.attended += 1;
  player.trend = Number(statPoints.value) + Number(statAssists.value) > 0 ? "up" : "steady";
  statForm.reset();
  statPresent.checked = true;
  playerSearch.value = "";
  renderAll();
});

practiceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const selectedDate = dateFromIso(practiceDate.value);
  practices = [
    normalizeEvent({
      type: eventType.value,
      teamId: activeTeam().id,
      isoDate: practiceDate.value,
      time: practiceTime.value.trim(),
      location: practiceLocation.value.trim(),
      focus: practiceFocus.value.trim(),
      tags: [eventType.value === "game" ? "Game day" : "Practice"]
    }, activeTeam().id),
    ...practices
  ];
  calendarMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  practiceForm.reset();
  renderAll();
});

scheduleList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-practice]");
  if (!button) return;
  practices.splice(Number(button.dataset.deletePractice), 1);
  renderAll();
});

calendarPrevious.addEventListener("click", () => {
  calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
  renderCalendar();
});

calendarNext.addEventListener("click", () => {
  calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
  renderCalendar();
});

announceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  announcements = [
    {
      title: announceTitle.value.trim(),
      body: announceBody.value.trim(),
      author: "Coach",
      time: "Just now"
    },
    ...announcements
  ];
  announceForm.reset();
  renderAll();
});

announcementFeed.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-announcement]");
  if (!button) return;
  announcements.splice(Number(button.dataset.deleteAnnouncement), 1);
  renderAll();
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  signIn();
});

signUpButton.addEventListener("click", () => {
  createAccount();
});

signOutButton.addEventListener("click", () => {
  signOut();
});

if (currentAccount && loadAccounts()[currentAccount]) {
  showApp();
} else {
  showAuth();
}

setInterval(() => {
  if (!currentAccount) return;
  renderSchedule();
  renderCalendar();
  renderSummary();
  renderDashboard();
  renderInsights();
}, 60000);
