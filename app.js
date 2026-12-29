"use strict";

// Keep the same key so records saved by earlier versions still work.
const STORAGE_KEY = "weeklyTimeTrackerRecords";
const WEEK_IN_MILLISECONDS = 7 * 24 * 60 * 60 * 1000;

const statusElement = document.getElementById("status");
const weeklyTotalElement = document.getElementById("weeklyTotal");
const recordsElement = document.getElementById("records");
const toggleButton = document.getElementById("toggleButton");
const undoButton = document.getElementById("undoButton");
const exportCsvButton = document.getElementById("exportCsvButton");
const helpButton = document.getElementById("helpButton");
const helpWindow = document.getElementById("helpWindow");

let records = loadRecords();

function pad(number) {
  return String(number).padStart(2, "0");
}

// Save local time in a readable format, for example "2026-12-29 18:30:00".
function formatTimestamp(date) {
  return date.getFullYear() + "-" +
    pad(date.getMonth() + 1) + "-" +
    pad(date.getDate()) + " " +
    pad(date.getHours()) + ":" +
    pad(date.getMinutes()) + ":" +
    pad(date.getSeconds());
}

function parseTimestamp(value) {
  if (typeof value !== "string") return null;

  // // Older saved records may use the compact form "YYYYMMDDHHMMSS".
  // if (/^\d{14}$/.test(value)) {
  //   value = value.slice(0, 4) + "-" + value.slice(4, 6) + "-" +
  //     value.slice(6, 8) + " " + value.slice(8, 10) + ":" +
  //     value.slice(10, 12) + ":" + value.slice(12, 14);
  // }
  
  const date = new Date(value.replace(" ", "T"));
  if (Number.isNaN(date.getTime()) || formatTimestamp(date) !== value) {
    return null;
  }
  return date;
}

function loadRecords() {
  try {
    const savedRecords = localStorage.getItem(STORAGE_KEY);
    if (!savedRecords) return [];

    const parsedRecords = JSON.parse(savedRecords);
    if (!Array.isArray(parsedRecords)) {
      throw new Error("Saved data is not a list of records.");
    }

    return parsedRecords.map(function (record) {
      if (!record || (record.type !== "start" && record.type !== "stop")) {
        throw new Error("A saved record has an unknown type.");
      }

      const date = parseTimestamp(record.timestamp);
      if (!date) {
        throw new Error("A saved record has an invalid date.");
      }

      return { type: record.type, timestamp: formatTimestamp(date) };
    });
  } catch (error) {
    showStatus("Could not read saved records: " + error.message, true);
    return [];
  }
}

function showStatus(message, isError) {
  statusElement.textContent = message;
  statusElement.style.color = isError ? "#b42332" : "";
}

function saveRecords(newRecords) {
  // Write to storage first so the page does not pretend a failed save worked.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecords));
  records = newRecords;
  render();
}

function getSortedRecords() {
  return records
    .map(function (record, index) {
      return {
        type: record.type,
        timestamp: record.timestamp,
        order: index
      };
    })
    .sort(function (first, second) {
      return first.timestamp.localeCompare(second.timestamp) ||
        first.order - second.order;
    });
}

function calculateWeeklyMilliseconds() {
  const now = Date.now();
  const weekAgo = now - WEEK_IN_MILLISECONDS;
  let startTime = null;
  let total = 0;

  getSortedRecords().forEach(function (record) {
    const time = parseTimestamp(record.timestamp).getTime();

    if (record.type === "start") {
      startTime = time;
    } else if (startTime !== null) {
      const sessionStart = Math.max(startTime, weekAgo);
      const sessionEnd = Math.min(time, now);
      total += Math.max(0, sessionEnd - sessionStart);
      startTime = null;
    }
  });

  return total;
}

function formatDuration(milliseconds) {
  const totalMinutes = Math.floor(milliseconds / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return pad(hours) + ":" + pad(minutes);
}

function renderWeeklyTotal() {
  weeklyTotalElement.textContent =
    formatDuration(calculateWeeklyMilliseconds());
}

function renderRecords() {
  recordsElement.textContent = "";
  const sortedRecords = getSortedRecords();

  if (sortedRecords.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "empty";
    emptyMessage.textContent = "No records yet";
    recordsElement.appendChild(emptyMessage);
    return;
  }

  // Show the newest record first.
  sortedRecords.reverse().forEach(function (record) {
    const listItem = document.createElement("li");
    const typeLabel = document.createElement("span");
    const timeLabel = document.createElement("time");

    typeLabel.className = "record-type";
    typeLabel.textContent = record.type;
    timeLabel.dateTime = record.timestamp.replace(" ", "T");
    timeLabel.textContent = record.timestamp;

    listItem.append(typeLabel, timeLabel);
    recordsElement.appendChild(listItem);
  });
}

function render() {
  renderWeeklyTotal();
  renderRecords();

  const latestRecord = getSortedRecords().pop();
  const isTracking = latestRecord && latestRecord.type === "start";

  toggleButton.textContent = isTracking ? "Stop" : "Start";
  toggleButton.classList.toggle("stop-mode", Boolean(isTracking));
  undoButton.disabled = records.length === 0;
}

function recordStartOrStop() {
  const latestRecord = getSortedRecords().pop();
  const nextType = latestRecord && latestRecord.type === "start"
    ? "stop"
    : "start";
  const newRecord = {
    type: nextType,
    timestamp: formatTimestamp(new Date())
  };

  try {
    saveRecords(records.concat(newRecord));
    showStatus(nextType === "start" ? "Start recorded." : "Stop recorded.");
  } catch (error) {
    showStatus("Could not save the record: " + error.message, true);
  }
}

function undoLastRecord() {
  if (records.length === 0) return;

  const removedRecord = records[records.length - 1];

  try {
    saveRecords(records.slice(0, -1));
    showStatus("Removed the last " + removedRecord.type + " record.");
  } catch (error) {
    showStatus("Could not undo the record: " + error.message, true);
  }
}

function exportCsv() {
  const lines = ["type,timestamp"];

  getSortedRecords().forEach(function (record) {
    lines.push(record.type + "," + record.timestamp);
  });

  const file = new Blob([lines.join("\r\n")], {
    type: "text/csv;charset=utf-8"
  });
  const fileUrl = URL.createObjectURL(file);
  const downloadLink = document.createElement("a");

  downloadLink.href = fileUrl;
  downloadLink.download = "time-records-" +
    formatTimestamp(new Date()).replace(/[- :]/g, "") + ".csv";
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  URL.revokeObjectURL(fileUrl);
  showStatus("Records exported as CSV.");
}

function toggleHelpWindow() {
  const isOpen = !helpWindow.hidden;
  helpWindow.hidden = isOpen;
  helpButton.setAttribute("aria-expanded", String(!isOpen));
}

toggleButton.addEventListener("click", recordStartOrStop);
undoButton.addEventListener("click", undoLastRecord);
exportCsvButton.addEventListener("click", exportCsv);
helpButton.addEventListener("click", toggleHelpWindow);

document.addEventListener("click", function (event) {
  if (!helpWindow.hidden &&
      !helpWindow.contains(event.target) &&
      event.target !== helpButton) {
    helpWindow.hidden = true;
    helpButton.setAttribute("aria-expanded", "false");
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !helpWindow.hidden) {
    helpWindow.hidden = true;
    helpButton.setAttribute("aria-expanded", "false");
    helpButton.focus();
  }
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(function (error) {
    showStatus("Offline support could not be enabled: " + error.message, true);
  });
}

render();
