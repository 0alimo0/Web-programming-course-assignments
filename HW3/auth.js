import { request, setToken } from "./api.js"

import { loadWebsites, clearWebsites } from "./websites.js"

const form = document.querySelector("#auth")
const dashboard = document.querySelector("#dashboard")
const title = document.querySelector("#title")
const submit = document.querySelector("#submit")
const switchMode = document.querySelector("#switch")
const password = document.querySelector("#password")
const message = document.querySelector("#message")
let registering = false

function showForm(register, feedback = "") {
  registering = register
  clearWebsites()
  dashboard.hidden = true
  form.hidden = false
  title.textContent = register ? "Register" : "Log in"
  submit.textContent = title.textContent
  switchMode.textContent = register ? "Log in" : "Register"
  password.autocomplete = register ? "new-password" : "current-password"
  password.value = ""
  message.textContent = feedback
}

switchMode.addEventListener("click", () => showForm(!registering))

form.addEventListener("submit", async event => {
  event.preventDefault()
  const credentials = Object.fromEntries(new FormData(form))
  submit.disabled = true
  switchMode.disabled = true
  message.textContent = registering ? "Registering…" : "Logging in…"

  try {
    const data = await request(registering ? "/users" : "/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials)
    })

    if (registering) {
      showForm(false, `Registered as ${data.username}. Please log in.`)
    } else {
      setToken(data.access_token)
      form.reset()
      form.hidden = true
      dashboard.hidden = false
      message.textContent = ""
      loadWebsites()
    }
  } catch (error) {
    message.textContent = error.message
  } finally {
    submit.disabled = false
    switchMode.disabled = false
  }
})

document.querySelector("#logout").addEventListener("click", () => {
  setToken(null)
  showForm(false)
})

document.addEventListener("session-expired", () => {
  showForm(false, "Please log in again.")
})
