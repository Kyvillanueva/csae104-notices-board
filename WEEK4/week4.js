// Lab 4: notices built with JavaScript (search, category filter, post a notice).
(function () {
  "use strict";

  var labels = { academic: "Academic", event: "Event", general: "General" };

  var notices = [
    { title: "Library hours extended", category: "academic", date: "2026-10-12", message: "The library stays open until 9 PM during midterm week." },
    { title: "Foundation Day program", category: "event", date: "2026-10-15", message: "The program starts at 8 AM at the school gym. Wear your school shirt." },
    { title: "Enrollment reminder", category: "general", date: "2026-10-18", message: "The last day to add or drop subjects is Friday. Submit your forms to the registrar." },
    { title: "Programming contest", category: "event", date: "2026-10-20", message: "Sign up at the ICT room by Monday. Teams of three are allowed." },
    { title: "Wi-Fi maintenance", category: "general", date: "2026-10-24", message: "The campus network will be down on Sunday morning for maintenance." },
    { title: "Scholarship applications open", category: "academic", date: "2026-10-27", message: "Students with a general average of 90 or better can apply at the Guidance Office." }
  ];

  var grid = document.getElementById("notice-grid");
  var search = document.getElementById("search");
  var filter = document.getElementById("filter");
  var count = document.getElementById("result-count");
  var chips = document.querySelectorAll("[data-filter]");
  var postForm = document.getElementById("post-form");
  var postStatus = document.getElementById("post-status");

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function dateParts(iso) {
    var d = new Date(iso + "T00:00:00Z");
    return {
      day: String(d.getUTCDate()),
      mon: d.toLocaleString("en-GB", { month: "short", timeZone: "UTC" }),
      year: String(d.getUTCFullYear())
    };
  }

  function buildCard(notice, isNew) {
    var card = el("article", "notice-card" + (isNew ? " is-new" : ""));
    card.setAttribute("data-category", notice.category);

    var top = el("div", "notice-top");
    var parts = dateParts(notice.date);
    var time = el("time", "date-badge");
    time.setAttribute("datetime", notice.date);
    time.appendChild(el("span", "day", parts.day));
    time.appendChild(el("span", "mon", parts.mon));
    time.appendChild(el("span", "year", parts.year));
    top.appendChild(time);
    top.appendChild(el("span", "tag", labels[notice.category]));

    card.appendChild(top);
    card.appendChild(el("h3", "", notice.title));
    card.appendChild(el("p", "", notice.message));
    return card;
  }

  function matches(notice) {
    var query = search.value.trim().toLowerCase();
    var category = filter.value;
    if (category !== "all" && notice.category !== category) return false;
    if (!query) return true;
    return (notice.title + " " + notice.message).toLowerCase().indexOf(query) !== -1;
  }

  function render(newest) {
    var shown = notices.filter(matches);
    grid.textContent = "";

    shown.forEach(function (notice) {
      grid.appendChild(buildCard(notice, notice === newest));
    });

    if (!shown.length) {
      grid.appendChild(el("p", "empty", "No notices match your search. Try a different word or category."));
    }

    count.textContent = "Showing " + shown.length + " of " + notices.length + " notices";

    chips.forEach(function (chip) {
      chip.setAttribute("aria-pressed", String(chip.getAttribute("data-filter") === filter.value));
    });
  }

  search.addEventListener("input", function () { render(); });
  filter.addEventListener("change", function () { render(); });

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var value = chip.getAttribute("data-filter");
      filter.value = filter.value === value ? "all" : value;
      render();
    });
  });

  postForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var data = new FormData(postForm);
    var notice = {
      title: String(data.get("title")).trim(),
      category: String(data.get("category")),
      date: String(data.get("date")),
      message: String(data.get("message")).trim()
    };

    if (!notice.title || !notice.message || !notice.date) {
      postStatus.textContent = "Fill in the title, date and message first.";
      postStatus.className = "form-status is-error";
      return;
    }

    notices.unshift(notice);
    search.value = "";
    filter.value = "all";
    render(notice);

    postForm.reset();
    postStatus.textContent = "Your notice is now on the board.";
    postStatus.className = "form-status is-ok";
    document.getElementById("notices").scrollIntoView({ behavior: "smooth" });
  });

  render();
})();
