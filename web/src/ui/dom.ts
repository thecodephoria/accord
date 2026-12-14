import { policy } from '../gate'

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, ...children: (Node | string)[]) {
  const node = document.createElement(tag)
  node.append(...children)
  return node
}

export function button(text: string, click: () => void, style = '') {
  const b = el('button', text)
  b.type = 'button'
  b.className = style
  b.onclick = click
  return b
}

export function details(title: string, ...body: (Node | string)[]) {
  return el('details', el('summary', title), ...body)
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

export function source(id: string, pin = '') {
  const { title, url } = policy.sources[id]
  const link = el('a', [title, pin].filter(Boolean).join(' · '))
  link.href = url
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.onclick = () => confirm('Mở văn bản ở trang bên ngoài? Trang đó có thể ghi nhận lượt truy cập. Câu trả lời không được gửi đi.')
  return el('li', link)
}
