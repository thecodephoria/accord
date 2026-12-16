import '../../styles/pages.css'
import type { InfoPageContext } from '../app'
import type { InfoPageId } from '../home'
import { renderMethodPage } from './method'
import { renderScopePage } from './scope'

export type { InfoPageContext, InfoPageId }

export function renderPage(pageId: InfoPageId, ctx: InfoPageContext): HTMLElement | null {
  if (pageId === 'scope') return renderScopePage(ctx)
  if (pageId === 'method' || pageId === 'about') return renderMethodPage(ctx, 'overview')
  if (pageId === 'privacy') return renderMethodPage(ctx, 'privacy')
  if (pageId === 'transparency') return renderMethodPage(ctx, 'audit')
  return null
}
