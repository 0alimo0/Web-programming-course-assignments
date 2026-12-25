import { request } from "./api.js"

import { showDetails, closeDetails } from "./details.js"

const list = document.querySelector("#websites")
const result = document.querySelector("#result")
const settings = document.querySelector("#settings")
const url = document.querySelector("#url")
const interval = document.querySelector("#interval")
const threshold = document.querySelector("#threshold")
const add = document.querySelector("#add")
const refresh = document.querySelector("#refresh")
let editingId = null
let session = 0

export function clearWebsites() {
  session++
  closeDetails()
  list.replaceChildren()
  result.textContent = ""
  settings.hidden = true
  settings.reset()
  setBusy(false)
}

function setBusy(busy) {
  add.disabled = busy
  refresh.disabled = busy
  settings.querySelectorAll("button, input").forEach(field => field.disabled = busy)
  list.querySelectorAll("button").forEach(button => button.disabled = busy)
}

function openSettings(site) {
  editingId = site?.id ?? null
  document.querySelector("#settings-title").textContent = site ? "Edit settings" : "Add URL"
  url.readOnly = Boolean(site)
  url.value = site?.url ?? ""
  interval.value = site?.interval_seconds ?? ""
  threshold.value = site?.failure_threshold ?? ""
  result.textContent = ""
  settings.hidden = false
  if (site) {
    interval.focus()
  } else {
    url.focus()
  }
}

function websiteCard(site) {
  const card = document.createElement("article")
  card.dataset.id = site.id
  const name = document.createElement("h3")
  name.textContent = site.url
  const status = document.createElement("strong")
  status.className = site.status
  status.textContent = site.status.toUpperCase()
  const details = document.createElement("p")
  details.textContent = `Every ${site.interval_seconds}s · Threshold ${site.failure_threshold} · Consecutive failures ${site.consecutive_failures}`
  const check = document.createElement("p")
  check.textContent = site.last_checked_at
    ? `Last check ${new Date(site.last_checked_at).toLocaleString()} · HTTP ${site.last_status_code ?? "unavailable"}`
    : "Never checked"
  const edit = document.createElement("button")
  edit.textContent = "Edit settings"
  edit.addEventListener("click", () => openSettings(site))
  const view = document.createElement("button")
  view.textContent = "Details"
  view.setAttribute("aria-expanded", "false")
  view.setAttribute("aria-controls", "details")
  view.addEventListener("click", () => showDetails(site, card, view))
  card.append(name, status, details, check, edit, view)
  return card
}

export async function loadWebsites() {
  const current = session
  settings.hidden = true
  setBusy(true)
  result.textContent = "Loading websites…"
  try {
    const sites = await request("/urls")
    if (current !== session) return
    closeDetails()
    list.replaceChildren(...sites.map(websiteCard))
    result.textContent = sites.length ? "" : "No websites registered."
  } catch (error) {
    if (current === session) result.textContent = error.message
  } finally {
    if (current === session) setBusy(false)
  }
}

add.addEventListener("click", () => openSettings())
refresh.addEventListener("click", loadWebsites)
document.querySelector("#cancel").addEventListener("click", () => {
  settings.hidden = true
  result.textContent = ""
})

settings.addEventListener("submit", async event => {
  event.preventDefault()
  const current = session
  const creating = editingId === null
  const values = {
    interval_seconds: interval.valueAsNumber,
    failure_threshold: threshold.valueAsNumber
  }
  if (creating) values.url = url.value
  setBusy(true)
  result.textContent = "Saving…"
  try {
    const site = await request(creating ? "/urls" : `/urls/${editingId}`, {
      method: creating ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    })
    if (current !== session) return
    const card = websiteCard(site)
    const previous = list.querySelector(`[data-id="${site.id}"]`)
    if (previous) {
      closeDetails()
      previous.replaceWith(card)
    } else {
      list.append(card)
    }
    settings.hidden = true
    result.textContent = `${creating ? "Added" : "Updated"} ${site.url}.`
  } catch (error) {
    if (current === session) result.textContent = error.message
  } finally {
    if (current === session) setBusy(false)
  }
})
