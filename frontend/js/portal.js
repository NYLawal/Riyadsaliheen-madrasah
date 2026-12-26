(() => {
  "use strict";

  const API_BASE_URL = window.APP_CONFIG.apiBaseUrl;
  const TOKEN_KEY = "riyad_access_token";
  const USER_KEY = "riyad_user";

  const workspaceList = document.getElementById("workspace-list");
  const userNameElement = document.getElementById("user-name");
  const logoutButton = document.getElementById("logout-btn");
  const refreshButton = document.getElementById("refresh-profile-btn");
  const assignmentList = document.getElementById("assignment-list");

  const centralSection = document.getElementById("central-administration");
  const centralMessage = document.getElementById("central-access-message");
  const centralWorkspace = document.getElementById("central-workspace");

  const programmeForm = document.getElementById("programme-form");
  const programmeFormHeading = document.getElementById("programme-form-heading");
  const programmeSaveButton = document.getElementById("programme-save");
  const programmeCancelEdit = document.getElementById("programme-cancel-edit");
  const programmeTableBody = document.getElementById("programme-table-body");
  const programmeSearch = document.getElementById("programme-search");
  const programmeRefresh = document.getElementById("programme-refresh");

  const programmeStats = {
    total: document.getElementById("programme-total"),
    active: document.getElementById("programme-active"),
    suspended: document.getElementById("programme-suspended"),
    archived: document.getElementById("programme-archived")
  };

  let centralProgrammes = [];
  let editingProgrammeId = "";

  const accountFields = {
    name: document.getElementById("account-full-name"),
    username: document.getElementById("account-username"),
    email: document.getElementById("account-email"),
    status: document.getElementById("account-status"),
    count: document.getElementById("assignment-count"),
    refreshed: document.getElementById("profile-refresh-time")
  };

  let isLoading = false;

  document.getElementById("copyright-year").textContent =
    new Date().getFullYear();

  const roleDetails = {
    superadmin: {
      title: "System Super Administrator",
      icon: "★",
      description: "Central system administration and oversight."
    },
    central_admin: {
      title: "Central Administration",
      icon: "◆",
      description: "Centrally authorised school administration."
    },
    bursar: {
      title: "Bursary",
      icon: "₦",
      description: "Centrally assigned financial administration access."
    },
    programme_admin: {
      title: "Programme Administration",
      icon: "▦",
      description: "Administration within an assigned programme."
    },
    teacher: {
      title: "Teaching Workspace",
      icon: "✎",
      description: "Teaching access within assigned classes, sections or subjects."
    },
    parent: {
      title: "Parent Workspace",
      icon: "♧",
      description: "Parent access within the assigned programme."
    },
    student: {
      title: "Student Workspace",
      icon: "✦",
      description: "Student access within the assigned programme."
    },
    cms_editor: {
      title: "Content Management",
      icon: "▤",
      description: "Centrally assigned school content management access."
    }
  };

  const scopeLabels = {
    central: "Central access",
    programme: "Programme access",
    section: "Section access",
    class: "Class access",
    subject: "Subject access"
  };

  function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  function redirectToLogin() {
    clearSession();
    window.location.replace("./login.html");
  }

  function getPersonName(person, account) {
    const name = person?.name;

    return (
      (typeof name === "string" && name) ||
      name?.preferred ||
      name?.english ||
      name?.arabic ||
      account?.username ||
      account?.email ||
      "User"
    );
  }

  function getDisplayName(value) {
    if (!value) return "";

    if (typeof value === "object") {
      return value.name || value.title || value.label || "";
    }

    // Never expose raw database IDs as organisational names.
    return "";
  }

  function getScopeLabel(assignment) {
    return scopeLabels[assignment.scope] || "Assigned access";
  }

  function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
  }

  function formatDate(value) {
    if (!value) return "Not specified";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not specified";

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function renderAccount(profile, displayName) {
    const account = profile.account || {};

    userNameElement.textContent = displayName;
    accountFields.name.textContent = displayName;
    accountFields.username.textContent = account.username || "Not provided";
    accountFields.email.textContent = account.email || "Not provided";
    accountFields.status.textContent = account.status || "Not provided";

    const assignments = getUniqueAssignments(profile.assignments);
    accountFields.count.textContent = assignments.length;

    accountFields.refreshed.textContent =
      new Date().toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short"
      });

    renderAssignmentRegister(assignments);
  }

  function getUniqueAssignments(assignments) {
    const unique = new Map();

    assignments.forEach((assignment) => {
      if (!assignment || !roleDetails[assignment.role]) return;

      const key = [
        assignment.id || "",
        assignment.role,
        assignment.scope,
        assignment.programme?._id || assignment.programme || "",
        assignment.section?._id || assignment.section || "",
        assignment.class?._id || assignment.class || "",
        assignment.subject?._id || assignment.subject || ""
      ].join("|");

      if (!unique.has(key)) unique.set(key, assignment);
    });

    return Array.from(unique.values());
  }

  function renderAssignmentRegister(assignments) {
    assignmentList.replaceChildren();

    if (!assignments.length) {
      assignmentList.appendChild(
        createElement(
          "div",
          "assignment-empty",
          "No active role assignments are currently linked to this account."
        )
      );
      return;
    }

    assignments.forEach((assignment) => {
      const details = roleDetails[assignment.role];
      const card = createElement("article", "assignment-card");

      card.appendChild(
        createElement("h3", "", details.title)
      );

      card.appendChild(
        createElement(
          "span",
          "assignment-scope",
          getScopeLabel(assignment)
        )
      );

      const organisationalDetails = [
        ["Programme", assignment.programme],
        ["Section", assignment.section],
        ["Class", assignment.class],
        ["Subject", assignment.subject]
      ];

      organisationalDetails.forEach(([label, value]) => {
        if (!value) return;

        const displayValue = getDisplayName(value);

        card.appendChild(
          createElement(
            "p",
            "",
            `${label}: ${displayValue || "Assigned reference"}`
          )
        );
      });

      card.appendChild(
        createElement(
          "p",
          "",
          `Effective from: ${formatDate(assignment.effectiveFrom)}`
        )
      );

      card.appendChild(
        createElement(
          "p",
          "",
          `Effective until: ${formatDate(assignment.effectiveUntil)}`
        )
      );

      assignmentList.appendChild(card);
    });
  }

  function renderWorkspace(assignment) {
    const details = roleDetails[assignment.role];
    if (!details) return null;

    const card = createElement("article", "workspace-card");
    const icon = createElement("div", "workspace-icon", details.icon);
    const title = createElement("h3", "", details.title);
    const description = createElement("p", "", details.description);
    const metadata = createElement("div", "workspace-meta");

    metadata.appendChild(
      createElement("span", "workspace-tag", getScopeLabel(assignment))
    );

    [
      getDisplayName(assignment.programme),
      getDisplayName(assignment.section),
      getDisplayName(assignment.class),
      getDisplayName(assignment.subject)
    ].filter(Boolean).forEach((label) => {
      metadata.appendChild(
        createElement("span", "workspace-tag", label)
      );
    });

    card.append(icon, title, description, metadata);

    return card;
  }

  function renderWorkspaces(assignments) {
    workspaceList.replaceChildren();

    const validAssignments = getUniqueAssignments(assignments);

    if (!validAssignments.length) {
      const empty = createElement("div", "portal-empty");

      empty.append(
        createElement("h3", "", "No active workspace assigned"),
        createElement(
          "p",
          "",
          "Your account is authenticated, but no active workspace assignment is currently available. Please contact the school administration if you believe this is incorrect."
        )
      );

      workspaceList.appendChild(empty);
      return;
    }

    validAssignments.forEach((assignment) => {
      const card = renderWorkspace(assignment);
      if (card) workspaceList.appendChild(card);
    });
  }

  function renderError(message) {
    workspaceList.replaceChildren();

    const error = createElement("div", "portal-error");

    error.append(
      createElement("h3", "", "Unable to load your workspace"),
      createElement("p", "", message)
    );

    const retryButton = createElement(
      "button",
      "btn portal-logout mt-3",
      "Try Again"
    );

    retryButton.type = "button";
    retryButton.addEventListener("click", loadCurrentUser);

    error.appendChild(retryButton);
    workspaceList.appendChild(error);
  }


  // -------------------------------------------------------
  // Academic Management
  // -------------------------------------------------------

  const academicSection = document.getElementById("academic-management");
  const academicMessage = document.getElementById("academic-access-message");
  const academicWorkspace = document.getElementById("academic-workspace");
  const programmeSelect = document.getElementById("academic-programme-select");
  const sessionForm = document.getElementById("academic-session-form");
  const sessionList = document.getElementById("academic-session-list");
  const createSessionButton = document.getElementById("academic-create-session");
  const refreshSessionsButton = document.getElementById("academic-refresh-sessions");

  let manageableProgrammes = [];
  let selectedProgrammeId = "";
  let programmeSections = [];
  let programmeClasses = [];
  let selectedSectionId = "";
  let editingSectionId = "";
  let editingClassId = "";

  const sectionForm = document.getElementById("section-form");
  const sectionList = document.getElementById("section-list");
  const sectionSave = document.getElementById("section-save");
  const sectionCancel = document.getElementById("section-cancel");
  const classManagement = document.getElementById("class-management");
  const classForm = document.getElementById("class-form");
  const classList = document.getElementById("class-list");
  const classSave = document.getElementById("class-save");
  const classCancel = document.getElementById("class-cancel");

  function escapeAcademicText(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function academicName(value) {
    if (typeof value === "string") return value;
    if (!value || typeof value !== "object") return "";
    return value.english || value.preferred || value.arabic || "";
  }

  function responsePayload(response) {
    return response?.data?.data ?? response?.data ?? {};
  }

  function extractArray(payload, possibleKeys) {
    if (Array.isArray(payload)) return payload;

    for (const key of possibleKeys) {
      if (Array.isArray(payload?.[key])) return payload[key];
    }

    return [];
  }

  function isAcademicManager(assignments) {
    return assignments.some((assignment) => {
      if (
        ["superadmin", "central_admin"].includes(assignment.role) &&
        assignment.scope === "central"
      ) {
        return true;
      }

      return assignment.role === "programme_admin" &&
        assignment.scope === "programme" &&
        Boolean(assignment.programme);
    });
  }

  function showAcademicMessage(message, type = "info") {
    if (!academicMessage) return;

    academicMessage.textContent = message;
    academicMessage.className = `academic-message academic-message-${type}`;
    academicMessage.hidden = false;
  }

  function academicErrorMessage(error) {
    return error.response?.data?.message ||
      error.message ||
      "An unexpected error occurred. Please try again.";
  }

  function handleAcademicAuthError(error) {
    if (error.response?.status === 401) {
      redirectToLogin();
      return true;
    }
    return false;
  }

  async function academicRequest(method, url, data) {
    const token = sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      redirectToLogin();
      throw new Error("Your session has expired. Please sign in again.");
    }

    return axios({
      method,
      url: `${API_BASE_URL}${url}`,
      data,
      headers: { Authorization: `Bearer ${token}` }
    });
  }

  function isCentralAdministrator(assignments = []) {
    return assignments.some((assignment) =>
      ["superadmin", "central_admin"].includes(assignment.role) &&
      assignment.scope === "central"
    );
  }

  function showCentralMessage(message, type = "info") {
    if (!centralMessage) return;

    centralMessage.textContent = message;
    centralMessage.className = `academic-message academic-message-${type}`;
    centralMessage.hidden = false;
  }

  function centralErrorMessage(error) {
    return error.response?.data?.message ||
      error.message ||
      "An unexpected error occurred. Please try again.";
  }

  function centralProgrammeName(name) {
    return academicName(name) || "Unnamed programme";
  }

  function updateProgrammeStatistics(programmes) {
    programmeStats.total.textContent = programmes.length;
    programmeStats.active.textContent =
      programmes.filter((item) => item.status === "active").length;
    programmeStats.suspended.textContent =
      programmes.filter((item) => item.status === "suspended").length;
    programmeStats.archived.textContent =
      programmes.filter((item) => item.status === "archived").length;
  }

  function renderCentralProgrammes() {
    const search = programmeSearch.value.trim().toLowerCase();

    const filtered = centralProgrammes.filter((programme) => {
      const name = centralProgrammeName(programme.name).toLowerCase();
      const arabic = programme.name?.arabic || "";
      const code = (programme.code || "").toLowerCase();

      return !search ||
        name.includes(search) ||
        arabic.includes(search) ||
        code.includes(search);
    });

    programmeTableBody.replaceChildren();

    if (!filtered.length) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 4;
      cell.className = "programme-table-empty";
      cell.textContent = centralProgrammes.length
        ? "No programmes match your search."
        : "No programmes have been registered yet.";
      row.appendChild(cell);
      programmeTableBody.appendChild(row);
      return;
    }

    filtered.forEach((programme) => {
      const row = document.createElement("tr");
      const codeCell = document.createElement("td");
      const nameCell = document.createElement("td");
      const statusCell = document.createElement("td");
      const actionsCell = document.createElement("td");

      codeCell.textContent = programme.code || "—";

      const englishName = document.createElement("strong");
      englishName.textContent = centralProgrammeName(programme.name);
      nameCell.appendChild(englishName);

      if (programme.name?.arabic) {
        const arabicName = document.createElement("small");
        arabicName.className = "programme-arabic-name";
        arabicName.dir = "rtl";
        arabicName.textContent = programme.name.arabic;
        nameCell.appendChild(arabicName);
      }

      const status = document.createElement("span");
      status.className = `programme-status programme-status-${programme.status}`;
      status.textContent = programme.status || "unknown";
      statusCell.appendChild(status);

      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "programme-action programme-edit";
      editButton.dataset.action = "edit";
      editButton.dataset.id = programme._id || programme.id;
      editButton.textContent = "Edit";

      const statusSelect = document.createElement("select");
      statusSelect.className = "form-select programme-status-select";
      statusSelect.dataset.action = "status";
      statusSelect.dataset.id = programme._id || programme.id;
      statusSelect.setAttribute("aria-label", `Change status for ${programme.code}`);

      ["active", "suspended", "archived"].forEach((value) => {
        const option = new Option(
          value.charAt(0).toUpperCase() + value.slice(1),
          value
        );
        option.selected = value === programme.status;
        statusSelect.add(option);
      });

      const actions = document.createElement("div");
      actions.className = "programme-actions";
      actions.append(editButton, statusSelect);
      actionsCell.appendChild(actions);
      row.append(codeCell, nameCell, statusCell, actionsCell);
      programmeTableBody.appendChild(row);
    });
  }

  async function loadCentralProgrammes() {
    centralWorkspace.hidden = true;
    showCentralMessage("Loading the programme register...");

    try {
      const response = await academicRequest(
        "get",
        "/academics/programmes"
      );

      const payload = responsePayload(response);
      centralProgrammes = extractArray(payload, [
        "programmes",
        "items",
        "results"
      ]);

      updateProgrammeStatistics(centralProgrammes);
      renderCentralProgrammes();

      centralWorkspace.hidden = false;
      showCentralMessage(
        `${centralProgrammes.length} programme(s) loaded.`,
        "success"
      );
    } catch (error) {
      if (handleAcademicAuthError(error)) return;

      console.error("Central programme loading error:", error);
      showCentralMessage(centralErrorMessage(error), "error");
    }
  }

  async function loadCentralAdministration(assignments) {
    if (!centralSection) return;

    if (!isCentralAdministrator(assignments)) {
      centralSection.hidden = true;
      return;
    }

    centralSection.hidden = false;
    await loadCentralProgrammes();
  }

  function resetProgrammeForm() {
    programmeForm.reset();
    editingProgrammeId = "";
    programmeFormHeading.textContent = "Register a Programme";
    programmeSaveButton.textContent = "Create Programme";
    programmeCancelEdit.hidden = true;

    document.getElementById("programme-code").disabled = false;
  }

  function beginProgrammeEdit(programme) {
    editingProgrammeId = programme._id || programme.id;

    document.getElementById("programme-code").value =
      programme.code || "";
    document.getElementById("programme-code").disabled = false;

    document.getElementById("programme-name-en").value =
      programme.name?.english || "";
    document.getElementById("programme-name-ar").value =
      programme.name?.arabic || "";
    programmeFormHeading.textContent = `Edit ${programme.code}`;
    programmeSaveButton.textContent = "Save Changes";
    programmeCancelEdit.hidden = false;

    programmeForm.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  async function saveProgramme(event) {
    event.preventDefault();
    const wasEditing = Boolean(editingProgrammeId);

    const name = {
      english: document.getElementById("programme-name-en").value.trim(),
      arabic: document.getElementById("programme-name-ar").value.trim()
    };

    if (!name.english && !name.arabic) {
      await Swal.fire({
        icon: "warning",
        title: "Programme name required",
        text: "Enter an English or Arabic programme name.",
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    const data = { name };

    data.code = document
      .getElementById("programme-code")
      .value.trim()
      .toUpperCase();

    programmeSaveButton.disabled = true;
    programmeSaveButton.textContent = "Saving...";

    try {
      if (editingProgrammeId) {
        await academicRequest(
          "patch",
          `/academics/programmes/${encodeURIComponent(editingProgrammeId)}`,
          data
        );
      } else {
        await academicRequest("post", "/academics/programmes", data);
      }

      resetProgrammeForm();

      await Swal.fire({
        icon: "success",
        title: wasEditing ? "Programme updated" : "Programme created",
        text: "The programme register has been updated.",
        confirmButtonColor: "#255b3d"
      });

      await loadCentralProgrammes();
    } catch (error) {
      if (handleAcademicAuthError(error)) return;

      console.error("Programme save error:", error);

      await Swal.fire({
        icon: "error",
        title: "Unable to save programme",
        text: centralErrorMessage(error),
        confirmButtonColor: "#255b3d"
      });
    } finally {
      programmeSaveButton.disabled = false;
      programmeSaveButton.textContent = editingProgrammeId
        ? "Save Changes"
        : "Create Programme";
    }
  }

  async function changeProgrammeStatus(programmeId, newStatus) {
    const programme = centralProgrammes.find(
      (item) => (item._id || item.id) === programmeId
    );

    if (!programme || programme.status === newStatus) return;

    const result = await Swal.fire({
      icon: "warning",
      title: "Change programme status?",
      text: `${programme.code} will be marked as ${newStatus}.`,
      showCancelButton: true,
      confirmButtonText: "Confirm Change",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#255b3d"
    });

    if (!result.isConfirmed) {
      renderCentralProgrammes();
      return;
    }

    try {
      await academicRequest(
        "patch",
        `/academics/programmes/${encodeURIComponent(programmeId)}/status`,
        { status: newStatus }
      );

      await Swal.fire({
        icon: "success",
        title: "Status updated",
        text: `${programme.code} is now ${newStatus}.`,
        confirmButtonColor: "#255b3d"
      });

      await loadCentralProgrammes();
    } catch (error) {
      if (handleAcademicAuthError(error)) return;

      console.error("Programme status update error:", error);

      await Swal.fire({
        icon: "error",
        title: "Status change failed",
        text: centralErrorMessage(error),
        confirmButtonColor: "#255b3d"
      });

      renderCentralProgrammes();
    }
  }

  function renderProgrammeOptions(programmes) {
    programmeSelect.replaceChildren();

    if (!programmes.length) {
      programmeSelect.add(new Option("No manageable programmes available", ""));
      programmeSelect.disabled = true;
      return;
    }

    programmeSelect.disabled = false;
    programmeSelect.add(new Option("Choose a programme...", ""));

    programmes.forEach((programme) => {
      const id = programme._id || programme.id;
      if (!id) return;

      const name = academicName(programme.name) || "Unnamed programme";
      const label = programme.code ? `${programme.code} — ${name}` : name;

      programmeSelect.add(new Option(label, id));
    });
  }

  async function loadAcademicManagement(assignments) {
    if (!academicSection) return;

    if (!isAcademicManager(assignments)) {
      academicSection.hidden = true;
      return;
    }

    academicSection.hidden = false;
    academicWorkspace.hidden = true;
    showAcademicMessage("Loading programmes you are authorised to manage...");

    try {
      const response = await academicRequest(
        "get",
        "/academics/programmes/manageable"
      );

      const payload = responsePayload(response);
      manageableProgrammes = extractArray(payload, [
        "programmes",
        "items",
        "results"
      ]);

      renderProgrammeOptions(manageableProgrammes);
      academicWorkspace.hidden = false;

      if (!manageableProgrammes.length) {
        showAcademicMessage(
          "Your account has a management assignment, but no active manageable programmes were returned.",
          "warning"
        );
        sessionList.replaceChildren();
        return;
      }

      showAcademicMessage(
        `${manageableProgrammes.length} manageable programme(s) loaded.`,
        "success"
      );

      // Do not silently choose a programme when a user manages several.
      if (manageableProgrammes.length === 1) {
        programmeSelect.value =
          manageableProgrammes[0]._id || manageableProgrammes[0].id;
        selectedProgrammeId = programmeSelect.value;
        await Promise.all([loadAcademicSessions(), loadProgrammeSections()]);
      } else {
        selectedProgrammeId = "";
        sessionList.innerHTML =
          '<div class="portal-empty"><h3>Select a programme</h3><p>Choose one of your manageable programmes above to view its academic sessions.</p></div>';
      }
    } catch (error) {
      if (handleAcademicAuthError(error)) return;

      console.error("Academic programme loading error:", error);

      const message = error.response?.status === 403
        ? "Access denied. Your current assignments do not permit programme management."
        : academicErrorMessage(error);

      showAcademicMessage(message, "error");
      academicWorkspace.hidden = true;
    }
  }

  function formatAcademicDate(value) {
    if (!value) return "Not set";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Not set";

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function dateInputValue(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toISOString().slice(0, 10);
  }

  function renderTerm(term, programmeId) {
    const termName = academicName(term.name) || `Term ${term.termNumber}`;
    const arabicName = term.name?.arabic || "";
    const card = document.createElement("article");
    card.className = "academic-term-card";

    const heading = document.createElement("div");
    heading.className = "academic-term-heading";

    const title = document.createElement("div");
    const name = document.createElement("h4");
    name.textContent = termName;
    title.appendChild(name);

    if (arabicName) {
      const arabic = document.createElement("span");
      arabic.className = "academic-arabic-name";
      arabic.lang = "ar";
      arabic.dir = "rtl";
      arabic.textContent = arabicName;
      title.appendChild(arabic);
    }

    const status = document.createElement("span");
    status.className = "academic-status";
    status.textContent = term.status || "planned";
    heading.append(title, status);

    const form = document.createElement("form");
    form.className = "academic-term-form";
    form.dataset.termId = term._id || term.id || "";
    form.dataset.programmeId = programmeId;

    const fields = [
      ["startDate", "Term start date", term.startDate],
      ["endDate", "Term end date", term.endDate],
      ["resumptionDate", "Resumption date", term.resumptionDate]
    ];

    const grid = document.createElement("div");
    grid.className = "academic-form-grid academic-term-grid";

    fields.forEach(([field, labelText, value]) => {
      const wrapper = document.createElement("div");
      const label = document.createElement("label");
      const input = document.createElement("input");

      label.textContent = labelText;
      input.type = "date";
      input.name = field;
      input.className = "form-control";
      input.value = dateInputValue(value);

      wrapper.append(label, input);
      grid.appendChild(wrapper);
    });

    const statusWrapper = document.createElement("div");
    const statusLabel = document.createElement("label");
    const statusSelect = document.createElement("select");

    statusLabel.textContent = "Term status";
    statusSelect.name = "status";
    statusSelect.className = "form-select";

    ["planned", "active", "completed", "archived"].forEach((value) => {
      const option = new Option(
        value.charAt(0).toUpperCase() + value.slice(1),
        value
      );
      option.selected = (term.status || "planned") === value;
      statusSelect.add(option);
    });

    statusWrapper.append(statusLabel, statusSelect);
    grid.appendChild(statusWrapper);

    const actions = document.createElement("div");
    actions.className = "academic-term-actions";

    const save = document.createElement("button");
    save.type = "submit";
    save.className = "btn academic-primary";
    save.textContent = "Save Term Changes";

    const dates = document.createElement("p");
    dates.className = "academic-help academic-term-current-dates";
    dates.textContent =
      `Current dates: ${formatAcademicDate(term.startDate)} – ${formatAcademicDate(term.endDate)}. Resumption: ${formatAcademicDate(term.resumptionDate)}.`;

    actions.appendChild(save);
    form.append(grid, dates, actions);
    card.append(heading, form);

    return card;
  }

  function renderAcademicSessions(sessions, programmeId) {
    sessionList.replaceChildren();

    if (!sessions.length) {
      sessionList.appendChild(
        createElement(
          "div",
          "portal-empty",
          "No academic sessions have been created for this programme yet."
        )
      );
      return;
    }

    sessions.forEach((session) => {
      const card = document.createElement("article");
      card.className = "academic-session-card";

      const heading = document.createElement("div");
      heading.className = "academic-session-card-heading";

      const title = document.createElement("h3");
      title.textContent = session.name || "Unnamed academic session";

      const status = document.createElement("span");
      status.className = "academic-status";
      status.textContent = session.status || "planned";

      heading.append(title, status);

      const dates = document.createElement("p");
      dates.className = "academic-help";
      dates.textContent =
        `Session period: ${formatAcademicDate(session.startDate)} – ${formatAcademicDate(session.endDate)}`;

      const termsHeading = document.createElement("h4");
      termsHeading.className = "academic-terms-title";
      termsHeading.textContent = "Terms";

      const terms = document.createElement("div");
      terms.className = "academic-term-list";

      (Array.isArray(session.terms) ? session.terms : []).forEach((term) => {
        terms.appendChild(renderTerm(term, programmeId));
      });

      if (!session.terms?.length) {
        terms.appendChild(
          createElement(
            "div",
            "portal-empty",
            "No terms were returned for this session."
          )
        );
      }

      card.append(heading, dates, termsHeading, terms);
      sessionList.appendChild(card);
    });
  }

  async function loadAcademicSessions() {
    const programmeId = selectedProgrammeId;

    if (!programmeId) {
      sessionList.innerHTML =
        '<div class="portal-empty">Choose a programme to view its sessions.</div>';
      return;
    }

    sessionList.innerHTML =
      '<div class="portal-loading"><span class="portal-spinner"></span> Loading academic sessions...</div>';

    try {
      const response = await academicRequest(
        "get",
        `/academics/sessions/programme/${encodeURIComponent(programmeId)}`
      );

      const payload = responsePayload(response);
      const sessions = extractArray(payload, [
        "sessions",
        "items",
        "results"
      ]);

      renderAcademicSessions(sessions, programmeId);
    } catch (error) {
      if (handleAcademicAuthError(error)) return;

      console.error("Academic session loading error:", error);

      const message = error.response?.status === 403
        ? "Access denied. You are not authorised to manage sessions for this programme."
        : academicErrorMessage(error);

      sessionList.replaceChildren(
        createElement("div", "portal-error", message)
      );
    }
  }

  programmeSelect?.addEventListener("change", async () => {
    selectedProgrammeId = programmeSelect.value;
    await Promise.all([loadAcademicSessions(), loadProgrammeSections()]);
  });

  sessionForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!selectedProgrammeId) {
      await Swal.fire({
        icon: "info",
        title: "Select a programme",
        text: "Choose the programme for this academic session first.",
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    const formData = new FormData(sessionForm);
    const name = String(formData.get("name") || "").trim();
    const startDate = formData.get("startDate") || "";
    const endDate = formData.get("endDate") || "";

    if (!name) return;

    if (Boolean(startDate) !== Boolean(endDate)) {
      await Swal.fire({
        icon: "warning",
        title: "Incomplete session dates",
        text: "Enter both the session start date and end date, or leave both blank.",
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    if (startDate && endDate && endDate <= startDate) {
      await Swal.fire({
        icon: "warning",
        title: "Check the session dates",
        text: "The session end date must be later than its start date.",
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    createSessionButton.disabled = true;
    createSessionButton.textContent = "Creating...";

    try {
      await academicRequest("post", "/academics/sessions", {
        programmeId: selectedProgrammeId,
        name,
        startDate: startDate || null,
        endDate: endDate || null
      });

      sessionForm.reset();

      await Swal.fire({
        icon: "success",
        title: "Academic session created",
        text: "The session and its three planned terms have been created.",
        confirmButtonColor: "#255b3d"
      });

      await loadAcademicSessions();
    } catch (error) {
      if (handleAcademicAuthError(error)) return;

      console.error("Academic session creation error:", error);

      await Swal.fire({
        icon: error.response?.status === 403 ? "error" : "warning",
        title: error.response?.status === 403 ? "Access denied" : "Could not create session",
        text: academicErrorMessage(error),
        confirmButtonColor: "#255b3d"
      });
    } finally {
      createSessionButton.disabled = false;
      createSessionButton.textContent = "Create Session";
    }
  });

  sessionList?.addEventListener("submit", async (event) => {
    const form = event.target.closest(".academic-term-form");
    if (!form) return;

    event.preventDefault();

    const termId = form.dataset.termId;
    const programmeId = form.dataset.programmeId;

    if (!termId || !programmeId) {
      await Swal.fire({
        icon: "error",
        title: "Missing term reference",
        text: "This term could not be identified. Refresh the sessions and try again.",
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    const formData = new FormData(form);
    const startDate = formData.get("startDate") || null;
    const endDate = formData.get("endDate") || null;
    const resumptionDate = formData.get("resumptionDate") || null;

    if (Boolean(startDate) !== Boolean(endDate)) {
      await Swal.fire({
        icon: "warning",
        title: "Incomplete term dates",
        text: "Enter both the term start date and end date, or leave both blank.",
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    if (startDate && endDate && endDate <= startDate) {
      await Swal.fire({
        icon: "warning",
        title: "Check the term dates",
        text: "The term end date must be later than its start date.",
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    if (resumptionDate && endDate && resumptionDate <= endDate) {
      await Swal.fire({
        icon: "warning",
        title: "Check the resumption date",
        text: "The resumption date must be later than the term end date.",
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    const saveButton = form.querySelector('button[type="submit"]');
    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
      await academicRequest(
        "patch",
        `/academics/sessions/programme/${encodeURIComponent(programmeId)}/terms/${encodeURIComponent(termId)}`,
        {
          startDate,
          endDate,
          resumptionDate,
          status: formData.get("status")
        }
      );

      await Swal.fire({
        icon: "success",
        title: "Term updated",
        text: "The term details have been saved.",
        confirmButtonColor: "#255b3d"
      });

      await loadAcademicSessions();
    } catch (error) {
      if (handleAcademicAuthError(error)) return;

      console.error("Term update error:", error);

      await Swal.fire({
        icon: error.response?.status === 403 ? "error" : "warning",
        title: error.response?.status === 403 ? "Access denied" : "Could not update term",
        text: academicErrorMessage(error),
        confirmButtonColor: "#255b3d"
      });
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = "Save Term Changes";
    }
  });

  refreshSessionsButton?.addEventListener("click", loadAcademicSessions);


  // -------------------------------------------------------
  // Programme Structure: Sections and Classes
  // -------------------------------------------------------

  function structureName(value) {
    return academicName(value) || "Unnamed";
  }

  function resetSectionForm() {
    sectionForm.reset();
    editingSectionId = "";
    sectionSave.textContent = "Create Section";
    sectionCancel.hidden = true;
    document.getElementById("section-code").disabled = false;
  }

  function resetClassForm() {
    classForm.reset();
    editingClassId = "";
    classSave.textContent = "Create Class";
    classCancel.hidden = true;
    document.getElementById("class-code").disabled = false;
  }

  function renderStructureItems(items, container, type) {
    container.replaceChildren();

    if (!items.length) {
      container.appendChild(createElement(
        "div",
        "portal-empty",
        type === "section"
          ? "No sections have been created for this programme yet."
          : "No classes have been created in this section yet."
      ));
      return;
    }

    items.forEach((item) => {
      const id = item._id || item.id;
      const card = createElement("article", "structure-item-card");
      const heading = createElement("div", "structure-item-heading");
      const titleWrap = createElement("div", "structure-item-title");
      const title = createElement("h5", "", structureName(item.name));
      titleWrap.appendChild(title);

      if (item.name?.arabic) {
        const arabic = createElement("span", "programme-arabic-name", item.name.arabic);
        arabic.lang = "ar";
        arabic.dir = "rtl";
        titleWrap.appendChild(arabic);
      }

      const meta = createElement("span", "structure-item-code", item.code || "—");
      const status = createElement("span", `programme-status programme-status-${item.status || "unknown"}`, item.status || "unknown");
      heading.append(titleWrap, meta, status);

      const actions = createElement("div", "structure-item-actions");
      const edit = createElement("button", "programme-edit", "Edit");
      edit.type = "button";
      edit.dataset.action = "edit";
      edit.dataset.id = id;
      const statusSelect = document.createElement("select");
      statusSelect.className = "form-select programme-status-select";
      statusSelect.dataset.action = "status";
      statusSelect.dataset.id = id;
      statusSelect.setAttribute("aria-label", `Change ${type} status for ${item.code || structureName(item.name)}`);
      ["active", "suspended", "archived"].forEach((value) => {
        const option = new Option(value.charAt(0).toUpperCase() + value.slice(1), value);
        option.selected = value === item.status;
        statusSelect.add(option);
      });
      actions.append(edit, statusSelect);

      if (type === "section") {
        const manage = createElement("button", "structure-manage-button", "Manage Classes");
        manage.type = "button";
        manage.dataset.action = "classes";
        manage.dataset.id = id;
        actions.appendChild(manage);
      }

      card.append(heading, actions);
      container.appendChild(card);
    });
  }

  async function loadProgrammeSections() {
    if (!selectedProgrammeId) {
      sectionList.replaceChildren(createElement("div", "portal-empty", "Choose a programme to load its sections."));
      classManagement.hidden = true;
      return;
    }

    sectionList.replaceChildren(createElement("div", "portal-loading", "Loading sections..."));
    try {
      const response = await academicRequest(
        "get",
        `/academics/sections/programme/${encodeURIComponent(selectedProgrammeId)}`
      );
      programmeSections = extractArray(responsePayload(response), ["sections", "items", "results"]);
      renderStructureItems(programmeSections, sectionList, "section");
      selectedSectionId = "";
      programmeClasses = [];
      classManagement.hidden = true;
      classList.replaceChildren(createElement("div", "portal-empty", "Select a section to load its classes."));
      resetSectionForm();
      resetClassForm();
    } catch (error) {
      if (handleAcademicAuthError(error)) return;
      console.error("Section loading error:", error);
      sectionList.replaceChildren(createElement("div", "portal-error", academicErrorMessage(error)));
    }
  }

  async function loadSectionClasses(sectionId) {
    const section = programmeSections.find((item) => (item._id || item.id) === sectionId);
    if (!section || !selectedProgrammeId) return;

    selectedSectionId = sectionId;
    classManagement.hidden = false;
    document.getElementById("class-section-heading").textContent =
      `Classes — ${section.code || structureName(section.name)}`;
    classList.replaceChildren(createElement("div", "portal-loading", "Loading classes..."));

    try {
      const response = await academicRequest(
        "get",
        `/academics/classes/programme/${encodeURIComponent(selectedProgrammeId)}/section/${encodeURIComponent(sectionId)}`
      );
      programmeClasses = extractArray(responsePayload(response), ["classes", "items", "results"]);
      renderStructureItems(programmeClasses, classList, "class");
      resetClassForm();
      classManagement.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      if (handleAcademicAuthError(error)) return;
      console.error("Class loading error:", error);
      classList.replaceChildren(createElement("div", "portal-error", academicErrorMessage(error)));
    }
  }

  async function saveStructureItem(event, type) {
    event.preventDefault();
    const isSection = type === "section";
    const form = isSection ? sectionForm : classForm;
    const saveButton = isSection ? sectionSave : classSave;
    const editingId = isSection ? editingSectionId : editingClassId;
    const name = {
      english: form.elements.nameEnglish.value.trim(),
      arabic: form.elements.nameArabic.value.trim()
    };
    const code = form.elements.code.value.trim().toUpperCase();

    if (!name.english && !name.arabic) {
      await Swal.fire({
        icon: "warning",
        title: "Name required",
        text: `Enter an English or Arabic ${type} name.`,
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    if (!selectedProgrammeId || (!isSection && !selectedSectionId)) return;

    const payload = { name, code };
    const basePath = isSection
      ? `/academics/sections/programme/${encodeURIComponent(selectedProgrammeId)}`
      : `/academics/classes/programme/${encodeURIComponent(selectedProgrammeId)}/section/${encodeURIComponent(selectedSectionId)}`;

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";
    try {
      if (editingId) {
        await academicRequest("patch", `/academics/${type}s/${encodeURIComponent(editingId)}`, payload);
      } else {
        await academicRequest("post", basePath, payload);
      }

      if (isSection) resetSectionForm();
      else resetClassForm();

      await Swal.fire({
        icon: "success",
        title: editingId ? `${type} updated` : `${type} created`,
        text: `The ${type} record has been saved.`,
        confirmButtonColor: "#255b3d"
      });

      if (isSection) await loadProgrammeSections();
      else await loadSectionClasses(selectedSectionId);
    } catch (error) {
      if (handleAcademicAuthError(error)) return;
      console.error(`${type} save error:`, error);
      await Swal.fire({
        icon: "error",
        title: `Unable to save ${type}`,
        text: academicErrorMessage(error),
        confirmButtonColor: "#255b3d"
      });
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = (isSection ? editingSectionId : editingClassId)
        ? `Save ${type}`
        : `Create ${type.charAt(0).toUpperCase() + type.slice(1)}`;
    }
  }

  function beginStructureEdit(item, type) {
    const isSection = type === "section";
    const form = isSection ? sectionForm : classForm;
    if (isSection) editingSectionId = item._id || item.id;
    else editingClassId = item._id || item.id;

    form.elements.code.value = item.code || "";
    form.elements.nameEnglish.value = item.name?.english || "";
    form.elements.nameArabic.value = item.name?.arabic || "";
    form.elements.code.disabled = false;

    const saveButton = isSection ? sectionSave : classSave;
    const cancelButton = isSection ? sectionCancel : classCancel;
    saveButton.textContent = `Save ${type}`;
    cancelButton.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function changeStructureStatus(itemId, newStatus, type) {
    const isSection = type === "section";
    const items = isSection ? programmeSections : programmeClasses;
    const item = items.find((entry) => (entry._id || entry.id) === itemId);
    if (!item || item.status === newStatus) return;

    const cascadeNotice = isSection && ["suspended", "archived"].includes(newStatus)
      ? " Its classes will also be changed to this status. Reactivating the section will not automatically reactivate its classes."
      : "";
    const confirmation = await Swal.fire({
      icon: "warning",
      title: `Change ${type} status?`,
      text: `${item.code} will be marked as ${newStatus}.${cascadeNotice}`,
      showCancelButton: true,
      confirmButtonText: "Confirm Change",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#255b3d"
    });
    if (!confirmation.isConfirmed) {
      renderStructureItems(items, isSection ? sectionList : classList, type);
      return;
    }

    try {
      await academicRequest(
        "patch",
        `/academics/${type}s/${encodeURIComponent(itemId)}/status`,
        { status: newStatus }
      );
      await Swal.fire({
        icon: "success",
        title: "Status updated",
        text: `${item.code} is now ${newStatus}.`,
        confirmButtonColor: "#255b3d"
      });
      if (isSection) {
        await loadProgrammeSections();
      } else {
        await loadSectionClasses(selectedSectionId);
      }
    } catch (error) {
      if (handleAcademicAuthError(error)) return;
      await Swal.fire({
        icon: "error",
        title: "Status change failed",
        text: academicErrorMessage(error),
        confirmButtonColor: "#255b3d"
      });
      renderStructureItems(items, isSection ? sectionList : classList, type);
    }
  }

  sectionForm?.addEventListener("submit", (event) => saveStructureItem(event, "section"));
  classForm?.addEventListener("submit", (event) => saveStructureItem(event, "class"));
  sectionCancel?.addEventListener("click", resetSectionForm);
  classCancel?.addEventListener("click", resetClassForm);
  document.getElementById("class-close")?.addEventListener("click", () => {
    classManagement.hidden = true;
    selectedSectionId = "";
    resetClassForm();
  });

  sectionList?.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const item = programmeSections.find((entry) => (entry._id || entry.id) === button.dataset.id);
    if (!item) return;
    if (button.dataset.action === "edit") beginStructureEdit(item, "section");
    if (button.dataset.action === "classes") loadSectionClasses(button.dataset.id);
  });
  classList?.addEventListener("click", (event) => {
    const button = event.target.closest('button[data-action="edit"]');
    if (!button) return;
    const item = programmeClasses.find((entry) => (entry._id || entry.id) === button.dataset.id);
    if (item) beginStructureEdit(item, "class");
  });
  sectionList?.addEventListener("change", (event) => {
    const select = event.target.closest('select[data-action="status"]');
    if (select) changeStructureStatus(select.dataset.id, select.value, "section");
  });
  classList?.addEventListener("change", (event) => {
    const select = event.target.closest('select[data-action="status"]');
    if (select) changeStructureStatus(select.dataset.id, select.value, "class");
  });

  async function loadCurrentUser() {
    if (isLoading) return;

    const token = sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      redirectToLogin();
      return;
    }

    isLoading = true;

    if (refreshButton) {
      refreshButton.disabled = true;
      refreshButton.textContent = "Refreshing...";
    }

    workspaceList.innerHTML = `
      <div class="portal-loading">
        <span class="portal-spinner" aria-hidden="true"></span>
        <span>Verifying your account and loading your workspaces...</span>
      </div>
    `;

    try {
      const response = await axios.get(`${API_BASE_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const profile = response.data?.data;

      if (!profile || !Array.isArray(profile.assignments)) {
        throw new Error("The server returned an unexpected account profile.");
      }

      const account = profile.account || {};
      const person = profile.person || {};
      const displayName = getPersonName(person, account);

      // The server response is authoritative; session storage is display-only.
      sessionStorage.setItem(USER_KEY, JSON.stringify(profile));

      renderAccount(profile, displayName);
      renderWorkspaces(profile.assignments);

      await loadAcademicManagement(profile.assignments);
      await loadCentralAdministration(profile.assignments);

    } catch (error) {
      const status = error.response?.status;

      if (status === 401) {
        clearSession();

        if (window.Swal) {
          await Swal.fire({
            icon: "warning",
            title: "Session expired",
            text: "Please sign in again to access your account.",
            confirmButtonColor: "#255b3d"
          });
        }

        window.location.replace("./login.html");
        return;
      }

      console.error("Portal profile loading error:", error);

      renderError(
        error.response?.data?.message ||
        error.message ||
        "A connection problem occurred. Please try again."
      );
    } finally {
      isLoading = false;

      if (refreshButton) {
        refreshButton.disabled = false;
        refreshButton.textContent = "↻ Refresh";
      }
    }
  }

  // Central Administration: Programme Management event listeners.
  programmeForm?.addEventListener("submit", saveProgramme);

  programmeCancelEdit?.addEventListener("click", resetProgrammeForm);

  programmeRefresh?.addEventListener("click", loadCentralProgrammes);

  programmeSearch?.addEventListener("input", renderCentralProgrammes);

  programmeTableBody?.addEventListener("click", (event) => {
    const button = event.target.closest('button[data-action="edit"]');
    if (!button) return;

    const programme = centralProgrammes.find(
      (item) => (item._id || item.id) === button.dataset.id
    );

    if (programme) beginProgrammeEdit(programme);
  });

  programmeTableBody?.addEventListener("change", (event) => {
    const select = event.target.closest('select[data-action="status"]');
    if (!select) return;

    changeProgrammeStatus(select.dataset.id, select.value);
  });

  refreshButton?.addEventListener("click", loadCurrentUser);

  logoutButton.addEventListener("click", async () => {
    const result = await Swal.fire({
      icon: "question",
      title: "Sign out?",
      text: "You will need to sign in again to access your portal.",
      showCancelButton: true,
      confirmButtonText: "Sign Out",
      cancelButtonText: "Stay Here",
      confirmButtonColor: "#255b3d"
    });

    if (result.isConfirmed) {
      clearSession();
      window.location.replace("./login.html");
    }
  });

  loadCurrentUser();
})();
