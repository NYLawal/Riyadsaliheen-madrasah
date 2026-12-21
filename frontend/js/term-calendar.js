const termCalendarData = {
  academicSession: "2026/2027",
  hijriYear: "1448 AH",
  term: "Second Term",
  programmes: ["children", "adult", "full-time"],
  status: "published",

  entries: [
    { week: 1, startDate: "2026-11-13", endDate: "2026-11-15", activity: "Lessons" },
    { week: 2, startDate: "2026-11-20", endDate: "2026-11-22", activity: "Lessons" },
    { week: 3, startDate: "2026-11-27", endDate: "2026-11-29", activity: "Lessons" },
    { week: 4, startDate: "2026-12-04", endDate: "2026-12-06", activity: "Lessons" },
    { week: 5, startDate: "2026-12-11", endDate: "2026-12-13", activity: "Lessons" },
    { week: 6, startDate: "2026-12-18", endDate: "2026-12-20", activity: "Termly Coursework" },
    { week: 7, startDate: "2027-01-08", endDate: "2027-01-10", activity: "Lessons" },
    { week: 8, startDate: "2027-01-15", endDate: "2027-01-17", activity: "Lessons" },
    { week: 9, startDate: "2027-01-22", endDate: "2027-01-24", activity: "Revision" },
    { week: 10, startDate: "2027-01-29", endDate: "2027-01-31", activity: "Examinations" },
    { week: 11, startDate: "2027-02-05", endDate: "2027-02-07", activity: "Examinations" }
  ]
};

function formatCalendarDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function renderTermCalendar(data) {
  const container = document.getElementById("termCalendarEntries");

  if (!container || data.status !== "published") return;

  container.replaceChildren();

  data.entries.forEach((entry) => {
    const item = document.createElement("article");
    item.className = "term-calendar-entry";

    const week = document.createElement("span");
    week.className = "term-calendar-week";
    week.textContent = `WEEK ${entry.week}`;

    const dates = document.createElement("p");
    dates.className = "term-calendar-dates";
    dates.textContent =
      `${formatCalendarDate(entry.startDate)} – ${formatCalendarDate(entry.endDate)}`;

    const activity = document.createElement("p");
    activity.className = "term-calendar-activity";
    activity.textContent = entry.activity;

    item.append(week, dates, activity);
    container.appendChild(item);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderTermCalendar(termCalendarData);
});
