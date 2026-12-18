import type { MarketplaceCode, MarketplaceInfo, ExtractedProductInfo } from './types'

// Amazon marketplace configurations
export const MARKETPLACES: Record<MarketplaceCode, MarketplaceInfo> = {
  US: { code: 'US', domain: 'amazon.com', name: 'Amazon.com (US)', currency: 'USD', currencySymbol: '$', language: 'en' },
  UK: { code: 'UK', domain: 'amazon.co.uk', name: 'Amazon.co.uk (UK)', currency: 'GBP', currencySymbol: '£', language: 'en' },
  DE: { code: 'DE', domain: 'amazon.de', name: 'Amazon.de (Germany)', currency: 'EUR', currencySymbol: '€', language: 'de' },
  FR: { code: 'FR', domain: 'amazon.fr', name: 'Amazon.fr (France)', currency: 'EUR', currencySymbol: '€', language: 'fr' },
  IT: { code: 'IT', domain: 'amazon.it', name: 'Amazon.it (Italy)', currency: 'EUR', currencySymbol: '€', language: 'it' },
  ES: { code: 'ES', domain: 'amazon.es', name: 'Amazon.es (Spain)', currency: 'EUR', currencySymbol: '€', language: 'es' },
  SA: { code: 'SA', domain: 'amazon.sa', name: 'Amazon.sa (Saudi Arabia)', currency: 'SAR', currencySymbol: 'ر.س', language: 'ar' },
  AE: { code: 'AE', domain: 'amazon.ae', name: 'Amazon.ae (UAE)', currency: 'AED', currencySymbol: 'د.إ', language: 'ar' },
  JP: { code: 'JP', domain: 'amazon.co.jp', name: 'Amazon.co.jp (Japan)', currency: 'JPY', currencySymbol: '¥', language: 'ja' },
}

// Domain to marketplace mapping
const DOMAIN_TO_MARKETPLACE: Record<string, MarketplaceCode> = {
  'amazon.com': 'US',
  'amazon.co.uk': 'UK',
  'amazon.de': 'DE',
  'amazon.fr': 'FR',
  'amazon.it': 'IT',
  'amazon.es': 'ES',
  'amazon.sa': 'SA',
  'amazon.ae': 'AE',
  'amazon.co.jp': 'JP',
  // Also handle www. variants
  'www.amazon.com': 'US',
  'www.amazon.co.uk': 'UK',
  'www.amazon.de': 'DE',
  'www.amazon.fr': 'FR',
  'www.amazon.it': 'IT',
  'www.amazon.es': 'ES',
  'www.amazon.sa': 'SA',
  'www.amazon.ae': 'AE',
  'www.amazon.co.jp': 'JP',
}

// URL patterns for ASIN extraction
const URL_PATTERNS = [
  // /dp/ASIN or /gp/product/ASIN
  /\/dp\/([A-Z0-9]{10})/i,
  /\/gp\/product\/([A-Z0-9]{10})/i,
  // /ASIN/ in path
  /\/([A-Z0-9]{10})(?:\/|\?|$)/,
  // asin=ASIN in query
  /[?&]asin=([A-Z0-9]{10})/i,
  // /product/ASIN/
  /\/product\/([A-Z0-9]{10})/i,
]

/**
 * Normalize URL by ensuring it has a protocol
 */
function normalizeURL(url: string): string {
  let trimmed = url.trim()
  if (!trimmed) return ''

  // If it doesn't start with http:// or https://, prepend https://
  if (!/^https?:\/\//i.test(trimmed)) {
    // If it starts with // (protocol-relative), add https:
    if (trimmed.startsWith('//')) {
      return `https:${trimmed}`
    }
    return `https://${trimmed}`
  }
  return trimmed
}

/**
 * Extract ASIN from an Amazon product URL
 */
export function extractASIN(url: string): string | null {
  try {
    const normalized = normalizeURL(url)
    const urlObj = new URL(normalized)

    // Try each pattern
    for (const pattern of URL_PATTERNS) {
      // Check pathname
      const pathMatch = urlObj.pathname.match(pattern)
      if (pathMatch && pathMatch[1]) {
        const candidate = pathMatch[1].toUpperCase()
        if (isValidASIN(candidate)) return candidate
      }

      // Check search params
      const searchMatch = urlObj.search.match(pattern)
      if (searchMatch && searchMatch[1]) {
        const candidate = searchMatch[1].toUpperCase()
        if (isValidASIN(candidate)) return candidate
      }
    }

    // Fallback: search the whole URL string if URL patterns didn't match via URL object
    // useful for some edge cases where URL parsing might be tricky
    for (const pattern of URL_PATTERNS) {
      const match = normalized.match(pattern)
      if (match && match[1]) {
        const candidate = match[1].toUpperCase()
        if (isValidASIN(candidate)) return candidate
      }
    }

    return null
  } catch {
    // Last resort: regex match on the raw string
    const trimmed = url.trim()
    for (const pattern of URL_PATTERNS) {
      const match = trimmed.match(pattern)
      if (match && match[1]) {
        const candidate = match[1].toUpperCase()
        if (isValidASIN(candidate)) return candidate
      }
    }
    return null
  }
}

/**
 * Validate ASIN format (10 alphanumeric chars)
 */
export function isValidASIN(asin: string): boolean {
  return /^[A-Z0-9]{10}$/i.test(asin)
}

/**
 * Extract marketplace from URL
 */
export function extractMarketplace(url: string): MarketplaceCode | null {
  try {
    const normalized = normalizeURL(url)
    const urlObj = new URL(normalized)
    const hostname = urlObj.hostname.toLowerCase()

    // Direct domain match
    if (DOMAIN_TO_MARKETPLACE[hostname]) {
      return DOMAIN_TO_MARKETPLACE[hostname]
    }

    // Check for regional subdomains (e.g., amazon.com.mx, etc.)
    for (const [domain, code] of Object.entries(DOMAIN_TO_MARKETPLACE)) {
      if (hostname.includes(domain)) {
        return code
      }
    }

    return null
  } catch {
    return null
  }
}

/**
 * Validate if URL is a supported Amazon product URL
 */
export function isValidAmazonProductURL(url: string): boolean {
  try {
    const normalized = normalizeURL(url)
    const urlObj = new URL(normalized)
    const hostname = urlObj.hostname.toLowerCase()

    // Check if it's an Amazon domain
    const isAmazonDomain = Object.keys(DOMAIN_TO_MARKETPLACE).some(domain =>
      hostname.includes(domain)
    )

    if (!isAmazonDomain) return false

    // Check if it has a valid ASIN
    const asin = extractASIN(normalized)
    return asin !== null
  } catch {
    return false
  }
}

/**
 * Parse Amazon product URL and extract all available info
 */
export function parseAmazonURL(url: string): ExtractedProductInfo | null {
  const asin = extractASIN(url)
  const marketplace = extractMarketplace(url)

  if (!asin || !marketplace) {
    return null
  }

  return {
    asin: asin.toUpperCase(),
    marketplace,
    originalUrl: url.trim(),
    extractedAt: new Date().toISOString(),
  }
}

/**
 * Get marketplace info by code
 */
export function getMarketplaceInfo(code: MarketplaceCode): MarketplaceInfo {
  return MARKETPLACES[code]
}

/**
 * Get all supported marketplaces
 */
export function getSupportedMarketplaces(): MarketplaceInfo[] {
  return Object.values(MARKETPLACES)
}

/**
 * Format URL for display (clean tracking params)
 */
export function cleanAmazonURL(url: string): string {
  try {
    new URL(url) // validate URL
    const asin = extractASIN(url)
    const marketplace = extractMarketplace(url)

    if (!asin || !marketplace) return url

    const marketplaceInfo = MARKETPLACES[marketplace]
    // Build clean URL: https://domain/dp/ASIN
    return `https://${marketplaceInfo.domain}/dp/${asin}`
  } catch {
    return url
  }
}

/**
 * Generate search URL for ASIN on a specific marketplace
 */
export function generateMarketplaceURL(asin: string, marketplace: MarketplaceCode): string {
  const info = MARKETPLACES[marketplace]
  return `https://${info.domain}/dp/${asin}`
}