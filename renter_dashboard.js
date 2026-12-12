/* =========================================================
   VALENCIA CITY PUBLIC MARKET
   RENTER DASHBOARD + MY BILLING

   Runs only on renter_dashboard.html.
   Everything shown here is read from the server (PHP API, MySQL).
   Renters can look, not change.
========================================================= */

(function renterDashboard() {

    "use strict";

    // Not the dashboard page (login page also loads renter_script.js)
    if (!document.getElementById("viewDashboard")) return;

    const api = window.ValcityAPI;

    /* -----------------------------------------------------
       SIGN-IN CHECK
       The page stays hidden until the server confirms a renter.
    ----------------------------------------------------- */

    if (!api) {
        window.location.replace("index.html");
        return;
    }

    api.requireRole("renter");

    function session(key) {
        try {
            return sessionStorage.getItem(key) || "";
        } catch (error) {
            return "";
        }
    }

    function byId(id) {
        return document.getElementById(id);
    }

    function setText(id, value) {
        const element = byId(id);
        if (element) element.textContent = value;
    }

    function escapeText(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;", "<": "&lt;", ">": "&gt;",
                '"': "&quot;", "'": "&#39;"
            }[char];
        });
    }

    const MONTHS = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"];

    function monthLabel(period) {
        const parts = String(period || "").split("-");
        return parts.length === 2 ? MONTHS[Number(parts[1]) - 1] + " " + parts[0] : "";
    }

    function peso(value) {
        return "₱" + (Number(value) || 0).toLocaleString("en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function shortDate(iso) {
        const parts = String(iso || "").split("-");
        if (parts.length !== 3) return "—";
        return MONTHS[Number(parts[1]) - 1].slice(0, 3) +
            " " + Number(parts[2]) + ", " + parts[0];
    }

    setText("userName", session("fullName") || session("username") || "Renter");

    /* -----------------------------------------------------
       DATE AND TIME
    ----------------------------------------------------- */

    function updateDateTime() {
        setText("dateTime", new Date().toLocaleString("en-PH", {
            weekday: "short",
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }));
    }

    updateDateTime();
    setInterval(updateDateTime, 30000);

    /* -----------------------------------------------------
       LOAD MY FIGURES FROM THE SERVER
       One call gives the dashboard cards and the year's bills.
    ----------------------------------------------------- */

    let mine = null;          // the server's answer
    let loadError = "";
    let selectedYear = "";
    let currentView = "dashboard";

    async function refresh() {
        const result = await api.billing.mine(selectedYear);

        if (result.ok) {
            mine = result.data;
            loadError = "";
        } else if (result.status === 401 || result.status === 403) {
            window.location.replace("index.html");
            return;
        } else {
            loadError = result.message || "Your bills could not be loaded.";
        }

        const active = views[currentView];
        if (active && active.render) active.render();
    }

    /* -----------------------------------------------------
       DASHBOARD NUMBERS
    ----------------------------------------------------- */

    function renderDashboard() {
        const nextDue = byId("nextDueDate");

        nextDue.classList.remove("green", "red");

        if (loadError) {
            setText("nextDueDate", "—");
            setText("nextDueNote", loadError);
            return;
        }

        if (!mine) {
            setText("nextDueNote", "Loading...");
            return;
        }

        if (!mine.tenant) {
            setText("assignedStall", "None yet");
            setText("monthlyBill", "—");
            setText("paymentsMade", "0");
            setText("pendingBalance", peso(0));
            setText("nextDueDate", "—");
            setText("nextDueNote", "Your account is not linked to a stall yet");
            setText("rentalStatus", "No contract yet");
            return;
        }

        const summary = mine.summary;

        setText("assignedStall", mine.tenant.stallNo || "None yet");
        setText("monthlyBill", summary.monthlyRent > 0 ? peso(summary.monthlyRent) : "—");
        setText("paymentsMade", String(summary.paidCount));
        setText("pendingBalance", peso(summary.balance));

        if (summary.nextDue) {
            const late = summary.nextDue.status === "Overdue";

            setText("nextDueDate", shortDate(summary.nextDue.dueDate));
            setText(
                "nextDueNote",
                (late ? "Overdue: " : "Rent for ") + monthLabel(summary.nextDue.period)
            );
            nextDue.classList.add(late ? "red" : "green");
        } else if (summary.billCount > 0) {
            setText("nextDueDate", "All paid up");
            setText("nextDueNote", "No unpaid bills");
            nextDue.classList.add("green");
        } else {
            setText("nextDueDate", "—");
            setText("nextDueNote", "No bills have been created for you yet");
        }

        setText(
            "rentalStatus",
            mine.contract ? mine.contract.status.toUpperCase() : "No contract yet"
        );
    }

    /* -----------------------------------------------------
       MY BILLING
    ----------------------------------------------------- */

    const yearSelect = byId("rbYear");

    function renderBilling() {
        const empty = byId("rbEmpty");
        const content = byId("rbContent");

        const hasBills = mine && mine.tenant && mine.summary.billCount > 0;

        if (!hasBills) {
            empty.hidden = false;
            content.hidden = true;

            setText(
                "rbEmptyText",
                loadError ||
                (mine && mine.tenant
                    ? "The market office has not created a bill for you yet. Your monthly bills will appear here once they do."
                    : "Your account is not linked to a stall yet. Once the market office assigns you a stall, your monthly bills will appear here.")
            );
            return;
        }

        empty.hidden = true;
        content.hidden = false;

        const year = mine.year;
        const totals = mine.totals;

        selectedYear = year;

        yearSelect.innerHTML = mine.years.map(function (item) {
            return `<option value="${escapeText(item)}"${item === year ? " selected" : ""}>${escapeText(item)}</option>`;
        }).join("");

        setText("rbHeading", "Monthly bills for " + year);
        setText("rbSub", mine.tenant.stallNo ? "Stall " + mine.tenant.stallNo : "");

        const tiles = [
            ["Billed in " + year, peso(totals.billed), "billing", ""],
            ["Paid in " + year, peso(totals.paid), "payments", "paid"],
            ["Owed in " + year, peso(totals.balance), "overduetenants", totals.balance > 0 ? "owed" : ""],
            ["Overdue months", String(totals.overdueCount), "warning", totals.overdueCount > 0 ? "owed" : ""]
        ];

        byId("rbSummary").innerHTML = tiles.map(function (tile) {
            return `
                <div class="stat-card">
                    <div class="stat-info">
                        <h4>${escapeText(tile[0])}</h4>
                        <span class="stat-value ${tile[3]}">${escapeText(tile[1])}</span>
                    </div>
                </div>`;
        }).join("");

        byId("rbBody").innerHTML = mine.months.map(function (month) {
            const bill = month.bill;

            const badge = month.status === "Not billed"
                ? '<span class="rb-muted">Not billed</span>'
                : `<span class="rb-badge ${month.status.toLowerCase()}">${escapeText(month.status === "Pending" ? "Unpaid" : month.status)}</span>`;

            return `
                <tr class="${bill ? "" : "rb-no-bill"}">
                    <td>${escapeText(month.label)}</td>
                    <td>${bill ? escapeText(shortDate(bill.dueDate)) : "—"}</td>
                    <td>${bill ? escapeText(peso(bill.amount)) : "—"}</td>
                    <td>${badge}</td>
                    <td>${bill && month.status === "Paid" ? escapeText(shortDate(bill.paidDate)) : "—"}</td>
                    <td>${bill && month.status === "Paid" && bill.orNumber ? escapeText(bill.orNumber) : "—"}</td>
                </tr>`;
        }).join("");
    }

    yearSelect.addEventListener("change", function () {
        selectedYear = yearSelect.value;
        refresh();
    });

    /* -----------------------------------------------------
       MY STALL
    ----------------------------------------------------- */

    function renderStall() {
        const empty = byId("rsEmpty");
        const content = byId("rsContent");

        if (loadError || !mine) {
            empty.hidden = false;
            content.hidden = true;
            setText("rsEmptyText", loadError || "Loading stall details...");
            return;
        }

        if (!mine.tenant || !mine.tenant.stallNo) {
            empty.hidden = false;
            content.hidden = true;
            setText(
                "rsEmptyText",
                "Your account does not have an assigned stall yet. Contact the market office once your stall is assigned."
            );
            return;
        }

        empty.hidden = true;
        content.hidden = false;

        setText("rsStallNo", mine.tenant.stallNo);
        setText("rsSection", mine.tenant.section || "—");
        setText("rsTenantName", mine.tenant.fullName || "—");
        setText("rsMonthlyRent", mine.summary.monthlyRent > 0 ? peso(mine.summary.monthlyRent) : "—");
        setText("rsStatus", mine.contract ? mine.contract.status.toUpperCase() : "No contract yet");
    }

    /* -----------------------------------------------------
       PAYMENT HISTORY
    ----------------------------------------------------- */

    const payYearSelect = byId("rpYear");

    function renderPayments() {
        const empty = byId("rpEmpty");
        const content = byId("rpContent");

        if (loadError || !mine) {
            empty.hidden = false;
            content.hidden = true;
            setText("rpEmptyText", loadError || "Loading payment history...");
            return;
        }

        const hasPayments = mine.tenant && mine.summary.paidCount > 0;
        if (!hasPayments) {
            empty.hidden = false;
            content.hidden = true;
            setText(
                "rpEmptyText",
                mine.tenant
                    ? "You have no recorded payments yet. Payments recorded by the market office will appear here."
                    : "Your account is not linked to a stall yet."
            );
            return;
        }

        empty.hidden = true;
        content.hidden = false;

        const year = mine.year;
        selectedYear = year;

        if (payYearSelect) {
            payYearSelect.innerHTML = mine.years.map(function (item) {
                return `<option value="${escapeText(item)}"${item === year ? " selected" : ""}>${escapeText(item)}</option>`;
            }).join("");
        }

        setText("rpHeading", "Payment history for " + year);
        setText("rpSub", mine.tenant.stallNo ? "Stall " + mine.tenant.stallNo : "");

        const paidRows = mine.months.filter(function (month) {
            return month.bill && month.status === "Paid";
        });

        if (paidRows.length === 0) {
            byId("rpBody").innerHTML =
                `<tr class="rb-no-bill"><td colspan="4">No payments recorded for ${escapeText(year)}.</td></tr>`;
            return;
        }

        byId("rpBody").innerHTML = paidRows.map(function (month) {
            const bill = month.bill;
            return `
                <tr>
                    <td>${escapeText(monthLabel(bill.period) || month.label)}</td>
                    <td>${escapeText(peso(bill.amount))}</td>
                    <td>${escapeText(shortDate(bill.paidDate))}</td>
                    <td>${bill.orNumber ? escapeText(bill.orNumber) : "—"}</td>
                </tr>`;
        }).join("");
    }

    if (payYearSelect) {
        payYearSelect.addEventListener("change", function () {
            selectedYear = payYearSelect.value;
            refresh();
        });
    }

    /* -----------------------------------------------------
       LEASE CONTRACT
    ----------------------------------------------------- */

    function renderLease() {
        const empty = byId("rlEmpty");
        const content = byId("rlContent");

        if (loadError || !mine) {
            empty.hidden = false;
            content.hidden = true;
            setText("rlEmptyText", loadError || "Loading lease contract...");
            return;
        }

        if (!mine.tenant || !mine.contract) {
            empty.hidden = false;
            content.hidden = true;
            setText(
                "rlEmptyText",
                "You do not have an active or past lease contract on file yet. Contact the market office for assistance."
            );
            return;
        }

        empty.hidden = true;
        content.hidden = false;

        const c = mine.contract;
        setText("rlCode", c.code || "—");
        setText("rlStallNo", c.stallNo || mine.tenant.stallNo || "—");
        setText("rlRent", c.monthlyRent > 0 ? peso(c.monthlyRent) : "—");
        setText("rlStart", shortDate(c.startDate));
        setText("rlEnd", shortDate(c.endDate));
        setText("rlStatus", c.status ? c.status.toUpperCase() : "—");
    }

    /* -----------------------------------------------------
       SWITCHING BETWEEN PAGES
    ----------------------------------------------------- */

    const views = {
        dashboard: { element: byId("viewDashboard"), title: "Renter Portal", render: renderDashboard },
        stall:     { element: byId("viewStall"),     title: "My Stall",      render: renderStall },
        billing:   { element: byId("viewBilling"),   title: "My Billing",    render: renderBilling },
        payments:  { element: byId("viewPayments"),  title: "Payment History", render: renderPayments },
        lease:     { element: byId("viewLease"),     title: "Lease Contract",  render: renderLease }
    };

    const navItems = document.querySelectorAll(".side-nav .nav-item");
    const sidebar = byId("sidebar");
    const hamburger = byId("hamburgerBtn");

    function openView(name) {
        const keyName = views[name] ? name : "dashboard";
        currentView = keyName;

        Object.keys(views).forEach(function (key) {
            views[key].element.hidden = key !== keyName;
        });

        setText("viewTitle", views[keyName].title);

        navItems.forEach(function (item) {
            item.classList.toggle("active", item.dataset.page === keyName);
        });

        refresh();

        try {
            history.replaceState(null, "", keyName === "dashboard" ? "renter_dashboard.html" : "#" + keyName);
        } catch (error) { /* address bar stays as it is */ }
    }

    function setSidebar(open) {
        if (!sidebar) return;
        sidebar.classList.toggle("closed", !open);
        if (hamburger) hamburger.setAttribute("aria-expanded", String(open));
    }

    navItems.forEach(function (item) {
        item.addEventListener("click", function (event) {
            event.preventDefault();

            const page = item.dataset.page;
            if (views[page]) {
                openView(page);
                setSidebar(false);
            }
        });
    });

    if (hamburger) {
        hamburger.addEventListener("click", function () {
            setSidebar(sidebar.classList.contains("closed"));
        });
    }

    const sidebarClose = byId("sidebarClose");
    if (sidebarClose) {
        sidebarClose.addEventListener("click", function () { setSidebar(false); });
    }

    /* -----------------------------------------------------
       LOGOUT
    ----------------------------------------------------- */

    function signOut() {
        if (window.ValcityAPI) {
            ValcityAPI.signOut("index.html");
            return;
        }

        try {
            ["isLoggedIn", "userRole", "username", "fullName", "userId", "tenantId"]
                .forEach(function (key) { sessionStorage.removeItem(key); });
        } catch (error) { /* nothing to clear */ }

        window.location.replace("index.html");
    }

    const logoutBtn = byId("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            if (typeof showMessage === "function") {
                showMessage("Log out", "Do you want to log out of the Renter Portal?", "warning", signOut, true);
            } else {
                signOut();
            }
        });
    }

    /* -----------------------------------------------------
       START, AND STAY CURRENT
    ----------------------------------------------------- */

    // renter_requests.js adds the application and maintenance pages through this.
    window.RenterPortal = {
        api: api,
        byId: byId,
        setText: setText,
        escapeText: escapeText,
        peso: peso,
        shortDate: shortDate,
        initialHash: window.location.hash.replace(/^#/, ""),
        mine: function () { return mine; },
        addView: function (name, definition) { views[name] = definition; },
        openView: openView
    };

    const initialHash = window.location.hash.replace(/^#/, "");
    openView(views[initialHash] ? initialHash : "dashboard");

    // Payments recorded at the office show up when the tab comes back into view,
    // and every minute while it is open.
    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) refresh();
    });

    setInterval(function () {
        if (!document.hidden) refresh();
    }, 60000);

})();
