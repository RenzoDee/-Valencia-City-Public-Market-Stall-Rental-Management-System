/* =========================================================
   VALENCIA CITY PUBLIC MARKET
   RENTER: APPLY FOR A STALL, MY APPLICATIONS, MAINTENANCE

   Runs only on renter_dashboard.html, after renter_dashboard.js.
   Everything shown is read from the server; the server decides
   what is allowed (these pages only ask).
========================================================= */

(function renterRequests() {

    "use strict";

    const portal = window.RenterPortal;
    if (!portal) return;

    const api = portal.api;
    const byId = portal.byId;
    const setText = portal.setText;
    const esc = portal.escapeText;
    const peso = portal.peso;
    const shortDate = portal.shortDate;

    function dateOf(stamp) {
        return shortDate(String(stamp || "").slice(0, 10));
    }

    function badge(status) {
        const shown = status === "Verified" ? "Under Review"
            : status === "Open" ? "Pending" : status === "In Progress" ? "Ongoing" : status === "Resolved" ? "Completed" : status;
        return `<span class="rb-badge rq-${esc(String(status).toLowerCase().replace(/[^a-z]/g, ""))}">${esc(shown)}</span>`;
    }

    const OPEN_STATUSES = ["Pending", "Verified", "Incomplete Requirements"];

    // Same list as the server (APPLICATION_DOCUMENTS): key, label, required.
    const DOC_TYPES = [
        ["application_form", "Application Form", true],
        ["government_id", "Valid Government ID", true],
        ["barangay_clearance", "Barangay Clearance", true],
        ["cedula", "Cedula", true],
        ["dti_sec_cda", "DTI / SEC / CDA Registration (as applicable)", false],
        ["bir_registration", "BIR Certificate of Registration (as applicable)", false],
        ["health_certificate", "Health Certificate (when applicable)", false],
        ["sanitary_permit", "Sanitary Permit (as applicable)", false],
        ["fire_safety", "Fire Safety Inspection Certificate (when required)", false],
        ["other", "Other Supporting Documents", false]
    ];

    const MAX_DOC_BYTES = 5 * 1024 * 1024;

    /** Why a chosen file cannot be sent, or "" when it is fine (the server checks again). */
    function fileProblem(file) {
        if (!file) return "";
        if (file.size > MAX_DOC_BYTES) return file.name + " is larger than 5 MB.";
        if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) return file.name + " must be a PDF, JPG or PNG file.";
        return "";
    }

    function say(title, text, type) {
        if (typeof showMessage === "function") showMessage(title, text, type || "warning");
    }

    function showError(id, message) {
        const box = byId(id);
        box.textContent = message || "";
        box.hidden = !message;
    }

    function dash(value) {
        return value ? esc(value) : "—";
    }

    /* -----------------------------------------------------
       APPLY FOR A STALL
    ----------------------------------------------------- */

    let chosen = null;           // the stall the form is open for
    let openApplication = null;  // the renter's unfinished application, if any

    function setNotice(title, text) {
        byId("raNotice").hidden = !title;
        setText("raNoticeTitle", title || "");
        setText("raNoticeText", text || "");
    }

    function renderDocInputs() {
        byId("raDocs").innerHTML = DOC_TYPES.map(function (d) {
            return `<div class="rq-doc">
                <span>${esc(d[1])} <span class="rb-muted">${d[2] ? "(required)" : "(optional)"}</span></span>
                <input type="file" data-doc="${esc(d[0])}" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" aria-label="${esc(d[1])}">
                <span></span>
            </div>`;
        }).join("");
    }

    function closeForm() {
        chosen = null;
        byId("raFormPanel").hidden = true;
        showError("raError", "");
        ["raMessage", "raBirthdate", "raAddress", "raBusinessName", "raBusinessType", "raProducts"].forEach(function (id) { byId(id).value = ""; });
        byId("raPreferredSection").value = "";
        renderDocInputs();
    }

    async function renderApply() {
        const body = byId("raBody");
        body.innerHTML = '<tr class="rb-no-bill"><td colspan="5">Loading...</td></tr>';

        const [stalls, apps] = await Promise.all([
            api.applications.availableStalls(byId("raSection").value),
            api.applications.mine()
        ]);

        const list = apps.ok ? apps.data : [];
        openApplication = list.find(function (a) { return OPEN_STATUSES.indexOf(a.status) !== -1; }) || null;
        const mine = portal.mine();
        const hasStall = !!(mine && mine.tenant && mine.tenant.stallNo);

        if (hasStall) {
            setNotice("You already have a stall", "Your stall is " + mine.tenant.stallNo + ". Contact the market office if you need another one.");
        } else if (openApplication) {
            setNotice("You have an open application",
                openApplication.code + " for stall " + openApplication.stallNo + " is " + (openApplication.status === "Verified" ? "under review" : openApplication.status.toLowerCase()) +
                ". Cancel it under My Applications if you want to apply for a different stall.");
        } else {
            setNotice("", "");
        }

        if (!stalls.ok) {
            body.innerHTML = `<tr class="rb-no-bill"><td colspan="5">${esc(stalls.message || "Stalls could not be loaded.")}</td></tr>`;
            return;
        }
        if (stalls.data.length === 0) {
            body.innerHTML = '<tr class="rb-no-bill"><td colspan="5">There are no available stalls in this section right now.</td></tr>';
            return;
        }

        const blocked = hasStall || !!openApplication;
        body.innerHTML = stalls.data.map(function (stall) {
            return `
                <tr>
                    <td>${esc(stall.stallNo)}</td>
                    <td>${esc(stall.section)}</td>
                    <td>${esc(peso(stall.monthlyRate))}</td>
                    <td>${dash(stall.notes)}</td>
                    <td>${blocked ? "" : `<button type="button" class="rq-btn rq-btn-small" data-apply="${esc(stall.id)}" data-stall="${esc(stall.stallNo)}">Apply</button>`}</td>
                </tr>`;
        }).join("");
    }

    byId("raBody").addEventListener("click", function (event) {
        const button = event.target.closest("[data-apply]");
        if (!button) return;
        chosen = { id: Number(button.dataset.apply), stallNo: button.dataset.stall };
        setText("raFormTitle", "Apply for stall " + chosen.stallNo);
        showError("raError", "");
        renderDocInputs();
        byId("raPreferredSection").value = "";
        byId("raFormPanel").hidden = false;
        byId("raFormPanel").scrollIntoView({ behavior: "smooth", block: "start" });
        byId("raBirthdate").focus();
    });

    byId("raSection").addEventListener("change", function () { closeForm(); renderApply(); });
    byId("raCancel").addEventListener("click", closeForm);

    byId("raForm").addEventListener("submit", async function (event) {
        event.preventDefault();
        if (!chosen) return;

        const submit = byId("raSubmit");
        if (submit.disabled) return;
        showError("raError", "");

        if (!byId("raBirthdate").value) {
            showError("raError", "Birthdate is required. Pick your birthdate from the calendar.");
            byId("raBirthdate").focus();
            return;
        }

        // Check the chosen files first so nothing is half-sent.
        const files = [];
        const inputs = byId("raDocs").querySelectorAll("input[type=file]");
        for (const input of inputs) {
            const file = input.files && input.files[0];
            const problem = fileProblem(file);
            if (problem) { showError("raError", problem); return; }
            if (file) files.push([input.dataset.doc, file]);
        }

        submit.disabled = true;
        const result = await api.applications.apply({
            stallId: chosen.id,
            birthdate: byId("raBirthdate").value,
            address: byId("raAddress").value.trim(),
            businessName: byId("raBusinessName").value.trim(),
            businessType: byId("raBusinessType").value.trim(),
            preferredSection: byId("raPreferredSection").value,
            productsToSell: byId("raProducts").value.trim(),
            message: byId("raMessage").value.trim()
        });

        if (!result.ok) {
            showError("raError", result.message || "Your application could not be sent.");
            if (result.code === "unavailable" || result.code === "open_application" || result.code === "already_assigned") {
                closeForm();
                renderApply();
            }
            return;
        }

        // The application exists now; send the chosen documents one by one.
        const failed = [];
        for (const [type, file] of files) {
            const up = await api.applications.uploadDocument(result.data.id, type, file);
            if (!up.ok) failed.push(file.name + ": " + (up.message || "not uploaded"));
        }
        submit.disabled = false;

        const code = result.data.code;
        closeForm();
        say(failed.length ? "Application sent, some files missing" : "Application sent",
            "Your application " + code + " was sent to the market office." +
            (failed.length ? " These files were not uploaded, add them under My Applications: " + failed.join("; ") : " You can follow it under My Applications."),
            failed.length ? "warning" : "success");
        renderApply();
    });

    /* -----------------------------------------------------
       MY APPLICATIONS
    ----------------------------------------------------- */

    async function renderApplications() {
        const body = byId("rmaBody");
        body.innerHTML = '<tr class="rb-no-bill"><td colspan="6">Loading...</td></tr>';

        const result = await api.applications.mine();
        if (!result.ok) {
            body.innerHTML = `<tr class="rb-no-bill"><td colspan="6">${esc(result.message || "Your applications could not be loaded.")}</td></tr>`;
            return;
        }
        if (result.data.length === 0) {
            body.innerHTML = '<tr class="rb-no-bill"><td colspan="6">You have not applied for a stall yet. Open Apply for a Stall to start.</td></tr>';
            return;
        }

        body.innerHTML = result.data.map(function (app) {
            const open = OPEN_STATUSES.indexOf(app.status) !== -1;
            return `
                <tr>
                    <td>${esc(app.code)}</td>
                    <td>${esc(app.stallNo)} <span class="rb-muted">(${esc(app.section)})</span></td>
                    <td>${esc(dateOf(app.createdAt))}</td>
                    <td>${badge(app.status)}</td>
                    <td>${dash(app.reviewNote)}</td>
                    <td>${open ? `<button type="button" class="rq-btn rq-btn-small" data-docs-app="${esc(app.id)}">Documents (${esc(app.documentCount)})</button> <button type="button" class="rq-btn rq-btn-small rq-btn-plain" data-cancel-app="${esc(app.id)}">Cancel</button>` : ""}</td>
                </tr>`;
        }).join("");
    }

    byId("rmaBody").addEventListener("click", function (event) {
        const docsButton = event.target.closest("[data-docs-app]");
        if (docsButton) { openDocs(Number(docsButton.dataset.docsApp)); return; }
        const button = event.target.closest("[data-cancel-app]");
        if (!button) return;
        const id = Number(button.dataset.cancelApp);
        showMessage("Cancel application", "Do you want to cancel this application?", "warning", async function () {
            const result = await api.applications.cancel(id);
            if (!result.ok) say("Not cancelled", result.message || "The application could not be cancelled.", "error");
            renderApplications();
        }, true);
    });

    /* -----------------------------------------------------
       DOCUMENTS OF AN APPLICATION (add, replace, remove)
    ----------------------------------------------------- */

    let docsAppId = null;

    function docsError(message) {
        const box = byId("rmaDocsError");
        box.textContent = message || "";
        box.hidden = !message;
    }

    async function openDocs(id) {
        docsAppId = id;
        const result = await api.applications.get(id);
        if (!result.ok) {
            say("Not loaded", result.message || "The documents could not be loaded.", "error");
            return;
        }
        const app = result.data;
        docsError("");
        setText("rmaDocsTitle", "Documents for " + app.code);
        const requests = app.remarks.filter(function (r) { return r.kind === "Request"; });
        setText("rmaDocsNote", app.status === "Incomplete Requirements" && requests.length
            ? "The market office asked for more documents. " + requests[0].text
            : "Upload each document as a PDF, JPG or PNG (5 MB at most). A new file replaces the old one of the same type.");
        byId("rmaResubmit").hidden = app.status !== "Incomplete Requirements";

        byId("rmaDocs").innerHTML = app.documentTypes.map(function (t) {
            const have = app.documents.filter(function (d) { return d.type === t.type; });
            const state = have.length
                ? have.map(function (d) {
                    return `<a href="${esc(api.applications.documentUrl(app.id, d.id))}" target="_blank" rel="noopener">${esc(d.fileName)}</a>` +
                        (d.verified ? " <strong>verified</strong>" : ` <button type="button" class="rq-btn rq-btn-small rq-btn-plain" data-doc-remove="${esc(d.id)}">Remove</button>`);
                }).join("<br>")
                : "Not uploaded";
            return `<div class="rq-doc">
                <span>${esc(t.label)} <span class="rb-muted">${t.required ? "(required)" : "(optional)"}</span></span>
                <span class="rq-doc-state ${have.length ? "rq-doc-ok" : ""}">${state}</span>
                <input type="file" data-doc-up="${esc(t.type)}" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" aria-label="Upload ${esc(t.label)}">
            </div>`;
        }).join("");
        byId("rmaDocsPanel").hidden = false;
        byId("rmaDocsPanel").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    byId("rmaDocs").addEventListener("change", async function (event) {
        const input = event.target.closest("[data-doc-up]");
        if (!input || !input.files[0] || docsAppId === null) return;
        const problem = fileProblem(input.files[0]);
        if (problem) { docsError(problem); input.value = ""; return; }
        docsError("");
        input.disabled = true;
        const result = await api.applications.uploadDocument(docsAppId, input.dataset.docUp, input.files[0]);
        if (!result.ok) docsError(result.message || "The file could not be uploaded.");
        await openDocs(docsAppId);
        renderApplications();
    });

    byId("rmaDocs").addEventListener("click", async function (event) {
        const button = event.target.closest("[data-doc-remove]");
        if (!button || docsAppId === null) return;
        const result = await api.applications.removeDocument(docsAppId, Number(button.dataset.docRemove));
        if (!result.ok) docsError(result.message || "The file could not be removed.");
        await openDocs(docsAppId);
        renderApplications();
    });

    byId("rmaResubmit").addEventListener("click", async function () {
        if (docsAppId === null) return;
        const result = await api.applications.resubmit(docsAppId);
        if (!result.ok) { docsError(result.message || "It could not be sent."); return; }
        byId("rmaDocsPanel").hidden = true;
        docsAppId = null;
        say("Sent", "The market office will review your documents again.", "success");
        renderApplications();
    });

    byId("rmaDocsClose").addEventListener("click", function () {
        byId("rmaDocsPanel").hidden = true;
        docsAppId = null;
    });

    /* -----------------------------------------------------
       MAINTENANCE
    ----------------------------------------------------- */

    async function renderMaintenance() {
        const body = byId("rmBody");
        body.innerHTML = '<tr class="rb-no-bill"><td colspan="7">Loading...</td></tr>';

        const mine = portal.mine();
        const stallNo = mine && mine.tenant ? mine.tenant.stallNo : null;
        byId("rmNotice").hidden = !!stallNo;
        byId("rmFormPanel").hidden = !stallNo;
        setText("rmStallLine", stallNo ? "Stall " + stallNo : "");

        const result = await api.maintenance.mine();
        if (!result.ok) {
            body.innerHTML = `<tr class="rb-no-bill"><td colspan="7">${esc(result.message || "Your requests could not be loaded.")}</td></tr>`;
            return;
        }
        if (result.data.length === 0) {
            body.innerHTML = '<tr class="rb-no-bill"><td colspan="7">You have not sent any maintenance requests.</td></tr>';
            return;
        }

        body.innerHTML = result.data.map(function (req) {
            return `
                <tr>
                    <td>${esc(req.code)}</td>
                    <td><strong>${esc(req.category)}</strong><br><span class="rb-muted">${esc(req.description)}</span></td>
                    <td>${esc(req.priority)}</td>
                    <td>${esc(dateOf(req.createdAt))}</td>
                    <td>${badge(req.status)}</td>
                    <td>${dash(req.staffNote)}</td>
                    <td>${req.status === "Open" ? `<button type="button" class="rq-btn rq-btn-small rq-btn-plain" data-cancel-req="${esc(req.id)}">Cancel</button>` : ""}</td>
                </tr>`;
        }).join("");
    }

    byId("rmBody").addEventListener("click", function (event) {
        const button = event.target.closest("[data-cancel-req]");
        if (!button) return;
        const id = Number(button.dataset.cancelReq);
        showMessage("Cancel request", "Do you want to cancel this request?", "warning", async function () {
            const result = await api.maintenance.cancel(id);
            if (!result.ok) say("Not cancelled", result.message || "The request could not be cancelled.", "error");
            renderMaintenance();
        }, true);
    });

    byId("rmForm").addEventListener("submit", async function (event) {
        event.preventDefault();

        const submit = byId("rmSubmit");
        if (submit.disabled) return;
        submit.disabled = true;
        showError("rmError", "");

        const result = await api.maintenance.create({
            category: byId("rmCategory").value,
            priority: byId("rmPriority").value,
            description: byId("rmDescription").value.trim()
        });
        submit.disabled = false;

        if (!result.ok) {
            showError("rmError", result.message || "Your request could not be sent.");
            return;
        }

        byId("rmDescription").value = "";
        say("Request sent", "Your request " + result.data.code + " was sent. The market office will update its status here.", "success");
        renderMaintenance();
    });

    /* -----------------------------------------------------
       REGISTER THE PAGES
    ----------------------------------------------------- */

    portal.addView("apply", { element: byId("viewApply"), title: "Apply for a Stall", render: renderApply });
    portal.addView("applications", { element: byId("viewApplications"), title: "My Applications", render: renderApplications });
    portal.addView("maintenance", { element: byId("viewMaintenance"), title: "Maintenance Requests", render: renderMaintenance });

    // renter_dashboard.js opened the page before these existed: open the one in the address bar.
    const hash = portal.initialHash;
    if (hash === "apply" || hash === "applications" || hash === "maintenance") {
        portal.openView(hash);
    }

})();
