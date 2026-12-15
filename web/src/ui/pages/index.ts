import '../../styles/pages.css'
import type { InfoPageContext } from '../app'
import type { InfoPageId } from '../home'
import { renderScopePage } from './scope'

export type { InfoPageContext, InfoPageId }

export function renderPage(pageId: InfoPageId, ctx: InfoPageContext): HTMLElement | null {
  if (pageId === 'scope') return renderScopePage(ctx)
  return null
}
