import { renderAboutPage } from '../about-contact'
import type { InfoPageContext } from '../app'

export function renderTransparencyPage(ctx: InfoPageContext): HTMLElement {
  return renderAboutPage(ctx, { openTech: true })
}
