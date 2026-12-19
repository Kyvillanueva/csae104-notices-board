// Lab 5: fetch a list of posts from a public test API and show them as cards.
(function () {
  "use strict";

  var POSTS_URL = "https://jsonplaceholder.typicode.com/posts?_limit=12";

  var grid = document.getElementById("posts-grid");
  var state = document.getElementById("board-state");
  var stateText = document.getElementById("board-state-text");
  var retry = document.getElementById("retry");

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

  function capitalise(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function buildCard(post) {
    var card = el("article", "notice-card");
    var top = el("div", "notice-top");
    top.appendChild(el("span", "date-badge post-number", "#" + post.id));
    top.appendChild(el("span", "tag", "User " + post.userId));
    card.appendChild(top);
    card.appendChild(el("h3", "", capitalise(post.title)));
    card.appendChild(el("p", "", capitalise(post.body.replace(/\n/g, " "))));
    return card;
  }

  async function loadPosts() {
    setState("loading", "Loading posts...");
    grid.textContent = "";

    try {
      var response = await fetch(POSTS_URL);
      if (!response.ok) {
        throw new Error("The server answered " + response.status);
      }

      var posts = await response.json();
      if (!Array.isArray(posts)) {
        throw new Error("The reply was not a list of posts");
      }

      posts.forEach(function (post) {
        grid.appendChild(buildCard(post));
      });
      setState("idle");
    } catch (error) {
      console.error("Could not load posts:", error);
      setState("error", "We could not load the posts. Check your connection and try again.");
    }
  }

  retry.addEventListener("click", loadPosts);
  loadPosts();
})();
