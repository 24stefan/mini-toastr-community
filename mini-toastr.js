export const LIB_NAME = 'mini-toastr'

export const ERROR = 'error'
export const WARN = 'warn'
export const SUCCESS = 'success'
export const INFO = 'info'
export const CONTAINER_CLASS = LIB_NAME
export const NOTIFICATION_CLASS = `${LIB_NAME}__notification`
export const TITLE_CLASS = `${LIB_NAME}-notification__title`
export const ICON_CLASS = `${LIB_NAME}-notification__icon`
export const MESSAGE_CLASS = `${LIB_NAME}-notification__message`
export const ERROR_CLASS = `-${ERROR}`
export const WARN_CLASS = `-${WARN}`
export const SUCCESS_CLASS = `-${SUCCESS}`
export const INFO_CLASS = `-${INFO}`
export const DEFAULT_TIMEOUT = 3000

const EMPTY_STRING = ''
const UNSAFE_KEYS = ['__proto__', 'constructor', 'prototype']
const UNSAFE_NODES = /^(script|iframe|object|embed|link|style|base|meta)$/i
const RESERVED = ['config', 'isInitialised', 'showMessage', 'init', 'setIcon']

export function fadeOut (element, cb) {
  // Already removed (e.g. clicked while timer was pending): do nothing, so cb fires once
  if (!element.parentNode) return

  const opacity = element.style.opacity === EMPTY_STRING ? 0.9 : Number(element.style.opacity) - 0.05
  if (opacity <= 0.1) {
    element.parentNode.removeChild(element)
    if (cb) cb()
    return
  }

  element.style.opacity = opacity
  setTimeout(() => fadeOut(element, cb), 1000 / 30)
}

export function flatten (obj, into = {}, prefix = EMPTY_STRING) {
  for (const k in obj) {
    // Skip inherited and prototype-polluting keys
    if (Object.prototype.hasOwnProperty.call(obj, k) && !UNSAFE_KEYS.includes(k)) {
      const prop = obj[k]
      if (prop && typeof prop === 'object') {
        flatten(prop, into, prefix + k + ' ')
      } else {
        into[prefix] = into[prefix] || {}
        into[prefix][k] = prop
      }
    }
  }

  return into
}

export function makeCss (obj) {
  const flat = flatten(obj)

  return Object.keys(flat).map(selector => {
    // Braces and "<" are stripped from values so they can't break out of the rule
    const rules = Object.keys(flat[selector])
      .map(k => `${k}: ${String(flat[selector][k]).replace(/[{}<]/g, EMPTY_STRING)};`)
      .join(' ')

    return `${selector.trim().replace(/ &([.:])/g, '$1')} { ${rules} }`
  }).join('\n')
}

export function makeNode (type = 'div') {
  return document.createElement(type)
}

export function appendStyles (css, nonce) {
  const id = `${LIB_NAME}-styles`
  const old = document.getElementById(id)
  if (old) old.parentNode.removeChild(old)

  const styleElem = makeNode('style')
  styleElem.id = id
  if (nonce) styleElem.setAttribute('nonce', nonce)
  styleElem.textContent = css

  document.head.appendChild(styleElem)
}

export const config = {
  types: {ERROR, WARN, SUCCESS, INFO},
  animation: fadeOut,
  timeout: DEFAULT_TIMEOUT,
  icons: {},
  appendTarget: null, // document.body, resolved on init (keeps import SSR-safe)
  node: null, // container, created on init
  allowHtml: false, // WARNING: true renders messages as HTML, never use with untrusted input
  nonce: null, // CSP nonce for the injected <style>
  style: {
    [`.${CONTAINER_CLASS}`]: {
      position: 'fixed',
      'z-index': 99999,
      right: '12px',
      top: '12px'
    },
    [`.${NOTIFICATION_CLASS}`]: {
      cursor: 'pointer',
      padding: '12px 18px',
      margin: '0 0 6px 0',
      'background-color': '#000',
      opacity: 0.8,
      color: '#fff',
      'border-radius': '3px',
      'box-shadow': '#3c3b3b 0 0 12px',
      width: '300px',
      [`&.${ERROR_CLASS}`]: {
        'background-color': '#D5122B'
      },
      [`&.${WARN_CLASS}`]: {
        'background-color': '#F5AA1E'
      },
      [`&.${SUCCESS_CLASS}`]: {
        'background-color': '#7AC13E'
      },
      [`&.${INFO_CLASS}`]: {
        'background-color': '#4196E1'
      },
      '&:hover': {
        opacity: 1,
        'box-shadow': '#000 0 0 12px'
      }
    },
    [`.${TITLE_CLASS}`]: {
      'font-weight': '500'
    },
    [`.${MESSAGE_CLASS}`]: {
      display: 'inline-block',
      'vertical-align': 'middle',
      width: '240px',
      padding: '0 12px'
    }
  }
}

export function createIcon (node, type, config) {
  const nodeType = config.icons[type].nodeType
  // Elements that can run code or load resources are never allowed as icons
  if (UNSAFE_NODES.test(nodeType)) return

  const iconNode = makeNode(nodeType)
  const attrs = config.icons[type].attrs

  for (const k in attrs) {
    // Inline event handlers (onerror, onload...) and javascript: urls are never allowed
    if (Object.prototype.hasOwnProperty.call(attrs, k) && !/^on/i.test(k) && !/^\s*javascript:/i.test(attrs[k])) {
      iconNode.setAttribute(k, attrs[k])
    }
  }

  node.appendChild(iconNode)
}

export function addElem (node, text, className, config) {
  const elem = makeNode()
  elem.className = className
  if (config.allowHtml) {
    elem.innerHTML = text
  } else {
    elem.textContent = text
  }
  node.appendChild(elem)
}

export function getTypeClass (type) {
  if (type === SUCCESS) return SUCCESS_CLASS
  if (type === WARN) return WARN_CLASS
  if (type === ERROR) return ERROR_CLASS
  if (type === INFO) return INFO_CLASS

  return EMPTY_STRING
}

const miniToastr = {
  config,
  isInitialised: false,
  showMessage (message, title, type, timeout, cb, overrideConf) {
    if (!this.isInitialised) this.init()

    const config = Object.assign({}, this.config, overrideConf)

    const notificationElem = makeNode()
    notificationElem.className = `${NOTIFICATION_CLASS} ${getTypeClass(type)}`
    notificationElem.setAttribute('role', type === ERROR ? 'alert' : 'status')

    notificationElem.onclick = () => config.animation(notificationElem, cb)

    if (title) addElem(notificationElem, title, TITLE_CLASS, config)
    if (config.icons[type]) createIcon(notificationElem, type, config)
    if (message) addElem(notificationElem, message, MESSAGE_CLASS, config)

    config.node.insertBefore(notificationElem, config.node.firstChild)
    setTimeout(() => config.animation(notificationElem, cb), timeout || config.timeout)

    return this
  },
  init (aConfig) {
    // Re-init replaces the previous container instead of duplicating it
    if (this.isInitialised && this.config.node.parentNode) {
      this.config.node.parentNode.removeChild(this.config.node)
    }

    const newConfig = Object.assign({}, config, aConfig)
    newConfig.icons = Object.assign({}, newConfig.icons)
    newConfig.appendTarget = newConfig.appendTarget || document.body
    newConfig.node = newConfig.node || makeNode()
    this.config = newConfig

    appendStyles(makeCss(newConfig.style), newConfig.nonce)

    newConfig.node.id = CONTAINER_CLASS
    newConfig.node.className = CONTAINER_CLASS
    newConfig.node.setAttribute('aria-live', 'polite')
    newConfig.appendTarget.appendChild(newConfig.node)

    Object.keys(newConfig.types).forEach(v => {
      const name = newConfig.types[v]
      if (RESERVED.includes(name)) throw new Error(`${LIB_NAME}: "${name}" is a reserved type name`)

      this[name] = (message, title, timeout, cb, config) => {
        this.showMessage(message, title, name, timeout, cb, config)
        return this
      }
    })

    this.isInitialised = true

    return this
  },
  setIcon (type, nodeType = 'i', attrs = {}) {
    const icon = Object.assign({}, attrs)
    icon.class = icon.class ? icon.class + ' ' + ICON_CLASS : ICON_CLASS

    this.config.icons[type] = {nodeType, attrs: icon}
  }
}

export default miniToastr

// Makes require('mini-toastr-community') return the library itself (Node 20.19+ / 22.12+)
export { miniToastr as 'module.exports' }