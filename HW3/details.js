import { request } from "./api.js"

const panel = document.querySelector("#details")
const date = document.querySelector("#date")
const statistics = document.querySelector("#statistics")
const alerts = document.querySelector("#alerts")
let selected = null
let statisticsRequest = 0

export function closeDetails() {
  selected?.button.setAttribute("aria-expanded", "false")
  selected = null
  statisticsRequest++
  panel.hidden = true
  document.querySelector(".monitor").append(panel)
}

export function showDetails(site, card, button) {
  const alreadyOpen = selected?.button === button
  closeDetails()
  if (alreadyOpen) return

  selected = { id: site.id, button }
  button.setAttribute("aria-expanded", "true")
  document.querySelector("#selected-url").textContent = site.url
  card.after(panel)
  panel.hidden = false
  date.value = new Date().toISOString().slice(0, 10)
  loadStatistics()
  loadAlerts(selected)
}

function comparison(label, count, total, color) {
  const row = document.createElement("div")
  row.textContent = `${label} ${count}`
  const bar = document.createElement("div")
  bar.className = color
  bar.style.width = `${count / total * 100}%`
  row.append(bar)
  return row
}

async function loadStatistics() {
  const current = ++statisticsRequest
  if (!date.checkValidity()) {
    statistics.textContent = "Choose a date."
    return
  }
  statistics.textContent = "Loading statistics…"
  try {
    const data = await request(`/urls/${selected.id}/statistics?date=${date.value}`)
    if (current !== statisticsRequest) return
    const total = data.total_checks
    statistics.textContent = `Total checks ${total}`
    if (total === 0) {
      statistics.textContent += " · No checks on this date."
      return
    }
    statistics.append(
      comparison("Successful", data.successful_checks, total, "success-bar"),
      comparison("Failed", data.failed_checks, total, "failure-bar")
    )
  } catch (error) {
    if (current === statisticsRequest) statistics.textContent = error.message
  }
}

date.addEventListener("change", loadStatistics)

async function loadAlerts(site) {
  alerts.textContent = "Loading alerts…"
  try {
    const items = await request(`/urls/${site.id}/alerts`)
    if (site !== selected) return
    alerts.textContent = items.length ? "" : "No alerts."
    for (const alert of items) {
      const row = document.createElement("p")
      const time = new Date(alert.created_at).toLocaleString()
      row.textContent = `${time} · Failures ${alert.failure_count} · Threshold ${alert.failure_threshold}`
      alerts.append(row)
    }
  } catch (error) {
    if (site === selected) alerts.textContent = error.message
  }
}
