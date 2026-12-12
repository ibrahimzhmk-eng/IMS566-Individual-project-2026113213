/* =========================================================
   TeeBox Studio - Core Application Logic (IMS566 Project)
   ========================================================= */

// Default Dataset for Bookings
const defaultBookings = [
  { id: "TB-1041", player: "Syariz Izudin", bay: "Bay 01 (Trackman 4)", date: "2026-12-08", time: "08:00 PM", hours: 2, total: 160, status: "Confirmed" },
  { id: "TB-1042", player: "Ibrahim Hakim", bay: "Bay 03 (GCQuad)", date: "2026-12-08", time: "05:00 PM", hours: 1, total: 75, status: "Confirmed" },
  { id: "TB-1043", player: "Faqrul Nizam", bay: "VIP Suite 04", date: "2026-12-09", time: "09:00 PM", hours: 2, total: 260, status: "Pending" },
  { id: "TB-1044", player: "Ariq Zulkifli", bay: "Bay 02 (Trackman 4)", date: "2026-12-07", time: "02:00 PM", hours: 2, total: 160, status: "Completed" },
  { id: "TB-1045", player: "Hifni Razak", bay: "Bay 01 (Trackman 4)", date: "2026-12-10", time: "10:00 AM", hours: 1, total: 80, status: "Confirmed" }
];

// Dataset for Simulator Bays (Data View 2 with Custom Images)
const simulatorBays = [
  {
    name: "Bay 01 · Trackman 4",
    bookingValue: "Bay 01 (Trackman 4)",
    image: "images/bay1.jpg",
    tech: "Dual Radar + Optically Enhanced",
    software: "Trackman Performance Studio (300+ Courses)",
    capacity: "Up to 4 Players",
    includes: "27 Club & Ball Data Metrics, Club Rentals",
    rate: "RM 80 / hour",
    status: "Occupied",
    badgeClass: "badge-soft-warning"
  },
  {
    name: "Bay 02 · Trackman 4",
    bookingValue: "Bay 02 (Trackman 4)",
    image: "images/bay2.jpg",
    tech: "Dual Radar + Impact Location",
    software: "Trackman Performance Studio + Virtual Golf 3",
    capacity: "Up to 4 Players",
    includes: "Swing Video Analysis, Titleist Pro V1 RCT Balls",
    rate: "RM 80 / hour",
    status: "Available",
    badgeClass: "badge-soft-success"
  },
  {
    name: "Bay 03 · Foresight GCQuad",
    bookingValue: "Bay 03 (GCQuad)",
    image: "images/bay3.jpg",
    tech: "Quadrascopic High-Speed Camera",
    software: "FSX Play (St Andrews, Pebble Beach)",
    capacity: "Up to 4 Players",
    includes: "Precision Putting & Short-Game Spin Data",
    rate: "RM 75 / hour",
    status: "Occupied",
    badgeClass: "badge-soft-warning"
  },
  {
    name: "VIP Suite 04 · Private Lounge",
    bookingValue: "VIP Suite 04",
    image: "images/vip4.jpg",
    tech: "Trackman 4 + Auto-Tee System",
    software: "Full Tour Package + Private Putting Green",
    capacity: "Up to 6 Players",
    includes: "Private Room, Lounge Sofa, Complimentary Drinks",
    rate: "RM 130 / hour",
    status: "Available",
    badgeClass: "badge-soft-success"
  }
];

// Initialize localStorage bookings
function getBookings() {
  const stored = localStorage.getItem("teebox_bookings");
  if (!stored) {
    localStorage.setItem("teebox_bookings", JSON.stringify(defaultBookings));
    return defaultBookings;
  }
  return JSON.parse(stored);
}

function saveBookings(data) {
  localStorage.setItem("teebox_bookings", JSON.stringify(data));
}

// Helper: Format display name from email or username
function formatNameFromInput(raw) {
  const base = raw.includes("@") ? raw.split("@")[0] : raw;
  return base
    .replace(/[._-]+/g, " ")
    .trim()
    .split(/\s+/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

// Helper: Build or sync active user profile upon Login / Register
function setSessionProfile({ fullName, email }) {
  const existing = JSON.parse(localStorage.getItem("teebox_profile")) || {};
  const isSameUser = existing.email && existing.email.toLowerCase() === email.toLowerCase();

  const profileData = {
    fullName: fullName,
    email: email,
    phone: isSameUser && existing.phone ? existing.phone : "+60 12-345 6789",
    handicap: isSameUser && existing.handicap ? existing.handicap : "18.4",
    preferredBay: isSameUser && existing.preferredBay ? existing.preferredBay : "Bay 01 (Trackman 4)",
    driver: isSameUser && existing.driver ? existing.driver : "TaylorMade Qi4D Max 10.5°"
  };

  localStorage.setItem("teebox_profile", JSON.stringify(profileData));
  localStorage.setItem("teebox_user", fullName.split(" ")[0]);
}

// Helper: Smooth staggered reveal across cards, rows, and list items
function initPageAnimations() {
  const targets = document.querySelectorAll(
    ".card-minimal, .range-banner, #upcomingList > div, #bookingsTableBody tr"
  );
  if (!targets.length) return;

  targets.forEach((el, index) => {
    el.classList.add("anim-item");
    el.style.transitionDelay = `${Math.min(index * 55, 330)}ms`;
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach(el => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
  );

  targets.forEach(el => observer.observe(el));
}

// =========================================================
// 1. AUTHENTICATION HANDLING (index.html)
// =========================================================
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const authAlert = document.getElementById("authAlert");
  const authSubtitle = document.getElementById("authSubtitle");

  if (loginForm && registerForm) {
    document.getElementById("showRegister").addEventListener("click", (e) => {
      e.preventDefault();
      loginForm.classList.add("d-none");
      registerForm.classList.remove("d-none");
      authAlert.classList.add("d-none");
      authSubtitle.textContent = "Create a player profile to book simulator bays";
    });

    document.getElementById("showLogin").addEventListener("click", (e) => {
      e.preventDefault();
      registerForm.classList.add("d-none");
      loginForm.classList.remove("d-none");
      authAlert.classList.add("d-none");
      authSubtitle.textContent = "Sign in to manage simulator bay bookings";
    });

    // Handle Login Validation & Sync Profile Name
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const loginInput = document.getElementById("loginEmail").value.trim();
      const pass = document.getElementById("loginPassword").value.trim();

      if (!loginInput || !pass) {
        showAuthError("Please enter both your email/username and password.");
        return;
      }

      const normalized = loginInput.toLowerCase();
      const registeredAccounts = JSON.parse(localStorage.getItem("teebox_accounts")) || [];
      const matchedAccount = registeredAccounts.find(
        acc => acc.email.toLowerCase() === normalized && acc.password === pass
      );

      // 1) Demo account check
      if ((normalized === "syariz@teebox.my" || normalized === "admin") && pass === "golf123") {
        const displayName = normalized === "admin" ? "Admin Studio" : "Syariz Izudin";
        const displayEmail = normalized === "admin" ? "admin@teebox.my" : "syariz@teebox.my";
        setSessionProfile({ fullName: displayName, email: displayEmail });
        window.location.href = "dashboard.html";
        return;
      }

      // 2) Newly registered user account check
      if (matchedAccount) {
        setSessionProfile({ fullName: matchedAccount.fullName, email: matchedAccount.email });
        window.location.href = "dashboard.html";
        return;
      }

      showAuthError("Invalid credentials. Try syariz@teebox.my (golf123) or register a new account.");
    });

    // Handle Register Simulation & Sync Profile Name
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const email = document.getElementById("regEmail").value.trim();
      const pass = document.getElementById("regPassword").value.trim();

      if (!name || !email.includes("@") || pass.length < 6) {
        showAuthError("Please fill all fields properly (valid email & password min 6 characters).");
        return;
      }

      const formattedName = formatNameFromInput(name);
      const registeredAccounts = JSON.parse(localStorage.getItem("teebox_accounts")) || [];
      const filteredAccounts = registeredAccounts.filter(acc => acc.email.toLowerCase() !== email.toLowerCase());
      filteredAccounts.push({ fullName: formattedName, email: email, password: pass });
      localStorage.setItem("teebox_accounts", JSON.stringify(filteredAccounts));

      setSessionProfile({ fullName: formattedName, email: email });
      window.location.href = "dashboard.html";
    });

    function showAuthError(msg) {
      authAlert.textContent = msg;
      authAlert.classList.remove("d-none");
    }
  }

  // Session Header & Logout for Internal Pages
  const welcomeUser = document.getElementById("welcomeUser");
  const logoutBtn = document.getElementById("logoutBtn");
  const activeProfile = JSON.parse(localStorage.getItem("teebox_profile"));

  if (welcomeUser) {
    const firstName = activeProfile && activeProfile.fullName
      ? activeProfile.fullName.split(" ")[0]
      : (localStorage.getItem("teebox_user") || "Syariz");
    welcomeUser.textContent = `Hi, ${firstName}`;
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("teebox_user");
      localStorage.removeItem("teebox_profile");
      window.location.href = "index.html";
    });
  }

  // =========================================================
  // 2. DASHBOARD PAGE (dashboard.html)
  // =========================================================
  const chartCanvas = document.getElementById("utilizationChart");
  if (chartCanvas) {
    const bookings = getBookings();
    const kpiCount = document.getElementById("kpiTodayCount");
    if (kpiCount) kpiCount.textContent = bookings.length;

    const upcomingList = document.getElementById("upcomingList");
    if (upcomingList) {
      upcomingList.innerHTML = bookings.slice(0, 4).map(b => {
        let badge = "badge-soft-warning";
        if (b.status === "Confirmed") badge = "badge-soft-success";
        if (b.status === "Completed") badge = "badge-soft-sun";

        return `
          <div class="d-flex justify-content-between align-items-center p-2 rounded-3 border bg-light">
            <div>
              <div class="fw-semibold small">${b.player}</div>
              <div class="text-muted" style="font-size: 0.78rem;">${b.bay} · ${b.date} (${b.time})</div>
            </div>
            <span class="badge ${badge} rounded-pill">${b.status}</span>
          </div>
        `;
      }).join("");
    }

    const chartDataSets = {
      all: [14, 16, 18, 22, 28, 34, 30],
      trackman: [9, 10, 11, 14, 18, 22, 19],
      gcquad: [5, 6, 7, 8, 10, 12, 11]
    };

    const ctx = chartCanvas.getContext("2d");
    const barGradient = ctx.createLinearGradient(0, 0, 0, 260);
    barGradient.addColorStop(0, "#16a34a");
    barGradient.addColorStop(1, "#86efac");

    const usageChart = new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
        datasets: [{
          label: "Booked Hours",
          data: chartDataSets.all,
          backgroundColor: barGradient,
          hoverBackgroundColor: "#f59e0b",
          borderRadius: 10,
          borderSkipped: false,
          barThickness: 28
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#18181b",
            padding: 10,
            cornerRadius: 8,
            displayColors: false,
            callbacks: {
              label: (context) => `${context.parsed.y} simulator hours`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            border: { display: false },
            grid: { color: "#f1f0ea" },
            ticks: { color: "#71717a", font: { size: 11 } }
          },
          x: {
            border: { display: false },
            grid: { display: false },
            ticks: { color: "#18181b", font: { size: 11, weight: "500" } }
          }
        }
      }
    });

    document.getElementById("chartFilter").addEventListener("change", (e) => {
      usageChart.data.datasets[0].data = chartDataSets[e.target.value];
      usageChart.update();
    });
  }

  // =========================================================
  // 3. BOOKINGS TABLE PAGE (bookings.html)
  // =========================================================
  const bookingsTableBody = document.getElementById("bookingsTableBody");
  if (bookingsTableBody) {
    const searchInput = document.getElementById("searchBooking");
    const filterBay = document.getElementById("filterBay");
    const filterStatus = document.getElementById("filterStatus");

    // Pre-fill Golfer Name in booking modal with logged-in user's name
    const bookNameInput = document.getElementById("bookName");
    if (bookNameInput && activeProfile && activeProfile.fullName) {
      bookNameInput.value = activeProfile.fullName;
    }

    // Live Estimated Total in Booking Modal
    const bookBaySelect = document.getElementById("bookBay");
    const bookHoursSelect = document.getElementById("bookHours");
    const bookEstimatedTotal = document.getElementById("bookEstimatedTotal");

    function updateEstimatedTotal() {
      if (!bookBaySelect || !bookHoursSelect || !bookEstimatedTotal) return;
      const rate = parseInt(bookBaySelect.options[bookBaySelect.selectedIndex].dataset.rate, 10);
      const hours = parseInt(bookHoursSelect.value, 10);
      bookEstimatedTotal.textContent = `RM ${rate * hours}`;
    }

    if (bookBaySelect && bookHoursSelect) {
      bookBaySelect.addEventListener("change", updateEstimatedTotal);
      bookHoursSelect.addEventListener("change", updateEstimatedTotal);
    }

    // Pre-select bay if user clicked "Reserve This Bay" from bays.html
    const selectedBayParam = localStorage.getItem("teebox_selected_bay");
    if (selectedBayParam && bookBaySelect) {
      bookBaySelect.value = selectedBayParam;
      updateEstimatedTotal();
      localStorage.removeItem("teebox_selected_bay");
      const modalEl = document.getElementById("bookingModal");
      if (modalEl && typeof bootstrap !== "undefined") {
        bootstrap.Modal.getOrCreateInstance(modalEl).show();
      }
    }

    function renderBookingsTable() {
      const term = searchInput.value.toLowerCase();
      const bayVal = filterBay.value;
      const statusVal = filterStatus.value;

      const filtered = getBookings().filter(b => {
        const matchSearch = b.player.toLowerCase().includes(term) || b.id.toLowerCase().includes(term);
        const matchBay = bayVal === "ALL" || b.bay === bayVal;
        const matchStatus = statusVal === "ALL" || b.status === statusVal;
        return matchSearch && matchBay && matchStatus;
      });

      bookingsTableBody.innerHTML = filtered.map(b => {
        let badge = "badge-soft-secondary";
        if (b.status === "Confirmed") badge = "badge-soft-success";
        if (b.status === "Pending") badge = "badge-soft-warning";
        if (b.status === "Completed") badge = "badge-soft-sun";

        return `
          <tr>
            <td class="ps-4 fw-semibold">${b.id}</td>
            <td>${b.player}</td>
            <td>${b.bay}</td>
            <td>${b.date} · <span class="text-muted">${b.time}</span></td>
            <td>${b.hours} hr(s)</td>
            <td class="fw-medium tabular-nums">RM ${b.total}</td>
            <td><span class="badge ${badge} rounded-pill">${b.status}</span></td>
          </tr>
        `;
      }).join("");

      initPageAnimations();
    }

    renderBookingsTable();
    searchInput.addEventListener("input", renderBookingsTable);
    filterBay.addEventListener("change", renderBookingsTable);
    filterStatus.addEventListener("change", renderBookingsTable);

    const newBookingForm = document.getElementById("newBookingForm");
    if (newBookingForm) {
      newBookingForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const rate = parseInt(bookBaySelect.options[bookBaySelect.selectedIndex].dataset.rate, 10);
        const hours = parseInt(bookHoursSelect.value, 10);

        const newEntry = {
          id: "TB-" + Math.floor(1050 + Math.random() * 900),
          player: document.getElementById("bookName").value.trim(),
          bay: bookBaySelect.value,
          date: document.getElementById("bookDate").value,
          time: document.getElementById("bookTime").value,
          hours: hours,
          total: rate * hours,
          status: "Confirmed"
        };

        const current = getBookings();
        current.unshift(newEntry);
        saveBookings(current);
        renderBookingsTable();

        bootstrap.Modal.getInstance(document.getElementById("bookingModal")).hide();
        newBookingForm.reset();
        if (bookNameInput && activeProfile && activeProfile.fullName) {
          bookNameInput.value = activeProfile.fullName;
        }
        updateEstimatedTotal();
      });
    }
  }

  // =========================================================
  // 4. SIMULATOR BAYS GRID PAGE (bays.html)
  // =========================================================
  const baysGrid = document.getElementById("baysGrid");
  if (baysGrid) {
    baysGrid.innerHTML = simulatorBays.map(bay => `
      <div class="col-md-6">
        <div class="card-minimal overflow-hidden h-100 d-flex flex-column justify-content-between">
          <div>
            <div class="bay-img-wrapper">
              <img src="${bay.image}" alt="${bay.name}" onerror="this.src='https://placehold.co/800x450/f4f4f1/15803d?text=Add+Your+Bay+Photo'">
              <span class="badge ${bay.badgeClass} bay-img-badge rounded-pill px-3 py-1 shadow-sm">${bay.status}</span>
            </div>
            <div class="p-4 pb-2">
              <div class="d-flex justify-content-between align-items-baseline mb-1">
                <h5 class="fw-bold mb-0">${bay.name}</h5>
                <span class="fw-bold tabular-nums" style="color: var(--primary-green);">${bay.rate}</span>
              </div>
              <p class="text-muted small mb-3">${bay.tech}</p>
              <ul class="list-unstyled small text-muted mb-3">
                <li class="mb-1"><strong>Software:</strong> ${bay.software}</li>
                <li class="mb-1"><strong>What You Get:</strong> ${bay.includes}</li>
                <li><strong>Capacity:</strong> ${bay.capacity}</li>
              </ul>
            </div>
          </div>
          <div class="px-4 pb-4 pt-1">
            <a href="bookings.html" data-bay="${bay.bookingValue}" class="btn btn-golf btn-sm w-100 reserve-bay-btn">Reserve This Bay</a>
          </div>
        </div>
      </div>
    `).join("");

    document.querySelectorAll(".reserve-bay-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        localStorage.setItem("teebox_selected_bay", btn.dataset.bay);
      });
    });
  }

  // =========================================================
  // 5. PLAYER PROFILE PAGE (profile.html)
  // =========================================================
  const profileForm = document.getElementById("profileForm");
  if (profileForm) {
    const fallbackName = localStorage.getItem("teebox_user") || "Syariz Izudin";
    const defaultProfile = {
      fullName: fallbackName,
      email: "syariz@teebox.my",
      phone: "+60 12-345 6789",
      handicap: "18.4",
      preferredBay: "Bay 01 (Trackman 4)",
      driver: "TaylorMade Qi4D Max 10.5°"
    };

    const savedProfile = activeProfile || defaultProfile;
    const totalBookings = getBookings().filter(
      b => b.player.toLowerCase() === savedProfile.fullName.toLowerCase()
    ).length || getBookings().length;

    function renderProfile(p) {
      const initials = p.fullName
        .split(" ")
        .filter(Boolean)
        .map(part => part[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

      document.getElementById("profileAvatar").textContent = initials || "SI";
      document.getElementById("displayFullName").textContent = p.fullName;
      document.getElementById("displayEmail").textContent = p.email;
      document.getElementById("displayHandicap").textContent = p.handicap;
      document.getElementById("displayPrefBay").textContent = p.preferredBay;
      document.getElementById("displayDriver").textContent = p.driver;
      document.getElementById("displayTotalBookings").textContent = totalBookings;

      document.getElementById("profName").value = p.fullName;
      document.getElementById("profEmail").value = p.email;
      document.getElementById("profPhone").value = p.phone;
      document.getElementById("profHandicap").value = p.handicap;
      document.getElementById("profBay").value = p.preferredBay;
      document.getElementById("profDriver").value = p.driver;
    }

    renderProfile(savedProfile);

    profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const updated = {
        fullName: document.getElementById("profName").value.trim(),
        email: document.getElementById("profEmail").value.trim(),
        phone: document.getElementById("profPhone").value.trim(),
        handicap: document.getElementById("profHandicap").value.trim(),
        preferredBay: document.getElementById("profBay").value,
        driver: document.getElementById("profDriver").value.trim()
      };

      localStorage.setItem("teebox_profile", JSON.stringify(updated));
      localStorage.setItem("teebox_user", updated.fullName.split(" ")[0]);

      renderProfile(updated);
      if (welcomeUser) welcomeUser.textContent = `Hi, ${updated.fullName.split(" ")[0]}`;

      const alertBox = document.getElementById("profileAlert");
      alertBox.classList.remove("d-none");
      setTimeout(() => alertBox.classList.add("d-none"), 3000);
    });
  }

  // Trigger animations for static cards & dynamically rendered bay/tee-time items
  initPageAnimations();
});