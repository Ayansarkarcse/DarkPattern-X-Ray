/* global chrome, importScripts, XR, XRAY_SERVER */
importScripts("config.js", "lib.js");

const RED = "#e0262b";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "xray-page", title: "X-Ray this page", contexts: ["page"] });
    chrome.contextMenus.create({ id: "xray-full", title: "Follow this site's checkout with the agent", contexts: ["page"] });
    chrome.contextMenus.create({ id: "xray-link", title: "X-Ray this link with the agent", contexts: ["link"] });
  });
});

async function serverUrl() {
  return (await XR.get("server", "")) || XRAY_SERVER;
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const server = await serverUrl();
  if (info.menuItemId === "xray-page") {
    // Opening the popup from a menu needs Chrome 127+; older versions get the badge hint.
    try {
      await chrome.action.openPopup();
    } catch {
      chrome.action.setBadgeText({ tabId: tab.id, text: "?" });
      chrome.action.setTitle({ tabId: tab.id, title: "Click to X-Ray this page" });
    }
  } else if (info.menuItemId === "xray-full") {
    chrome.tabs.create({ url: `${server}/?scan=${encodeURIComponent(tab.url)}` });
  } else if (info.menuItemId === "xray-link" && info.linkUrl) {
    chrome.tabs.create({ url: `${server}/?scan=${encodeURIComponent(info.linkUrl)}` });
  }
});

// Watch mode: a quick local look at every page you open, shown as a badge count.
chrome.tabs.onUpdated.addListener(async (tabId, change, tab) => {
  if (change.status !== "complete" || !/^https?:/.test(tab.url || "")) return;
  if (!(await XR.get("watch", false))) return;
  const allowed = await chrome.permissions.contains({ origins: ["<all_urls>"] });
  if (!allowed) return;
  // Give late pop-ups and timers a moment to appear.
  setTimeout(() => watchTab(tabId), 2200);
});

async function watchTab(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    const [{ result: probe }] = await chrome.scripting.executeScript({ target: { tabId }, files: ["probe.js"] });
    if (!probe) return;
    const { n } = XR.localCount(probe);
    const timers = probe.signals.filter((s) => s.kind === "timer_candidate").map((s) => s.text);
    const urgency = probe.signals.filter((s) => s.kind === "urgency").map((s) => s.text);
    const alerts = [...(await XR.checkTimers(tab.url, timers)), ...(await XR.checkStock(tab.url, urgency))];
    const total = n + alerts.length;
    await chrome.action.setBadgeBackgroundColor({ tabId, color: alerts.length ? "#14213d" : RED });
    await chrome.action.setBadgeText({ tabId, text: total ? String(Math.min(total, 99)) : "" });
    await chrome.action.setTitle({
      tabId,
      title: total ? `${total} possible trick${total === 1 ? "" : "s"} on this page${alerts.length ? ", including a fake countdown or stock claim" : ""}. Click to X-Ray it.` : "X-Ray this page",
    });
    if (alerts.length && (await XR.get("notifyAlerts", true))) {
      chrome.notifications.create("alert:" + tabId + ":" + Date.now(), {
        type: "basic",
        iconUrl: "icon128.png",
        title: alerts[0].title,
        message: alerts[0].body,
        priority: 1,
      });
    }
  } catch {
    // Pages like the Chrome Web Store refuse scripts; nothing to show there.
  }
}

// Trial reminders.
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith("remind:")) return;
  const id = alarm.name.slice(7);
  const r = (await XR.get("reminders", [])).find((x) => x.id === id);
  if (!r) return;
  const days = Math.max(0, Math.round((r.renewsAt - Date.now()) / 86400000));
  chrome.notifications.create("remind:" + id, {
    type: "basic",
    iconUrl: "icon128.png",
    title: `${r.name} renews ${days ? `in ${days} day${days === 1 ? "" : "s"}` : "today"}`,
    message: `On ${r.host}${r.charge ? `, at ${r.charge}` : ""}. Cancel now if you don't want to keep paying.`,
    priority: 2,
    requireInteraction: true,
  });
});

chrome.notifications.onClicked.addListener(async (nid) => {
  if (!nid.startsWith("remind:")) return;
  const r = (await XR.get("reminders", [])).find((x) => x.id === nid.slice(7));
  if (r) chrome.tabs.create({ url: r.url });
});
