import { inflateRawSync } from 'node:zlib'

/** Minimal ZIP reader for test assertions (central directory + stored/deflated entries). */
export function readZip(bytes: Uint8Array): Map<string, Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let eocd = -1
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65_557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i
      break
    }
  }
  if (eocd < 0) throw new Error('ZIP EOCD not found')
  const count = view.getUint16(eocd + 10, true)
  let pos = view.getUint32(eocd + 16, true)
  const entries = new Map<string, Uint8Array>()
  const decoder = new TextDecoder('utf-8')
  for (let n = 0; n < count; n++) {
    if (view.getUint32(pos, true) !== 0x02014b50) throw new Error('Bad central directory signature')
    const method = view.getUint16(pos + 10, true)
    const compSize = view.getUint32(pos + 20, true)
    const nameLen = view.getUint16(pos + 28, true)
    const extraLen = view.getUint16(pos + 30, true)
    const commentLen = view.getUint16(pos + 32, true)
    const localOffset = view.getUint32(pos + 42, true)
    const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLen))
    pos += 46 + nameLen + extraLen + commentLen

    if (view.getUint32(localOffset, true) !== 0x04034b50) throw new Error('Bad local header signature')
    const localNameLen = view.getUint16(localOffset + 26, true)
    const localExtraLen = view.getUint16(localOffset + 28, true)
    const dataStart = localOffset + 30 + localNameLen + localExtraLen
    const comp = bytes.subarray(dataStart, dataStart + compSize)
    if (method === 0) entries.set(name, comp.slice())
    else if (method === 8) entries.set(name, new Uint8Array(inflateRawSync(comp)))
    else throw new Error(`Unsupported ZIP method ${method}`)
  }
  return entries
}

export function zipText(entries: Map<string, Uint8Array>, name: string): string {
  const data = entries.get(name)
  if (!data) throw new Error(`Missing ZIP entry ${name}`)
  return new TextDecoder('utf-8').decode(data)
}

export function xmlText(xml: string): string {
  const parts: string[] = []
  for (const match of xml.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>/g)) parts.push(match[1])
  return parts
    .join('')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'")
}
