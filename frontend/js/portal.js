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

  // Portal shell navigation
  const portalSidebar = document.getElementById("portal-sidebar");
  const portalMenuToggle = document.getElementById("portal-menu-toggle");
  const portalNavLinks = document.querySelectorAll("[data-portal-target]");
  const portalViews = document.querySelectorAll(".portal-view");
  const academicNavGroup = document.getElementById("academic-nav-group");
  const centralNavGroup = document.getElementById("central-nav-group");

  function setPortalView(targetId) {
    const target = document.getElementById(
      targetId === "dashboard" ? "dashboard-view" : targetId
    );

    const navLink = Array.from(portalNavLinks).find(
      (link) => link.dataset.portalTarget === targetId
    );
    const navGroup = navLink?.closest(".portal-nav-group");

    // Permission is controlled by the navigation group, not the
    // section's hidden state (which also changes during navigation).
    if (!target || !navLink || navGroup?.hidden) return;

    portalViews.forEach((view) => {
      view.hidden = view !== target;
    });

    portalNavLinks.forEach((link) => {
      const active = link.dataset.portalTarget === targetId;
      link.classList.toggle("active", active);

      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (window.innerWidth <= 767) {
      portalSidebar?.classList.remove("is-open");
      portalMenuToggle?.setAttribute("aria-expanded", "false");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function syncPortalNavigation() {
    const academicAllowed = academicSection && !academicSection.hidden;
    const centralAllowed = centralSection && !centralSection.hidden;

    if (academicNavGroup) academicNavGroup.hidden = !academicAllowed;
    if (centralNavGroup) centralNavGroup.hidden = !centralAllowed;
  }

  portalNavLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      setPortalView(link.dataset.portalTarget);
    });
  });

  portalMenuToggle?.addEventListener("click", () => {
    const isOpen = portalSidebar.classList.toggle("is-open");
    portalMenuToggle.setAttribute("aria-expanded", String(isOpen));
  });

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

  const emailVerificationForm = document.getElementById("email-verification-form");
  const emailVerificationInput = document.getElementById("account-email-input");
  const emailVerificationButton = document.getElementById("email-verification-submit");
  const emailVerificationStatus = document.getElementById("email-verification-status");

  let isLoading = false;

  emailVerificationForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!emailVerificationForm.reportValidity()) return;

    const email = emailVerificationInput.value.trim();
    const token = sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      window.location.replace("./login.html");
      return;
    }

    emailVerificationButton.disabled = true;
    emailVerificationButton.textContent = "Sending...";

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/me/email-verification`,
        { email },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const message = response.data?.message ||
        "A verification request has been submitted.";

      if (window.Swal) {
        await Swal.fire({
          icon: "success",
          title: "Check your email",
          text: message,
          confirmButtonColor: "#255b3d"
        });
      } else {
        window.alert(message);
      }

      emailVerificationStatus.textContent =
        "A verification request was submitted. Open the link sent to your email.";
      emailVerificationStatus.dataset.state = "pending";
    } catch (error) {
      const message = error.response?.data?.message ||
        "Unable to send the verification email. Please try again.";

      if (window.Swal) {
        await Swal.fire({
          icon: "error",
          title: "Verification email not sent",
          text: message,
          confirmButtonColor: "#255b3d"
        });
      } else {
        window.alert(message);
      }
    } finally {
      emailVerificationButton.disabled = false;
      emailVerificationButton.textContent = "Send verification link";
    }
  });

  document.getElementById("copyright-year").textContent =
    new Date().getFullYear();

  const roleDetails = {
    superadmin: {
      title: "System Super Administrator",
      icon: "â˜…",
      description: "Central system administration and oversight."
    },
    central_admin: {
      title: "Central Administration",
      icon: "â—†",
      description: "Centrally authorised school administration."
    },
    bursar: {
      title: "Bursary",
      icon: "â‚¦",
      description: "Centrally assigned financial administration access."
    },
    programme_admin: {
      title: "Programme Administration",
      icon: "â–¦",
      description: "Administration within an assigned programme."
    },
    teacher: {
      title: "Teaching Workspace",
      icon: "âœŽ",
      description: "Teaching access within assigned classes, sections or subjects."
    },
    parent: {
      title: "Parent Workspace",
      icon: "â™§",
      description: "Parent access within the assigned programme."
    },
    student: {
      title: "Student Workspace",
      icon: "âœ¦",
      description: "Student access within the assigned programme."
    },
    cms_editor: {
      title: "Content Management",
      icon: "â–¤",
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

    if (emailVerificationInput) {
      emailVerificationInput.value = account.email || "";
    }

    if (emailVerificationStatus) {
      if (account.email && account.emailVerifiedAt) {
        emailVerificationStatus.textContent = "Your email address is verified.";
        emailVerificationStatus.dataset.state = "verified";
      } else if (account.email) {
        emailVerificationStatus.textContent = "Your email address is linked but not verified.";
        emailVerificationStatus.dataset.state = "pending";
      } else {
        emailVerificationStatus.textContent =
          "No email is linked yet. Add one to enable email-based password recovery.";
        emailVerificationStatus.dataset.state = "missing";
      }
    }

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

  const workspaceTargets = {
    superadmin: "central-administration",
    central_admin: "central-administration",
    programme_admin: "academic-management"
  };

  function renderWorkspace(role, roleAssignments) {
    const details = roleDetails[role];
    if (!details || !roleAssignments.length) return null;

    const targetId = workspaceTargets[role];
    const card = createElement(
      "article",
      `workspace-card${targetId ? " workspace-card-action" : ""}`
    );

    if (targetId) {
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-label", `Open ${details.title}`);

      card.addEventListener("click", () => setPortalView(targetId));

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setPortalView(targetId);
        }
      });
    }

    const icon = createElement("div", "workspace-icon", details.icon);
    const title = createElement("h3", "", details.title);
    const description = createElement("p", "", details.description);
    const metadata = createElement("div", "workspace-meta");

    metadata.appendChild(
      createElement(
        "span",
        "workspace-tag",
        `${roleAssignments.length} assignment${roleAssignments.length === 1 ? "" : "s"}`
      )
    );

    const assignmentDetails = createElement(
      "div",
      "workspace-assignment-list"
    );

    roleAssignments.forEach((assignment) => {
      const item = createElement("div", "workspace-assignment-item");

      item.appendChild(
        createElement(
          "span",
          "workspace-tag",
          getScopeLabel(assignment)
        )
      );

      [
        getDisplayName(assignment.programme),
        getDisplayName(assignment.section),
        getDisplayName(assignment.class),
        getDisplayName(assignment.subject)
      ].filter(Boolean).forEach((label) => {
        item.appendChild(
          createElement("span", "workspace-tag", label)
        );
      });

      assignmentDetails.appendChild(item);
    });

    card.append(icon, title, description, metadata, assignmentDetails);

    card.appendChild(
      createElement(
        "span",
        "workspace-availability",
        targetId ? "Open workspace" : "Not yet available"
      )
    );

    return card;
  }

  function renderRoleDashboard(assignments) {
    const dashboard = document.getElementById("role-dashboard");
    const content = document.getElementById("role-dashboard-content");

    if (!dashboard || !content) return;

    content.replaceChildren();

    const isCentralAdmin = assignments.some((item) =>
      ["central_admin", "superadmin"].includes(item.role)
    );

    const isSuperadmin = assignments.some(
      (item) => item.role === "superadmin"
    );

    const programmeAssignments = assignments.filter(
      (item) => item.role === "programme_admin"
    );

    const isProgrammeAdmin = programmeAssignments.length > 0;

    if (!isCentralAdmin && !isProgrammeAdmin) {
      dashboard.hidden = true;
      return;
    }

    dashboard.hidden = false;

    function addDashboardCard(container, title, description, status, targetId) {
      const card = createElement("article", "role-dashboard-card");
      const heading = createElement("h3", "", title);
      const detail = createElement("p", "", description);
      const statusLabel = createElement(
        "span",
        targetId ? "role-dashboard-status available" : "role-dashboard-status planned",
        status
      );

      card.append(heading, detail, statusLabel);

      if (targetId) {
        const action = createElement(
          "button",
          "role-dashboard-action",
          "Open workspace"
        );

        action.type = "button";
        action.addEventListener("click", () => setPortalView(targetId));
        card.appendChild(action);
      }

      container.appendChild(card);
    }

    if (isCentralAdmin) {
      const panel = createElement("section", "role-dashboard-panel");
      panel.append(
        createElement("span", "portal-eyebrow", "CENTRAL ADMINISTRATION"),
        createElement("h3", "", "School-wide management"),
        createElement(
          "p",
          "role-dashboard-intro",
          "Central authority across school programmes. Finance operations remain in the separate Finance workspace."
        )
      );

      const grid = createElement("div", "role-dashboard-grid");

      addDashboardCard(
        grid,
        "Programme Register",
        "Register programmes and manage their central settings.",
        "Available",
        "central-administration"
      );

      addDashboardCard(
        grid,
        "Programme Administrators",
        "Create, update, suspend and assign Programme Administrator access.",
        "Management module planned",
        null
      );

      addDashboardCard(
        grid,
        "Teacher Accounts",
        "Manage teacher accounts and teaching access across programmes.",
        "Management module planned",
        null
      );

      addDashboardCard(
        grid,
        "Bursar Access",
        "Provision Bursar access. Finance operations remain separately permissioned.",
        "Provisioning module planned",
        null
      );

      if (isSuperadmin) {
        addDashboardCard(
          grid,
          "Central Administrator Appointments",
          "Only Superadmin can create or invite another Central Administrator.",
          "Superadmin authority",
          null
        );
      }

      panel.appendChild(grid);
      content.appendChild(panel);
    }

    if (isProgrammeAdmin) {
      const panel = createElement("section", "role-dashboard-panel");
      const programmeKeys = new Set();
      const programmeNames = [];

      programmeAssignments.forEach((assignment) => {
        const programme = assignment.programme;
        const key = programme && typeof programme === "object"
          ? programme._id || programme.id || programme.code
          : programme || assignment.id;

        if (key && programmeKeys.has(String(key))) return;
        if (key) programmeKeys.add(String(key));

        let label = "Assigned programme";

        if (programme && typeof programme === "object") {
          label =
            programme.nameEnglish ||
            programme.nameArabic ||
            programme.code ||
            (typeof programme.name === "string" ? programme.name : "") ||
            "Assigned programme";
        }

        if (!programmeNames.includes(label)) programmeNames.push(label);
      });

      panel.append(
        createElement("span", "portal-eyebrow", "PROGRAMME ADMINISTRATION"),
        createElement("h3", "", "Your programme responsibilities"),
        createElement(
          "p",
          "role-dashboard-intro",
          `${programmeKeys.size || programmeAssignments.length} programme assignment(s): ${programmeNames.join(", ") || "See your role assignments below."}`
        )
      );

      const grid = createElement("div", "role-dashboard-grid");

      addDashboardCard(
        grid,
        "Academic Sessions & Terms",
        "Manage sessions and their planned academic terms within your assigned programmes.",
        "Available",
        "academic-management"
      );

      addDashboardCard(
        grid,
        "Sections, Classes & Subjects",
        "Manage programme structure within your assigned programme boundaries.",
        "Structure management module",
        null
      );

      addDashboardCard(
        grid,
        "Students & Enrolment",
        "Create and manage student records within your assigned programmes.",
        "Management module planned",
        null
      );

      addDashboardCard(
        grid,
        "Parents & Guardians",
        "Manage parent records, parentâ€“student relationships and secure invitations.",
        "Programme-scoped module planned",
        null
      );

      addDashboardCard(
        grid,
        "Teachers & Teaching Assignments",
        "Manage teacher accounts and assign teaching responsibilities within your programmes.",
        "Management module planned",
        null
      );

      addDashboardCard(
        grid,
        "Role Restrictions",
        "You cannot appoint Programme Administrators, grant Central Admin or Bursar roles, or change your own access.",
        "Permission boundary",
        null
      );

      panel.appendChild(grid);
      content.appendChild(panel);
    }
  }
  function renderWorkspaces(assignments) {
    workspaceList.replaceChildren();

    const validAssignments = getUniqueAssignments(assignments);
    renderRoleDashboard(validAssignments);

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

    const groupedAssignments = new Map();

    validAssignments.forEach((assignment) => {
      if (!groupedAssignments.has(assignment.role)) {
        groupedAssignments.set(assignment.role, []);
      }

      groupedAssignments.get(assignment.role).push(assignment);
    });

    groupedAssignments.forEach((roleAssignments, role) => {
      const card = renderWorkspace(role, roleAssignments);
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
  const cancelSessionEditButton = document.getElementById("academic-cancel-session-edit");
  const refreshSessionsButton = document.getElementById("academic-refresh-sessions");

  let editingSessionId = "";
  let academicSessionsCache = [];
  let selectedAcademicSessionId = "";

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

      codeCell.textContent = programme.code || "â€”";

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

  const parentSearchInput = document.getElementById("parent-person-search");
  const parentSearchButton = document.getElementById("parent-person-search-btn");
  const parentSearchStatus = document.getElementById("parent-search-status");
  const parentSearchResults = document.getElementById("parent-search-results");
  const parentSelectedPerson = document.getElementById("parent-selected-person");
  const parentIssueButton = document.getElementById("parent-issue-invitation");
  const parentInvitationResult = document.getElementById("parent-invitation-result");
  const parentInvitationLink = document.getElementById("parent-invitation-link");
  const parentInvitationMessage = document.getElementById("parent-invitation-message");
  const parentCopyButton = document.getElementById("parent-copy-invitation");

  let selectedParentPerson = null;

  async function searchParentPeople() {
    const query = parentSearchInput?.value.trim() || "";

    selectedParentPerson = null;
    parentIssueButton.disabled = true;
    parentSelectedPerson.textContent = "";
    parentSearchResults.replaceChildren();
    parentInvitationResult.hidden = true;

    if (query.length < 2) {
      parentSearchStatus.textContent = "Enter at least two characters to search.";
      return;
    }

    parentSearchButton.disabled = true;
    parentSearchStatus.textContent = "Searching...";

    try {
      const response = await academicRequest(
        "get",
        `/staff/people/search?q=${encodeURIComponent(query)}`
      );

      const people = responsePayload(response);
      const records = Array.isArray(people) ? people : [];

      parentSearchStatus.textContent = records.length
        ? `${records.length} matching person(s) found. Select the correct parent record.`
        : "No matching active people found.";

      records.forEach((person) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn portal-refresh d-block w-100 text-start mb-2";

        const english = person.name?.english || "";
        const arabic = person.name?.arabic || "";
        const phones = (person.phoneNumbers || [])
          .map((item) => item.number)
          .filter(Boolean)
          .join(", ");

        button.textContent = [
          english,
          arabic,
          phones
        ].filter(Boolean).join(" Â· ") || "Unnamed person";

        button.addEventListener("click", () => {
          selectedParentPerson = person;
          parentIssueButton.disabled = false;
          parentSelectedPerson.textContent = `Selected: ${button.textContent}`;
          parentSearchResults.replaceChildren();
          parentSearchStatus.textContent = "Person selected. Confirm before issuing the invitation.";
          parentInvitationResult.hidden = true;
        });

        parentSearchResults.appendChild(button);
      });
    } catch (error) {
      parentSearchStatus.textContent = centralErrorMessage(error);
    } finally {
      parentSearchButton.disabled = false;
    }
  }

  async function issueParentInvitation() {
    if (!selectedParentPerson) return;

    parentIssueButton.disabled = true;
    parentIssueButton.textContent = "Issuing invitation...";

    try {
      const personId = selectedParentPerson._id || selectedParentPerson.id;
      if (!personId) throw new Error("The selected person record has no valid ID.");

      const response = await academicRequest(
        "post",
        "/auth/invitations",
        { personId, purpose: "parent" }
      );

      const result = responsePayload(response);
      const token = result.invitationToken || result.token;
      const expiresAt = result.expiresAt;

      if (!token || !expiresAt) {
        throw new Error("The server did not return a complete invitation.");
      }

      const invitationUrl = new URL("./login.html", window.location.href);
      invitationUrl.searchParams.set("invitation", token);

      const expiry = new Date(expiresAt);
      if (Number.isNaN(expiry.getTime())) {
        throw new Error("The server returned an invalid invitation expiry date.");
      }

      const expiryText = expiry.toLocaleString(undefined, {
        dateStyle: "long",
        timeStyle: "short"
      });

      const personName =
        selectedParentPerson.name?.english ||
        selectedParentPerson.name?.arabic ||
        "Parent";

      const message =
        `Assalamu Alaikum ${personName},\n\n` +
        `You have been invited to create your Riyad Saliheen Parent Portal account. ` +
        `Please use the secure link below to register:\n\n` +
        `${invitationUrl.toString()}\n\n` +
        `This invitation link expires on ${expiryText}. ` +
        `If you need assistance, please contact the school.`;

      parentInvitationLink.value = invitationUrl.toString();
      parentInvitationMessage.textContent = message;
      parentInvitationResult.hidden = false;
      parentSearchStatus.textContent = "Parent invitation created successfully.";
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Unable to issue invitation",
        text: centralErrorMessage(error),
        confirmButtonColor: "#255b3d"
      });
    } finally {
      parentIssueButton.disabled = !selectedParentPerson;
      parentIssueButton.textContent = "Issue Parent Invitation";
    }
  }

  parentSearchButton?.addEventListener("click", searchParentPeople);

  parentSearchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchParentPeople();
    }
  });

  parentIssueButton?.addEventListener("click", issueParentInvitation);

  parentCopyButton?.addEventListener("click", async () => {
    const message = parentInvitationMessage.textContent;
    if (!message) return;

    try {
      await navigator.clipboard.writeText(message);
      parentCopyButton.textContent = "Copied";
    } catch {
      parentInvitationLink.focus();
      parentInvitationLink.select();
      parentCopyButton.textContent = "Select and copy link";
    }
  });
  // Central Administration password recovery.
  const recoverySearchInput = document.getElementById("recovery-account-search");
  const recoverySearchButton = document.getElementById("recovery-account-search-btn");
  const recoverySearchStatus = document.getElementById("recovery-account-status");
  const recoverySearchResults = document.getElementById("recovery-account-results");
  const recoverySelectedText = document.getElementById("recovery-account-selected");
  const recoveryGenerateButton = document.getElementById("recovery-generate-link");
  const recoveryLinkResult = document.getElementById("recovery-link-result");
  const recoveryGeneratedLink = document.getElementById("recovery-generated-link");
  const recoveryLinkExpiry = document.getElementById("recovery-link-expiry");
  const recoveryCopyButton = document.getElementById("recovery-copy-link");

  let selectedRecoveryAccount = null;

  function clearRecoverySelection() {
    selectedRecoveryAccount = null;
    recoveryGenerateButton.disabled = true;
    recoverySelectedText.textContent = "";
    recoveryLinkResult.hidden = true;
    recoveryGeneratedLink.value = "";
    recoveryLinkExpiry.textContent = "";
    recoveryCopyButton.textContent = "Copy Reset Link";
  }

  async function searchRecoveryAccounts() {
    const query = recoverySearchInput?.value.trim() || "";

    clearRecoverySelection();
    recoverySearchResults.replaceChildren();

    if (query.length < 2) {
      recoverySearchStatus.textContent = "Enter at least two characters to search.";
      return;
    }

    recoverySearchButton.disabled = true;
    recoverySearchStatus.textContent = "Searching accounts...";

    try {
      const response = await academicRequest(
        "get",
        `/auth/admin/accounts/search?q=${encodeURIComponent(query)}`
      );

      const payload = responsePayload(response);
      const accounts = extractArray(payload, ["accounts", "items", "results"]);

      recoverySearchStatus.textContent = accounts.length
        ? `${accounts.length} matching account(s) found. Select the correct account.`
        : "No matching accounts were found.";

      accounts.forEach((account) => {
        const accountId = account._id || account.id || account.accountId;
        if (!accountId) return;

        const person = account.person || account.personId || {};
        const personName = person.name || {};
        const accountName = account.name || {};

        const name = [
          personName.english || accountName.english ||
            account.fullName || account.displayName ||
            (typeof account.name === "string" ? account.name : ""),
          personName.arabic || accountName.arabic
        ].filter(Boolean).join(" · ");

        const username = account.username || "";
        const email = account.email || "";
        const status = account.status || account.accountStatus ||
          (account.isActive === false ? "inactive" : "");

        const details = [
          name || "Name unavailable",
          username ? `Username: ${username}` : "",
          email ? `Email: ${email}` : "",
          status ? `Status: ${status}` : ""
        ].filter(Boolean).join(" | ");

        const selectButton = document.createElement("button");
        selectButton.type = "button";
        selectButton.className =
          "btn portal-refresh d-block w-100 text-start mb-2";
        selectButton.textContent = details;

        selectButton.addEventListener("click", () => {
          clearRecoverySelection();
          selectedRecoveryAccount = account;
          recoveryGenerateButton.disabled = false;
          recoverySelectedText.textContent = `Selected account: ${details}`;
          recoverySearchStatus.textContent =
            "Account selected. Confirm that this is the correct person before generating a link.";
        });

        recoverySearchResults.appendChild(selectButton);
      });
    } catch (error) {
      if (handleAcademicAuthError(error)) return;
      recoverySearchStatus.textContent = centralErrorMessage(error);
    } finally {
      recoverySearchButton.disabled = false;
    }
  }

  async function generateRecoveryLink() {
    if (!selectedRecoveryAccount) return;

    const accountId = selectedRecoveryAccount._id ||
      selectedRecoveryAccount.id ||
      selectedRecoveryAccount.accountId;

    if (!accountId) {
      recoverySearchStatus.textContent =
        "The selected account does not have a valid account ID.";
      return;
    }

    recoveryGenerateButton.disabled = true;
    recoveryGenerateButton.textContent = "Generating...";
    recoveryLinkResult.hidden = true;

    try {
      const response = await academicRequest(
        "post",
        `/auth/admin/accounts/${encodeURIComponent(accountId)}/password-reset-link`
      );

      const result = responsePayload(response);
      const resetUrl = result.resetUrl || result.resetLink ||
        result.passwordResetUrl || result.url;
      const expiresAt = result.expiresAt;

      if (!resetUrl || !expiresAt) {
        throw new Error(
          "The server did not return a complete password-reset link and expiry."
        );
      }

      const expiryDate = new Date(expiresAt);
      if (Number.isNaN(expiryDate.getTime())) {
        throw new Error("The server returned an invalid link expiry date.");
      }

      recoveryGeneratedLink.value = resetUrl;
      recoveryLinkExpiry.textContent =
        `This link expires on ${expiryDate.toLocaleString()} (30-minute validity). ` +
        "It can be used once. Share it securely with the account holder.";
      recoveryLinkResult.hidden = false;
      recoverySearchStatus.textContent =
        "Password-reset link generated successfully. Share it securely with the account holder.";
    } catch (error) {
      if (handleAcademicAuthError(error)) return;
      recoverySearchStatus.textContent = centralErrorMessage(error);
    } finally {
      recoveryGenerateButton.disabled = !selectedRecoveryAccount;
      recoveryGenerateButton.textContent = "Generate Password Reset Link";
    }
  }

  recoverySearchButton?.addEventListener("click", searchRecoveryAccounts);

  recoverySearchInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      searchRecoveryAccounts();
    }
  });

  recoverySearchInput?.addEventListener("input", () => {
    clearRecoverySelection();
    recoverySearchResults.replaceChildren();
    recoverySearchStatus.textContent = "";
  });

  recoveryGenerateButton?.addEventListener("click", generateRecoveryLink);

  recoveryCopyButton?.addEventListener("click", async () => {
    const link = recoveryGeneratedLink.value;
    if (!link) return;

    try {
      await navigator.clipboard.writeText(link);
      recoveryCopyButton.textContent = "Copied";
    } catch {
      recoveryGeneratedLink.focus();
      recoveryGeneratedLink.select();
      recoveryCopyButton.textContent = "Select and copy link";
    }
  });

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
      const label = programme.code ? `${programme.code} â€” ${name}` : name;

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
    status.className = `academic-status ${academicStatusClass(term.status)}`;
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
      `Current dates: ${formatAcademicDate(term.startDate)} â€“ ${formatAcademicDate(term.endDate)}. Resumption: ${formatAcademicDate(term.resumptionDate)}.`;

    actions.appendChild(save);
    form.append(grid, dates, actions);
    card.append(heading, form);

    return card;
  }

  function renderAcademicSessions(sessions, programmeId) {
    sessionList.replaceChildren();
    academicSessionsCache = Array.isArray(sessions) ? sessions : [];

    if (!academicSessionsCache.length) {
      selectedAcademicSessionId = "";
      sessionList.appendChild(
        createElement(
          "div",
          "portal-empty",
          "No academic sessions have been created for this programme yet."
        )
      );
      return;
    }

    const selectedSessionExists = academicSessionsCache.some(
      (session) => (session._id || session.id || "") === selectedAcademicSessionId
    );

    if (!selectedSessionExists) {
      selectedAcademicSessionId =
        academicSessionsCache[0]._id || academicSessionsCache[0].id || "";
    }

    const selector = document.createElement("div");
    selector.className = "academic-session-selector";

    const selectorLabel = document.createElement("label");
    selectorLabel.htmlFor = "academic-session-select";
    selectorLabel.textContent = "Choose academic session";

    const sessionSelect = document.createElement("select");
    sessionSelect.id = "academic-session-select";
    sessionSelect.className = "form-select";

    academicSessionsCache.forEach((session) => {
      const option = document.createElement("option");
      option.value = session._id || session.id || "";
      option.textContent =
        `${session.name || "Unnamed academic session"} (${session.status || "planned"})`;
      option.selected = option.value === selectedAcademicSessionId;
      sessionSelect.appendChild(option);
    });

    selector.append(selectorLabel, sessionSelect);
    sessionList.appendChild(selector);

    const session = academicSessionsCache.find(
      (item) => (item._id || item.id || "") === selectedAcademicSessionId
    );

    if (!session) return;

    const card = document.createElement("article");
    card.className = "academic-session-card";

    const heading = document.createElement("div");
    heading.className = "academic-session-card-heading";

    const title = document.createElement("h3");
    title.textContent = session.name || "Unnamed academic session";

    const status = document.createElement("span");
    status.className = `academic-status ${academicStatusClass(session.status)}`;
    status.textContent = session.status || "planned";

    const actions = document.createElement("div");
    actions.className = "academic-session-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "btn academic-session-edit";
    editButton.textContent = "Edit";
    editButton.dataset.action = "edit-session";
    editButton.dataset.sessionId = session._id || session.id || "";
    editButton.dataset.sessionName = session.name || "";
    editButton.dataset.startDate = session.startDate
      ? String(session.startDate).slice(0, 10)
      : "";
    editButton.dataset.endDate = session.endDate
      ? String(session.endDate).slice(0, 10)
      : "";
    editButton.dataset.sessionStatus = session.status || "planned";

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "btn academic-session-delete";
    deleteButton.textContent = "Delete";
    deleteButton.dataset.action = "delete-session";
    deleteButton.dataset.sessionId = session._id || session.id || "";
    deleteButton.dataset.sessionName = session.name || "";

    actions.append(editButton, deleteButton);
    heading.append(title, status, actions);

    const dates = document.createElement("p");
    dates.className = "academic-help";
    dates.textContent =
      `Session period: ${formatAcademicDate(session.startDate)} â€“ ${formatAcademicDate(session.endDate)}`;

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
  }

  function academicStatusClass(status) {
    const allowedStatuses = ["planned", "active", "completed", "archived"];
    const safeStatus = allowedStatuses.includes(status) ? status : "planned";
    return `status-${safeStatus}`;
  }
  sessionList?.addEventListener("change", (event) => {
    if (event.target.id !== "academic-session-select") return;

    selectedAcademicSessionId = event.target.value;
    renderAcademicSessions(academicSessionsCache, selectedProgrammeId);
  });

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
    if (editingSessionId) {
      resetAcademicSessionForm();
    }

    selectedProgrammeId = programmeSelect.value;
    selectedAcademicSessionId = "";
    academicSessionsCache = [];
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
    const status = formData.get("status") || "planned";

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

    const isEditing = Boolean(editingSessionId);

    createSessionButton.disabled = true;
    createSessionButton.textContent = isEditing ? "Saving..." : "Creating...";

    try {
      if (isEditing) {
        await academicRequest(
          "patch",
          `/academics/sessions/programme/${encodeURIComponent(selectedProgrammeId)}/${encodeURIComponent(editingSessionId)}`,
          { name, startDate: startDate || null, endDate: endDate || null, status }
        );
      } else {
        await academicRequest("post", "/academics/sessions", {
          programmeId: selectedProgrammeId,
          name,
          startDate: startDate || null,
          endDate: endDate || null,
          status
        });
      }

      resetAcademicSessionForm();

      await Swal.fire({
        icon: "success",
        title: isEditing ? "Academic session updated" : "Academic session created",
        text: isEditing
          ? "The session details have been saved."
          : "The session and its three planned terms have been created.",
        confirmButtonColor: "#255b3d"
      });

      await loadAcademicSessions();
    } catch (error) {
      if (handleAcademicAuthError(error)) return;

      console.error("Academic session creation error:", error);

      await Swal.fire({
        icon: error.response?.status === 403 ? "error" : "warning",
        title: error.response?.status === 403
          ? "Access denied"
          : isEditing ? "Could not update session" : "Could not create session",
        text: academicErrorMessage(error),
        confirmButtonColor: "#255b3d"
      });
    } finally {
      createSessionButton.disabled = false;
      createSessionButton.textContent = editingSessionId
        ? "Save Session Changes"
        : "Create Session";
    }
  });

  function resetAcademicSessionForm() {
    sessionForm.reset();
    editingSessionId = "";
    createSessionButton.textContent = "Create Session";
    cancelSessionEditButton.hidden = true;
  }

  cancelSessionEditButton?.addEventListener("click", resetAcademicSessionForm);

  sessionList?.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const action = button.dataset.action;
    const sessionId = button.dataset.sessionId;

    if (!sessionId) {
      await Swal.fire({
        icon: "error",
        title: "Missing session reference",
        text: "This session could not be identified. Refresh the sessions and try again.",
        confirmButtonColor: "#255b3d"
      });
      return;
    }

    if (action === "edit-session") {
      editingSessionId = sessionId;
      sessionForm.elements.namedItem("name").value = button.dataset.sessionName || "";
      sessionForm.elements.namedItem("startDate").value = button.dataset.startDate || "";
      sessionForm.elements.namedItem("endDate").value = button.dataset.endDate || "";
      sessionForm.elements.namedItem("status").value = button.dataset.sessionStatus || "planned";

      createSessionButton.textContent = "Save Session Changes";
      cancelSessionEditButton.hidden = false;

      sessionForm.scrollIntoView({ behavior: "smooth", block: "center" });
      sessionForm.elements.namedItem("name").focus();
      return;
    }

    if (action === "delete-session") {
      const sessionName = button.dataset.sessionName || "this academic session";

      const confirmation = await Swal.fire({
        icon: "warning",
        title: "Delete academic session?",
        text: `Are you sure you want to delete "${sessionName}"? Its terms will also be deleted if none has academic dates recorded. A session with dated terms cannot be deleted. This cannot be undone.`,
        showCancelButton: true,
        confirmButtonText: "Yes, delete session",
        cancelButtonText: "Keep session",
        confirmButtonColor: "#b42318",
        cancelButtonColor: "#255b3d"
      });

      if (!confirmation.isConfirmed) return;

      button.disabled = true;
      button.textContent = "Deleting...";

      try {
        await academicRequest(
          "delete",
          `/academics/sessions/programme/${encodeURIComponent(selectedProgrammeId)}/${encodeURIComponent(sessionId)}`
        );

        if (editingSessionId === sessionId) {
          resetAcademicSessionForm();
        }

        await Swal.fire({
          icon: "success",
          title: "Session deleted",
          text: "The academic session and its terms have been deleted.",
          confirmButtonColor: "#255b3d"
        });

        await loadAcademicSessions();
      } catch (error) {
        if (handleAcademicAuthError(error)) return;

        console.error("Academic session deletion error:", error);

        await Swal.fire({
          icon: error.response?.status === 403 ? "error" : "warning",
          title: error.response?.status === 403 ? "Access denied" : "Could not delete session",
          text: academicErrorMessage(error),
          confirmButtonColor: "#255b3d"
        });
      } finally {
        button.disabled = false;
        button.textContent = "Delete";
      }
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

    const tableWrap = createElement("div", "programme-table-wrap");
    const table = createElement("table", "programme-table structure-table");
    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    ["Code", "English Name", "Arabic Name", "Status", "Actions"]
      .forEach((label) => headerRow.appendChild(createElement("th", "", label)));

    thead.appendChild(headerRow);

    const tbody = document.createElement("tbody");

    if (!items.length) {
      const row = document.createElement("tr");
      const cell = createElement(
        "td",
        "programme-table-empty",
        type === "section"
          ? "No sections have been created for this programme yet."
          : "No classes have been created in this section yet."
      );
      cell.colSpan = 5;
      row.appendChild(cell);
      tbody.appendChild(row);
    } else {
      items.forEach((item) => {
        const id = item._id || item.id;
        const row = document.createElement("tr");

        const codeCell = createElement("td", "", item.code || "â€”");
        const englishCell = document.createElement("td");
        englishCell.appendChild(createElement("strong", "", structureName(item.name)));

        const arabicCell = createElement("td", "structure-arabic-cell");
        if (item.name?.arabic) {
          const arabicName = createElement("span", "", item.name.arabic);
          arabicName.dir = "rtl";
          arabicName.lang = "ar";
          arabicCell.appendChild(arabicName);
        } else {
          arabicCell.textContent = "â€”";
        }

        const statusCell = document.createElement("td");
        statusCell.appendChild(createElement(
          "span",
          `programme-status programme-status-${item.status || "unknown"}`,
          item.status || "unknown"
        ));

        const actionsCell = document.createElement("td");
        const actions = createElement("div", "programme-actions");

        const edit = createElement(
          "button",
          "programme-action programme-edit",
          "Edit"
        );
        edit.type = "button";
        edit.dataset.action = "edit";
        edit.dataset.id = id;

        const statusSelect = document.createElement("select");
        statusSelect.className = "form-select programme-status-select";
        statusSelect.dataset.action = "status";
        statusSelect.dataset.id = id;
        statusSelect.setAttribute(
          "aria-label",
          `Change ${type} status for ${item.code || structureName(item.name)}`
        );

        ["active", "suspended", "archived"].forEach((value) => {
          const option = new Option(
            value.charAt(0).toUpperCase() + value.slice(1),
            value
          );
          option.selected = value === item.status;
          statusSelect.add(option);
        });

        actions.append(edit, statusSelect);

        if (type === "section") {
          const manage = createElement(
            "button",
            "programme-action structure-manage-button",
            "Manage Classes"
          );
          manage.type = "button";
          manage.dataset.action = "classes";
          manage.dataset.id = id;
          actions.appendChild(manage);
        }

        actionsCell.appendChild(actions);
        row.append(codeCell, englishCell, arabicCell, statusCell, actionsCell);
        tbody.appendChild(row);
      });
    }

    table.append(thead, tbody);
    tableWrap.appendChild(table);
    container.appendChild(tableWrap);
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
      `Classes â€” ${section.code || structureName(section.name)}`;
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

      syncPortalNavigation();
      setPortalView("dashboard");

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
        refreshButton.textContent = "â†» Refresh";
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

