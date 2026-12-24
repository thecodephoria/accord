import { policy } from '../gate'
import type { Status } from '../types'
import { UI_COPY } from './copy'

const SVG_NS = 'http://www.w3.org/2000/svg'

export type IconName =
  | 'CONTENT'
  | 'ACCOUNT'
  | 'LOG'
  | 'OTHER'
  | 'arrow-right'
  | 'arrow-left'
  | 'check'
  | 'check-filled'
  | 'close'
  | 'chevron-down'
  | 'alert'
  | 'info'
  | 'shield'
  | 'external'
  | 'expand'
  | 'collapse'
  | 'mail'
  | 'copy'
  | 'download'
  | 'file-text'
  | 'printer'
  | 'menu'
  | 'cloud'
  | 'sparkle'
  | 'globe'
  | 'server'
  | 'lock'
  | 'clock'
  | 'scale'
  | 'bug'
  | 'chat'
  | 'sliders'
  | 'list-checks'
  | 'eye'
  | 'search'
  | 'status-GAP'
  | 'status-REVIEW'
  | 'status-UNKNOWN'
  | 'status-OK'
  | 'status-EXEMPT'
  | 'status-NA'

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, ...children: (Node | string)[]) {
  const node = document.createElement(tag)
  node.append(...children)
  return node
}

export function elClass<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  ...children: (Node | string)[]
) {
  const node = el(tag, ...children)
  if (className) node.className = className
  return node
}

function svgEl(tag: string, attrs: Record<string, string>) {
  const node = document.createElementNS(SVG_NS, tag)
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v)
  return node
}

// Phosphor Icons path data (@phosphor-icons/core 2.1.1, MIT), vendored as fill
// glyphs built via createElementNS — no icon runtime or webfont download.
// Bold weight: status-*, alert, arrow-right (CTA). Regular: everything else.
const ICON_PATHS: Record<IconName, string> = {
  'CONTENT': 'M245,110.64A16,16,0,0,0,232,104H216V88a16,16,0,0,0-16-16H130.67L102.94,51.2a16.14,16.14,0,0,0-9.6-3.2H40A16,16,0,0,0,24,64V208h0a8,8,0,0,0,8,8H211.1a8,8,0,0,0,7.59-5.47l28.49-85.47A16.05,16.05,0,0,0,245,110.64ZM93.34,64,123.2,86.4A8,8,0,0,0,128,88h72v16H69.77a16,16,0,0,0-15.18,10.94L40,158.7V64Zm112,136H43.1l26.67-80H232Z',
  'ACCOUNT': 'M230.92,212c-15.23-26.33-38.7-45.21-66.09-54.16a72,72,0,1,0-73.66,0C63.78,166.78,40.31,185.66,25.08,212a8,8,0,1,0,13.85,8c18.84-32.56,52.14-52,89.07-52s70.23,19.44,89.07,52a8,8,0,1,0,13.85-8ZM72,96a56,56,0,1,1,56,56A56.06,56.06,0,0,1,72,96Z',
  'LOG': 'M240,128a8,8,0,0,1-8,8H204.94l-37.78,75.58A8,8,0,0,1,160,216h-.4a8,8,0,0,1-7.08-5.14L95.35,60.76,63.28,131.31A8,8,0,0,1,56,136H24a8,8,0,0,1,0-16H50.85L88.72,36.69a8,8,0,0,1,14.76.46l57.51,151,31.85-63.71A8,8,0,0,1,200,120h32A8,8,0,0,1,240,128Z',
  'OTHER': 'M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,176H48V48H208V208Zm-32-80a8,8,0,0,1-8,8H136v32a8,8,0,0,1-16,0V136H88a8,8,0,0,1,0-16h32V88a8,8,0,0,1,16,0v32h32A8,8,0,0,1,176,128Z',
  'arrow-right': 'M224.49,136.49l-72,72a12,12,0,0,1-17-17L187,140H40a12,12,0,0,1,0-24H187L135.51,64.48a12,12,0,0,1,17-17l72,72A12,12,0,0,1,224.49,136.49Z',
  'arrow-left': 'M224,128a8,8,0,0,1-8,8H59.31l58.35,58.34a8,8,0,0,1-11.32,11.32l-72-72a8,8,0,0,1,0-11.32l72-72a8,8,0,0,1,11.32,11.32L59.31,120H216A8,8,0,0,1,224,128Z',
  'check': 'M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z',
  'check-filled': 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z',
  'close': 'M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z',
  'chevron-down': 'M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z',
  'alert': 'M240.26,186.1,152.81,34.23h0a28.74,28.74,0,0,0-49.62,0L15.74,186.1a27.45,27.45,0,0,0,0,27.71A28.31,28.31,0,0,0,40.55,228h174.9a28.31,28.31,0,0,0,24.79-14.19A27.45,27.45,0,0,0,240.26,186.1Zm-20.8,15.7a4.46,4.46,0,0,1-4,2.2H40.55a4.46,4.46,0,0,1-4-2.2,3.56,3.56,0,0,1,0-3.73L124,46.2a4.77,4.77,0,0,1,8,0l87.44,151.87A3.56,3.56,0,0,1,219.46,201.8ZM116,136V104a12,12,0,0,1,24,0v32a12,12,0,0,1-24,0Zm28,40a16,16,0,1,1-16-16A16,16,0,0,1,144,176Z',
  'info': 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z',
  'shield': 'M208,40H48A16,16,0,0,0,32,56v56c0,52.72,25.52,84.67,46.93,102.19,23.06,18.86,46,25.26,47,25.53a8,8,0,0,0,4.2,0c1-.27,23.91-6.67,47-25.53C198.48,196.67,224,164.72,224,112V56A16,16,0,0,0,208,40Zm0,72c0,37.07-13.66,67.16-40.6,89.42A129.3,129.3,0,0,1,128,223.62a128.25,128.25,0,0,1-38.92-21.81C61.82,179.51,48,149.3,48,112l0-56,160,0ZM82.34,141.66a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32l-56,56a8,8,0,0,1-11.32,0Z',
  'external': 'M224,104a8,8,0,0,1-16,0V59.32l-66.33,66.34a8,8,0,0,1-11.32-11.32L196.68,48H152a8,8,0,0,1,0-16h64a8,8,0,0,1,8,8Zm-40,24a8,8,0,0,0-8,8v72H48V80h72a8,8,0,0,0,0-16H48A16,16,0,0,0,32,80V208a16,16,0,0,0,16,16H176a16,16,0,0,0,16-16V136A8,8,0,0,0,184,128Z',
  'expand': 'M213.66,130.34a8,8,0,0,1,0,11.32l-80,80a8,8,0,0,1-11.32,0l-80-80a8,8,0,0,1,11.32-11.32L128,204.69l74.34-74.35A8,8,0,0,1,213.66,130.34Zm-91.32,11.32a8,8,0,0,0,11.32,0l80-80a8,8,0,0,0-11.32-11.32L128,124.69,53.66,50.34A8,8,0,0,0,42.34,61.66Z',
  'collapse': 'M213.66,194.34a8,8,0,0,1-11.32,11.32L128,131.31,53.66,205.66a8,8,0,0,1-11.32-11.32l80-80a8,8,0,0,1,11.32,0Zm-160-68.68L128,51.31l74.34,74.35a8,8,0,0,0,11.32-11.32l-80-80a8,8,0,0,0-11.32,0l-80,80a8,8,0,0,0,11.32,11.32Z',
  'mail': 'M224,48H32a8,8,0,0,0-8,8V192a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A8,8,0,0,0,224,48Zm-96,85.15L52.57,64H203.43ZM98.71,128,40,181.81V74.19Zm11.84,10.85,12,11.05a8,8,0,0,0,10.82,0l12-11.05,58,53.15H52.57ZM157.29,128,216,74.18V181.82Z',
  'copy': 'M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z',
  'download': 'M240,136v64a16,16,0,0,1-16,16H32a16,16,0,0,1-16-16V136a16,16,0,0,1,16-16H72a8,8,0,0,1,0,16H32v64H224V136H184a8,8,0,0,1,0-16h40A16,16,0,0,1,240,136Zm-117.66-2.34a8,8,0,0,0,11.32,0l48-48a8,8,0,0,0-11.32-11.32L136,108.69V24a8,8,0,0,0-16,0v84.69L85.66,74.34A8,8,0,0,0,74.34,85.66ZM200,168a12,12,0,1,0-12,12A12,12,0,0,0,200,168Z',
  'file-text': 'M213.66,82.34l-56-56A8,8,0,0,0,152,24H56A16,16,0,0,0,40,40V216a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V88A8,8,0,0,0,213.66,82.34ZM160,51.31,188.69,80H160ZM200,216H56V40h88V88a8,8,0,0,0,8,8h48V216Zm-32-80a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,168Z',
  'printer': 'M214.67,72H200V40a8,8,0,0,0-8-8H64a8,8,0,0,0-8,8V72H41.33C27.36,72,16,82.77,16,96v80a8,8,0,0,0,8,8H56v32a8,8,0,0,0,8,8H192a8,8,0,0,0,8-8V184h32a8,8,0,0,0,8-8V96C240,82.77,228.64,72,214.67,72ZM72,48H184V72H72ZM184,208H72V160H184Zm40-40H200V152a8,8,0,0,0-8-8H64a8,8,0,0,0-8,8v16H32V96c0-4.41,4.19-8,9.33-8H214.67c5.14,0,9.33,3.59,9.33,8Zm-24-52a12,12,0,1,1-12-12A12,12,0,0,1,200,116Z',
  'menu': 'M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z',
  'cloud': 'M160,40A88.09,88.09,0,0,0,81.29,88.67,64,64,0,1,0,72,216h88a88,88,0,0,0,0-176Zm0,160H72a48,48,0,0,1,0-96c1.1,0,2.2,0,3.29.11A88,88,0,0,0,72,128a8,8,0,0,0,16,0,72,72,0,1,1,72,72Z',
  'sparkle': 'M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z',
  'globe': 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm87.63,96H175.8c-1.41-28.46-10.27-55.47-25.12-77A88.2,88.2,0,0,1,215.63,120ZM128,215.89c-18.73-20.27-30.04-49-31.76-79.89h63.52C158,166.93,146.73,195.62,128,215.89ZM96.24,120c1.72-30.93,13-59.62,31.76-79.89,18.73,20.27,30,49,31.76,79.89ZM105.32,43C90.47,64.53,81.61,91.54,80.2,120H40.37A88.2,88.2,0,0,1,105.32,43ZM40.37,136H80.2c1.41,28.46,10.27,55.47,25.12,77A88.2,88.2,0,0,1,40.37,136Zm110.31,77c14.85-21.56,23.71-48.57,25.12-77h39.83A88.2,88.2,0,0,1,150.68,213Z',
  'server': 'M208,40H48A16,16,0,0,0,32,56v48a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V56A16,16,0,0,0,208,40Zm0,64H48V56H208v48Zm0,32H48a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V152A16,16,0,0,0,208,136Zm0,64H48V152H208v48Zm-20-24a12,12,0,1,1-12-12A12,12,0,0,1,188,176Zm0-96a12,12,0,1,1-12-12A12,12,0,0,1,188,80Z',
  'lock': 'M208,80H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Zm-68-56a12,12,0,1,1-12-12A12,12,0,0,1,140,152Z',
  'clock': 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z',
  'scale': 'M239.43,133l-32-80h0a8,8,0,0,0-9.16-4.84L136,62V40a8,8,0,0,0-16,0V65.58L54.26,80.19A8,8,0,0,0,48.57,85l-32,80a8,8,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32a8,8,0,0,0-.57-3L66.92,93.77,120,82V208H104a8,8,0,0,0,0,16h48a8,8,0,0,0,0-16H136V78.42L187,67.1,160.57,133a8,8,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32A8,8,0,0,0,239.43,133ZM56,109.54,76.18,160H35.82ZM56,184c-14.23,0-21.39-5.38-23.36-8H79.36C77.39,178.62,70.23,184,56,184Zm144-106.46L220.18,128H179.82ZM200,152c-14.23,0-21.39-5.38-23.36-8h46.72C221.39,146.62,214.23,152,200,152Z',
  'bug': 'M224,120H207.56a79.56,79.56,0,0,0-7.79-27.79l18-10.39a8,8,0,1,0-8-13.86l-18.3,10.57a80.22,80.22,0,0,0-127,0L46.23,67.96a8,8,0,1,0-8,13.86l18,10.39A79.56,79.56,0,0,0,48.44,120H32a8,8,0,0,0,0,16H48v8a79.64,79.64,0,0,0,5.2,28.43l-15,8.64a8,8,0,1,0,8,13.86l14.66-8.47a80,80,0,0,0,134.28,0l14.66,8.47a8,8,0,1,0,8-13.86l-15-8.64A79.64,79.64,0,0,0,208,144v-8h16a8,8,0,0,0,0-16ZM128,64a64.11,64.11,0,0,1,57.14,35.22,63.36,63.36,0,0,1,6.32,20.78H64.54a63.36,63.36,0,0,1,6.32-20.78A64.11,64.11,0,0,1,128,64ZM64,144v-8h56v71.5A64.08,64.08,0,0,1,64,144Zm72,63.5V136h56v8A64.08,64.08,0,0,1,136,207.5Z',
  'chat': 'M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Zm40-104a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,112Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,144Z',
  'sliders': 'M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z',
  'list-checks': 'M224,128a8,8,0,0,1-8,8H128a8,8,0,0,1,0-16h88A8,8,0,0,1,224,128ZM128,72h88a8,8,0,0,0,0-16H128a8,8,0,0,0,0,16Zm88,112H128a8,8,0,0,0,0,16h88a8,8,0,0,0,0-16ZM82.34,42.34,56,68.69,45.66,58.34A8,8,0,0,0,34.34,69.66l16,16a8,8,0,0,0,11.32,0l32-32A8,8,0,0,0,82.34,42.34Zm0,64L56,132.69,45.66,122.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Zm0,64L56,196.69,45.66,186.34a8,8,0,0,0-11.32,11.32l16,16a8,8,0,0,0,11.32,0l32-32a8,8,0,0,0-11.32-11.32Z',
  'eye': 'M247.31,124.76c-.35-.79-8.82-19.58-27.65-38.41C194.57,61.26,162.88,48,128,48S61.43,61.26,36.34,86.35C17.51,105.18,9,124,8.69,124.76a8,8,0,0,0,0,6.5c.35.79,8.82,19.57,27.65,38.4C61.43,194.74,93.12,208,128,208s66.57-13.26,91.66-38.34c18.83-18.83,27.3-37.61,27.65-38.4A8,8,0,0,0,247.31,124.76ZM128,192c-30.78,0-57.67-11.19-79.93-33.25A133.47,133.47,0,0,1,25,128,133.33,133.33,0,0,1,48.07,97.25C70.33,75.19,97.22,64,128,64s57.67,11.19,79.93,33.25A133.46,133.46,0,0,1,231.05,128C223.84,141.46,192.43,192,128,192Zm0-112a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Z',
  'search': 'M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z',
  'status-GAP': 'M240.26,186.1,152.81,34.23h0a28.74,28.74,0,0,0-49.62,0L15.74,186.1a27.45,27.45,0,0,0,0,27.71A28.31,28.31,0,0,0,40.55,228h174.9a28.31,28.31,0,0,0,24.79-14.19A27.45,27.45,0,0,0,240.26,186.1Zm-20.8,15.7a4.46,4.46,0,0,1-4,2.2H40.55a4.46,4.46,0,0,1-4-2.2,3.56,3.56,0,0,1,0-3.73L124,46.2a4.77,4.77,0,0,1,8,0l87.44,151.87A3.56,3.56,0,0,1,219.46,201.8ZM116,136V104a12,12,0,0,1,24,0v32a12,12,0,0,1-24,0Zm28,40a16,16,0,1,1-16-16A16,16,0,0,1,144,176Z',
  'status-REVIEW': 'M128,20A108,108,0,1,0,236,128,108.12,108.12,0,0,0,128,20Zm0,192a84,84,0,1,1,84-84A84.09,84.09,0,0,1,128,212Zm68-84a12,12,0,0,1-12,12H128a12,12,0,0,1-12-12V72a12,12,0,0,1,24,0v44h44A12,12,0,0,1,196,128Z',
  'status-UNKNOWN': 'M144,180a16,16,0,1,1-16-16A16,16,0,0,1,144,180Zm92-52A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128ZM128,64c-24.26,0-44,17.94-44,40v4a12,12,0,0,0,24,0v-4c0-8.82,9-16,20-16s20,7.18,20,16-9,16-20,16a12,12,0,0,0-12,12v8a12,12,0,0,0,23.73,2.56C158.31,137.88,172,122.37,172,104,172,81.94,152.26,64,128,64Z',
  'status-OK': 'M176.49,95.51a12,12,0,0,1,0,17l-56,56a12,12,0,0,1-17,0l-24-24a12,12,0,1,1,17-17L112,143l47.51-47.52A12,12,0,0,1,176.49,95.51ZM236,128A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z',
  'status-EXEMPT': 'M56.88,31.93A12,12,0,0,0,36,40a20,20,0,0,0-8,16v56c0,54.29,26.32,87.22,48.4,105.29,23.71,19.39,47.44,26,48.44,26.29a12.1,12.1,0,0,0,6.32,0c1.35-.37,30-8.42,55.86-32.82l12.1,13.31a12,12,0,0,0,17.76-16.14ZM128,219.38a126.38,126.38,0,0,1-37.09-21.23C65.09,176.69,52,147.71,52,112V62.24L170.87,193A126,126,0,0,1,128,219.38ZM228,56v56a144,144,0,0,1-8.23,49.16,12,12,0,0,1-11.28,7.92,11.86,11.86,0,0,1-4.08-.72,12,12,0,0,1-7.2-15.37A120.31,120.31,0,0,0,204,112V60H109.33a12,12,0,1,1,0-24H208A20,20,0,0,1,228,56Z',
  'status-NA': 'M180,128a12,12,0,0,1-12,12H88a12,12,0,0,1,0-24h80A12,12,0,0,1,180,128Zm56,0A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-24,0a84,84,0,1,0-84,84A84.09,84.09,0,0,0,212,128Z',
}

export function svgIcon(name: IconName, className = 'icon'): SVGSVGElement {
  const svg = svgEl('svg', {
    class: className,
    viewBox: '0 0 256 256',
    fill: 'currentColor',
    'aria-hidden': 'true',
    focusable: 'false',
  }) as SVGSVGElement
  svg.append(svgEl('path', { d: ICON_PATHS[name] }))
  return svg
}

export function coBrandLockup(variant: 'header' | 'footer' | 'showcase' = 'showcase'): HTMLElement {
  const left = elClass('span', 'cobrand-left', UI_COPY.brand.partnerLeft)
  left.dataset.partner = 'left'
  const x = elClass('span', 'cobrand-x', '×')
  x.setAttribute('aria-hidden', 'true')
  const right = elClass('span', 'cobrand-right', UI_COPY.brand.partnerRight)
  right.dataset.partner = 'right'
  const wrap = elClass('span', `cobrand cobrand-${variant}`, left, x, right)
  wrap.setAttribute('aria-label', UI_COPY.brand.partnerAria)
  return wrap
}

export function statusBadge(status: Status, labelText?: string) {
  const text = labelText ?? policy?.statusLabels?.[status] ?? status
  return elClass(
    'span',
    `status-badge ${status}`,
    svgIcon(`status-${status}` as IconName, 'icon status-icon'),
    el('span', text),
  )
}

export function button(text: string, click: () => void, style = '') {
  const b = el('button', text)
  b.type = 'button'
  b.className = style === 'primary' ? 'btn btn-primary primary'
    : style === 'link' || style.startsWith('link ') ? style
    : style ? `btn ${style}` : 'btn'
  b.onclick = click
  return b
}

export function details(title: string | Node, ...body: (Node | string)[]) {
  const summary = el('summary', title, svgIcon('chevron-down', 'icon chevron'))
  return el('details', summary, ...body)
}

export function radio(name: string, code: string, checked: boolean, onChange: () => void) {
  const field = el('input')
  field.type = 'radio'
  field.autocomplete = 'off'
  field.name = name
  field.value = code
  field.checked = checked
  field.onchange = onChange
  return field
}

export function sourceLink(id: string, pin = '') {
  const entry = policy.sources[id]
  const label = [entry?.title ?? id, pin].filter(Boolean).join(' · ')
  const link = el('a', label, svgIcon('external', 'icon icon-xs'))
  link.className = 'source-link'
  link.href = entry?.url ?? '#'
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.title = 'Mở liên kết ngoài ở tab mới · Không gửi dữ liệu phiên'
  link.setAttribute('aria-label', `${label} (mở tab mới · không gửi dữ liệu phiên)`)
  return link
}

export function source(id: string, pin = '') {
  return el('li', sourceLink(id, pin))
}

const reducedMotionMql = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null

export function prefersReducedMotion(): boolean {
  return Boolean(reducedMotionMql?.matches)
}

export function scrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? 'auto' : 'smooth'
}

// ---- Premium motion helpers (CSS-only animations need one trigger) ----

export function raf(cb: (t: number) => void): void {
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(cb)
  else cb(0)
}

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now()
}

export function animateCount(el: HTMLElement, target: number, durationMs = 600): () => void {
  if (!el || !Number.isFinite(target)) return () => {}
  const final = Math.max(0, Math.floor(target))
  const reduced = prefersReducedMotion()
  if (reduced || final <= 0) {
    el.textContent = String(final)
    return () => {}
  }
  let cancelled = false
  const start = nowMs()
  const tick = (at: number) => {
    if (cancelled) return
    const t = Math.min(1, (at - start) / durationMs)
    const eased = 1 - Math.pow(1 - t, 3)
    el.textContent = String(Math.round(final * eased))
    if (t < 1) raf(tick)
    else el.textContent = String(final)
  }
  raf(tick)
  return () => { cancelled = true }
}

let revealObserver: IntersectionObserver | null = null
export function observeReveal(root: ParentNode): void {
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('.reveal'))
  if (!nodes.length) return
  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined' || typeof window === 'undefined') {
    for (const node of nodes) {
      node.classList.remove('is-reveal-pending')
      node.classList.add('is-revealed')
    }
    return
  }
  const vh = window.innerHeight || document.documentElement?.clientHeight || 800
  revealObserver ??= new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) {
        const target = e.target as HTMLElement
        target.classList.remove('is-reveal-pending')
        target.classList.add('is-revealed')
        revealObserver?.unobserve(target)
      }
    }
  }, { rootMargin: '0px 0px 32px 0px', threshold: 0.04 })

  const toReveal: HTMLElement[] = []
  const toPending: HTMLElement[] = []
  for (const node of nodes) {
    if (node.classList.contains('is-revealed')) continue
    const rect = typeof node.getBoundingClientRect === 'function' ? node.getBoundingClientRect() : null
    // Only stage elements genuinely below the initial fold so above-the-fold content never flickers or jumps.
    if (!rect || rect.height === 0 || rect.top <= vh * 0.96) toReveal.push(node)
    else toPending.push(node)
  }
  for (const node of toReveal) {
    node.classList.remove('is-reveal-pending')
    node.classList.add('is-revealed')
  }
  for (const node of toPending) {
    node.classList.add('is-reveal-pending')
    revealObserver.observe(node)
  }
}

export function tagReveal(root: ParentNode): void {
  const selectors = ['.d1a-fs-col', '.priority-card', '.info-pillar-card', '.unknown-card', '.status-guide-card']
  for (const sel of selectors) root.querySelectorAll(sel).forEach(el => el.classList.add('reveal'))
}

type ViewTransitionLike = {
  ready?: Promise<unknown>
  finished?: Promise<unknown>
}

export function withViewTransition(update: () => void): void {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => ViewTransitionLike | undefined
  }
  if (prefersReducedMotion() || typeof doc.startViewTransition !== 'function') {
    update()
    return
  }
  const transition = doc.startViewTransition(update)
  // A newer transition skips an active one; consume those rejections so rapid navigation stays error-free.
  void transition?.ready?.catch(() => {})
  void transition?.finished?.catch(() => {})
}

