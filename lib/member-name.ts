"use client"

import { useSyncExternalStore } from "react"

// Remembers the first name of whoever joined on this device, so the navbar can
// greet them. This is a greeting, not a login: it proves nothing about identity,
// so never use it to protect or reveal member data.
const KEY = "christbrand_member_name"
const CHANGED = "christbrand:member-name"

// Used when the browser blocks storage (e.g. some private tabs).
let fallback = ""

function read() {
  try {
    return window.localStorage.getItem(KEY) ?? fallback
  } catch {
    return fallback
  }
}

function write(name: string) {
  fallback = name
  try {
    if (name) window.localStorage.setItem(KEY, name)
    else window.localStorage.removeItem(KEY)
  } catch {
    // Storage unavailable: the name still shows until the page is reloaded.
  }
  window.dispatchEvent(new Event(CHANGED))
}

export function rememberMember(fullName: string) {
  const first = fullName.trim().split(/\s+/)[0] ?? ""
  write((first.charAt(0).toUpperCase() + first.slice(1)).slice(0, 40))
}

export function forgetMember() {
  write("")
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange)
  window.addEventListener("storage", onChange)
  return () => {
    window.removeEventListener(CHANGED, onChange)
    window.removeEventListener("storage", onChange)
  }
}

export function useMemberName() {
  return useSyncExternalStore(subscribe, read, () => "")
}
