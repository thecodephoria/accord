import '../../styles/pages.css'
import type { InfoPageContext } from '../app'
import type { InfoPageId } from '../home'
import { renderScopePage } from './scope'
import { renderPrivacyPage } from './privacy'
import { renderTransparencyPage } from './transparency'

export type { InfoPageContext, InfoPageId }

export function renderPage(pageId: InfoPageId, ctx: InfoPageContext): HTMLElement | null {
  if (pageId === 'scope') return renderScopePage(ctx)
  if (pageId === 'privacy') return renderPrivacyPage(ctx)
  if (pageId === 'transparency') return renderTransparencyPage(ctx)
  return null
}
