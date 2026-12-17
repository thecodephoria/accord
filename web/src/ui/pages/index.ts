import { renderAboutPage } from '../about-contact'
import type { InfoPageContext } from '../app'
import type { InfoPageId } from '../home'
import { renderPrivacyPage } from './privacy'
import { renderScopePage } from './scope'

export type { InfoPageContext, InfoPageId }

export function renderPage(pageId: InfoPageId, ctx: InfoPageContext): HTMLElement | null {
  if (pageId === 'scope') return renderScopePage(ctx)
  if (pageId === 'privacy') return renderPrivacyPage(ctx)
  if (pageId === 'about') return renderAboutPage(ctx)
  if (pageId === 'transparency') return renderAboutPage(ctx, { openTech: true })
  return null
}
