#!/usr/bin/env node
// Lab 5: a small Node command-line tool for notices.json.
// Uses only Node's built-in modules, so there is nothing to install.
//
//   node notices-cli.js list
//   node notices-cli.js category event
//   node notices-cli.js search library
//   node notices-cli.js count
//   node notices-cli.js add "Title" academic 2026-11-02 "Message text"

"use strict";

const fs = require("fs");
const path = require("path");

const FILE = path.join(__dirname, "notices.json");
const CATEGORIES = ["academic", "event", "general"];

const USAGE = `Usage:
  node notices-cli.js list
  node notices-cli.js category <academic|event|general>
  node notices-cli.js search <word>
  node notices-cli.js count
  node notices-cli.js add "<title>" <category> <YYYY-MM-DD> "<message>"`;

function fail(message) {
  console.error(message);
  process.exit(1);
}

function readNotices() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch (error) {
    return fail("Could not read " + FILE + ": " + error.message);
  }
}

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00Z");
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

function printNotices(items) {
  if (!items.length) {
    console.log("No notices found.");
    return;
  }
  items.forEach((n) => {
    const tag = "[" + n.category + "]";
    console.log(`${String(n.id).padStart(2)}  ${formatDate(n.date)}  ${tag.padEnd(10)} ${n.title}`);
  });
  console.log(`\n${items.length} notice${items.length === 1 ? "" : "s"}`);
}

function isRealDate(text) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const d = new Date(text + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === text;
}

const [command, ...args] = process.argv.slice(2);

switch (command) {
  case "list":
    printNotices(readNotices());
    break;

  case "category": {
    const wanted = (args[0] || "").toLowerCase();
    if (!CATEGORIES.includes(wanted)) {
      fail("Pick a category: " + CATEGORIES.join(", "));
    }
    printNotices(readNotices().filter((n) => n.category === wanted));
    break;
  }

  case "search": {
    const word = args.join(" ").trim().toLowerCase();
    if (!word) fail("Give a word to search for.");
    printNotices(
      readNotices().filter((n) => (n.title + " " + n.message).toLowerCase().includes(word))
    );
    break;
  }

  case "count": {
    const notices = readNotices();
    console.log("Total: " + notices.length);
    CATEGORIES.forEach((c) => {
      console.log(c.padEnd(9) + notices.filter((n) => n.category === c).length);
    });
    break;
  }

  case "add": {
    const [title, category, date, message] = args;
    if (!title || !category || !date || !message) fail("add needs a title, category, date and message.\n\n" + USAGE);
    if (!CATEGORIES.includes(category.toLowerCase())) fail("Pick a category: " + CATEGORIES.join(", "));
    if (!isRealDate(date)) fail("Use a real date written as YYYY-MM-DD.");

    const notices = readNotices();
    const next = notices.reduce((max, n) => Math.max(max, n.id), 0) + 1;
    notices.push({ id: next, title: title.trim(), category: category.toLowerCase(), date, message: message.trim() });
    fs.writeFileSync(FILE, JSON.stringify(notices, null, 2) + "\n");
    console.log("Added notice " + next + ": " + title.trim());
    break;
  }

  default:
    console.log(USAGE);
    process.exit(command ? 1 : 0);
}
