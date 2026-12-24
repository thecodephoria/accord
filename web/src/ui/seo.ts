export const SITE_URL = 'https://tuanthuso.qoreveil.com'
export const PUBLISHER_URL = 'https://qoreveil.com'
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`

export type SeoPageKey = 'home' | 'scope' | 'privacy' | 'about' | 'contact'

export interface SeoRouteMeta {
  key: SeoPageKey
  path: string
  title: string
  description: string
  h1: string
  lead: string
  bullets: readonly string[]
}

export const SEO_ROUTES: Record<SeoPageKey, SeoRouteMeta> = {
  home: {
    key: 'home',
    path: '/',
    title: 'Tuân thủ số · Qoreveil × Luật Tân Sơn',
    description:
      'Tự kiểm tra nghĩa vụ pháp lý về dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng theo luật Việt Nam trong 10 phút. Miễn phí, 100% chạy trên máy bạn.',
    h1: 'Tự kiểm tra nghĩa vụ pháp lý về dữ liệu trong 10 phút.',
    lead: 'Rà soát dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng theo luật Việt Nam. Miễn phí, không đăng nhập, 100% chạy trên máy bạn.',
    bullets: [
      'Phù hợp hộ kinh doanh, SME, nhóm sản phẩm công nghệ/AI và doanh nghiệp lớn.',
      'Sàng lọc một lần cho toàn bộ hoạt động số, trả lời đúng chuyên đề áp dụng và nhận 3 việc ưu tiên kèm điều khoản luật.',
      'Xuất báo cáo PDF A4, Word hoặc Markdown ngay trên trình duyệt — tự xóa khi đóng tab.',
    ],
  },
  scope: {
    key: 'scope',
    path: '/scope',
    title: 'Luật An ninh dữ liệu 39/2026/QH16 · Tuân thủ số',
    description:
      'Luật An ninh dữ liệu 39/2026/QH16 (dự kiến hiệu lực 01/07/2027), 14 văn bản luật đang áp dụng và cách đọc 6 trạng thái kết quả tự rà soát.',
    h1: 'Phạm vi & Pháp lý',
    lead: '14 văn bản luật đang áp dụng, 1 văn bản sắp có hiệu lực và cách đọc 6 trạng thái kết quả.',
    bullets: [
      'Đối chiếu các nhóm: dữ liệu cá nhân, dữ liệu số, an ninh mạng, trí tuệ nhân tạo và tra cứu xử phạt.',
      'Mỗi nghĩa vụ trả về 1 trong 6 trạng thái (GAP, REVIEW, UNKNOWN, OK, EXEMPT, NA) kèm điều khoản luật gốc.',
      'Không chấm điểm %, không cấp nhãn chứng nhận tuân thủ và không thay thế tư vấn pháp lý.',
    ],
  },
  privacy: {
    key: 'privacy',
    path: '/privacy',
    title: 'Quyền riêng tư · Tuân thủ số',
    description:
      'Câu trả lời và tệp PDF chỉ xử lý cục bộ trên thiết bị của bạn, không gửi về máy chủ. Không tài khoản, không cookie, không theo dõi.',
    h1: 'Quyền riêng tư',
    lead: 'Câu trả lời và tệp PDF chỉ xử lý trên thiết bị của bạn, không gửi về máy chủ.',
    bullets: [
      'Không tài khoản, không yêu cầu nhập tên công ty, mã số thuế hay dữ liệu khách hàng thật.',
      'Chính sách CSP connect-src \'none\', 0 cookie, 0 localStorage, 0 IndexedDB; chỉ lưu tạm phiên trong sessionStorage của tab (không lưu mẫu T101/T01), tự xóa khi đóng tab hoặc sau 8 giờ.',
      'Báo cáo PDF, Word và Markdown được tạo trực tiếp trên trình duyệt của bạn.',
    ],
  },
  about: {
    key: 'about',
    path: '/about',
    title: 'Giới thiệu & Minh bạch · Tuân thủ số',
    description:
      'Công cụ cộng đồng miễn phí do Qoreveil và Công ty TNHH Luật Tân Sơn phát triển, minh bạch phương pháp đối chiếu và kiểm chứng logic Lean 4.',
    h1: 'Giới thiệu & Minh bạch',
    lead: 'Công cụ cộng đồng miễn phí do Qoreveil và Công ty TNHH Luật Tân Sơn phát triển, giúp hộ kinh doanh và doanh nghiệp hiểu rõ nghĩa vụ dữ liệu.',
    bullets: [
      'Miễn phí, độc lập, không quảng cáo và không nhận tài trợ từ nhà cung cấp hạ tầng hay AI.',
      'Mọi kết luận dẫn thẳng về điều khoản luật và câu đã chọn; khóa ngày đối chiếu rõ ràng.',
      'Cây quy tắc được kiểm chứng hình thức bằng Lean 4 (19 định lý L1–L19) và rà soát sổ 118 dòng.',
    ],
  },
  contact: {
    key: 'contact',
    path: '/contact',
    title: 'Liên hệ & Góp ý · Tuân thủ số',
    description:
      'Gửi góp ý câu chữ, nội dung pháp lý hoặc báo lỗi kỹ thuật cho Tuân thủ số (Qoreveil × Luật Tân Sơn) qua email.',
    h1: 'Liên hệ & Góp ý',
    lead: 'Gửi góp ý câu chữ, nội dung pháp lý hoặc báo lỗi qua ứng dụng email trên máy bạn.',
    bullets: [
      'Hỗ trợ các chủ đề: góp ý nội dung pháp lý, báo lỗi kỹ thuật, đề xuất cải thiện câu hỏi hoặc hợp tác.',
      'Chỉ mô tả chung — không đính kèm PDF kết quả hay dữ liệu khách hàng thật của đơn vị.',
      'Mở ứng dụng email trực tiếp hoặc sao chép địa chỉ và mẫu thư; không gửi biểu mẫu qua máy chủ.',
    ],
  },
}

export const INDEXABLE_SUBPAGES: readonly Exclude<SeoPageKey, 'home'>[] = [
  'scope',
  'privacy',
  'about',
  'contact',
]

export const ALL_SEO_PAGES: readonly SeoPageKey[] = ['home', ...INDEXABLE_SUBPAGES]

const PUBLISHER_NAME = 'Qoreveil × Công ty TNHH Luật Tân Sơn'
const WEBAPP_DESCRIPTION =
  'Công cụ tự kiểm tra nghĩa vụ pháp lý về dữ liệu số, dữ liệu cá nhân, AI và an ninh mạng theo pháp luật Việt Nam trong 10 phút. Miễn phí, 100% chạy cục bộ trên trình duyệt.'

export function canonicalUrlFor(key: SeoPageKey): string {
  const path = SEO_ROUTES[key].path
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
}

export function resolveRouteFromPath(pathname: string): 'home' | 'scope' | 'privacy' | 'about' | 'contact' | 'transparency' {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/scope') return 'scope'
  if (clean === '/privacy') return 'privacy'
  if (clean === '/about') return 'about'
  if (clean === '/transparency') return 'transparency'
  if (clean === '/contact') return 'contact'
  return 'home'
}

export function seoKeyFor(route: 'home' | 'scope' | 'privacy' | 'about' | 'contact' | 'transparency'): SeoPageKey {
  return route === 'transparency' ? 'about' : route
}

export function buildRouteJsonLd(key: SeoPageKey): Record<string, unknown> {
  const meta = SEO_ROUTES[key]
  const url = canonicalUrlFor(key)
  const publisher = {
    '@type': 'Organization',
    name: PUBLISHER_NAME,
    url: PUBLISHER_URL,
  }
  if (key === 'home') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'Tuân thủ số',
      url: `${SITE_URL}/`,
      alternateName: 'Qoreveil × Luật Tân Sơn',
      description: WEBAPP_DESCRIPTION,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      inLanguage: 'vi',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'VND',
      },
      publisher,
    }
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: meta.title,
    description: meta.description,
    inLanguage: 'vi',
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: 'Tuân thủ số',
      inLanguage: 'vi',
      publisher,
    },
    about: {
      '@type': 'WebApplication',
      name: 'Tuân thủ số',
      url: `${SITE_URL}/`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'VND',
      },
    },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: OG_IMAGE_URL,
    },
    publisher,
  }
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value, null, 2).replace(/</g, '\\u003c')
}

export function renderJsonLdScript(key: SeoPageKey): string {
  return `<script type="application/ld+json">\n${serializeJsonLd(buildRouteJsonLd(key))}\n  </script>`
}

export function renderSitemapXml(lastmod: string): string {
  const entries = ALL_SEO_PAGES.map(key => {
    const url = canonicalUrlFor(key)
    return [
      '  <url>',
      `    <loc>${url}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      '  </url>',
    ].join('\n')
  }).join('\n')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n')
}

export function syncDocumentSeo(route: 'home' | 'scope' | 'privacy' | 'about' | 'contact' | 'transparency'): void {
  if (typeof document === 'undefined') return
  const meta = SEO_ROUTES[seoKeyFor(route)]
  const url = canonicalUrlFor(meta.key)
  document.title = meta.title
  document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description)
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', url)
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', meta.title)
  document.querySelector('meta[property="og:description"]')?.setAttribute('content', meta.description)
  document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', meta.title)
  document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', meta.description)
  const jsonLd = document.querySelector('script[type="application/ld+json"]')
  if (jsonLd) jsonLd.textContent = serializeJsonLd(buildRouteJsonLd(meta.key))
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function escapeAttr(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function renderStaticMainHtml(key: SeoPageKey): string {
  const meta = SEO_ROUTES[key]
  const items = meta.bullets.map(item => `        <li>${escapeHtml(item)}</li>`).join('\n')
  return [
    `<article class="seo-static-fallback">`,
    `        <header class="page-hero${key === 'home' ? ' is-display' : ''}">`,
    `          <div class="page-hero-main">`,
    `            <h1 class="page-h1${key === 'home' ? ' is-display' : ''}">${escapeHtml(meta.h1)}</h1>`,
    `            <p class="page-lead${key === 'home' ? ' is-display' : ''}">${escapeHtml(meta.lead)}</p>`,
    `          </div>`,
    `        </header>`,
    `        <ul class="info-list">`,
    items,
    `        </ul>`,
    `        <p class="boot-status" role="status" aria-live="polite"><span class="boot-spinner" aria-hidden="true"></span><span>Đang chuẩn bị bảng đánh giá…</span></p>`,
    `      </article>`,
  ].join('\n')
}
