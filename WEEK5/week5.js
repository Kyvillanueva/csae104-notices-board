// Lab 5: the board loads its notices with fetch from notices.json.
// Shows loading text, an error message and a Try again button.
(function () {
  "use strict";

  var DATA_URL = "notices.json";
  var labels = { academic: "Academic", event: "Event", general: "General" };
  var notices = [];

  var grid = document.getElementById("notice-grid");
  var search = document.getElementById("search");
  var filter = document.getElementById("filter");
  var count = document.getElementById("result-count");
  var chips = document.querySelectorAll("[data-filter]");
  var state = document.getElementById("board-state");
  var stateText = document.getElementById("board-state-text");
  var retry = document.getElementById("retry");
  var postForm = document.getElementById("post-form");
  var postStatus = document.getElementById("post-status");

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function setState(kind, message) {
    state.hidden = kind === "idle";
    state.className = "board-state is-" + kind;
    stateText.textContent = message || "";
    retry.hidden = kind !== "error";
    grid.setAttribute("aria-busy", String(kind === "loading"));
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
    top.appendChild(el("span", "tag", labels[notice.category] || "General"));

    card.appendChild(top);
    card.appendChild(el("h3", "", notice.title));
    card.appendChild(el("p", "", notice.message));
    return card;
  }

  function matches(notice) {
    var query = search.value.trim().toLowerCase();
    if (filter.value !== "all" && notice.category !== filter.value) return false;
    return !query || notice.title.toLowerCase().indexOf(query) !== -1;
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

  async function loadNotices() {
    setState("loading", "Loading notices...");
    count.textContent = "";
    grid.textContent = "";

    try {
      var response = await fetch(DATA_URL, { cache: "no-store" });
      if (!response.ok) {
        throw new Error("The server answered " + response.status);
      }

      var data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("The notices file is not a list");
      }

      notices = data;
      setState("idle");
      render();
    } catch (error) {
      console.error("Could not load " + DATA_URL + ":", error);
      notices = [];
      setState("error", "We could not load the notices. Check your connection and try again.");
    }
  }

  retry.addEventListener("click", loadNotices);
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
      id: notices.length + 1,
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
    setState("idle");
    render(notice);

    postForm.reset();
    postStatus.textContent = "Your notice is now on the board.";
    postStatus.className = "form-status is-ok";
    document.getElementById("notices").scrollIntoView({ behavior: "smooth" });
  });

  loadNotices();
})();
