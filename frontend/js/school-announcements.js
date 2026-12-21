const schoolAnnouncements = {
  status: "published",

  items: [
    {
      id: "daurah-holiday-2026",
      category: "IMPORTANT NOTICE",
      title: "Daurah Holiday Announcement",
      message: [
        "Please be informed that regular Madrasah lessons will not hold from 25–27 December 2026 and 1–3 January 2027 due to the Daurah holiday.",
        "Students of the Madrasah are encouraged to attend the Daurah, which will be held on the Madrasah premises. We encourage everyone to take advantage of this opportunity to learn and benefit."
      ],
      status: "published"
    }
  ]
};

function renderSchoolAnnouncements(data) {
  const container = document.getElementById("schoolAnnouncements");

  if (!container) return;

  container.replaceChildren();

  if (data.status !== "published") return;

  data.items
    .filter((item) => item.status === "published")
    .forEach((item) => {
      const card = document.createElement("article");
      card.className = "daurah-announcement";

      const category = document.createElement("span");
      category.className = "news-content-label";
      category.textContent = item.category;

      const heading = document.createElement("h5");
      heading.textContent = item.title;

      card.append(category, heading);

      item.message.forEach((paragraphText) => {
        const paragraph = document.createElement("p");
        paragraph.textContent = paragraphText;
        card.appendChild(paragraph);
      });

      container.appendChild(card);
    });
}

document.addEventListener("DOMContentLoaded", () => {
  renderSchoolAnnouncements(schoolAnnouncements);
});
