import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { parseAmazonURL, getMarketplaceInfo, cleanAmazonURL } from '../../utils/urlParser'
import type { ExtractedProductInfo, MarketplaceCode, AnalyzedProduct } from '../../utils/types'
import useStore from '../../store'

interface AnalyzerState {
  url: string
  extractedInfo: ExtractedProductInfo | null
  error: string | null
  isLoading: boolean
  showManualEntry: boolean
}

const Analyzer: React.FC = () => {
  const [state, setState] = useState<AnalyzerState>({
    url: '',
    extractedInfo: null,
    error: null,
    isLoading: false,
    showManualEntry: false,
  })

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value.trim()
    setState(prev => ({ ...prev, url, error: null, extractedInfo: null }))

    // We removed auto-extraction from here to avoid confusing the UI while typing
    // Analysis will now happen explicitly via the button or when the URL is clearly valid
    if (url && (url.includes('amazon.') || url.includes('/dp/') || url.includes('/gp/'))) {
       // Minimal check to avoid constant error messages while typing
    }
  }

  const handleAnalyze = () => {
    const { url } = state
    if (!url) {
      setState(prev => ({ ...prev, error: 'الرجاء إدخال رابط منتج أمازون' }))
      return
    }

    setState(prev => ({ ...prev, isLoading: true, error: null }))

    // Simulate a small delay for better UX
    setTimeout(async () => {
      const extracted = parseAmazonURL(url)

      if (extracted) {
        // Save extracted product to IndexedDB so ProductDetail can find it
        try {
          const analyzedProduct: AnalyzedProduct = {
            id: `${extracted.asin}-${extracted.marketplace}-${Date.now()}`,
            asin: extracted.asin,
            marketplace: extracted.marketplace,
            originalUrl: extracted.originalUrl,
            productDetails: {
              asin: extracted.asin,
              marketplace: extracted.marketplace,
              originalUrl: extracted.originalUrl,
              dataSource: 'manual', // Extracted from URL, not API
              fetchedAt: new Date().toISOString(),
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }

          const { putAll } = useStore.getState()
          const existingProducts = useStore.getState().analyzedProducts || []
          const updatedProducts = [...existingProducts.filter(p => p.id !== analyzedProduct.id), analyzedProduct]
          await putAll('analyzedProducts' as any, updatedProducts)
        } catch (error) {
          console.error('Failed to save extracted product:', error)
        }

        setState(prev => ({
          ...prev,
          extractedInfo: extracted,
          isLoading: false,
          error: null,
          showManualEntry: false,
        }))
      } else {
        // Check if it's even an Amazon domain
        const hasAmazon = /amazon\.(com|sa|ae|co\.uk|de|fr|it|es|co\.jp)/i.test(url)

        setState(prev => ({
          ...prev,
          isLoading: false,
          error: hasAmazon
            ? 'تم التعرف على نطاق أمازون ولكن فشلنا في استخراج ASIN. يرجى التأكد من أن الرابط لصفحة منتج.'
            : 'عذراً، هذا الرابط لا يبدو كرابط منتج أمازون صالح من المتاجر المدعومة.',
          showManualEntry: true,
        }))
      }
    }, 600)
  }

  const handleManualEntry = () => {
    setState(prev => ({ ...prev, showManualEntry: true }))
  }

  const handleClear = () => {
    setState({
      url: '',
      extractedInfo: null,
      error: null,
      isLoading: false,
      showManualEntry: false,
    })
  }

  return (
    <div className="min-h-screen bg-amazon-dark/50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-amazon-orange mb-2">محلل روابط أمازون</h1>
          <p className="text-amazon-orange/70">
            أدخل رابط أي منتج من متاجر أمازون العالمية لاستخراج ASIN والمتجر وتحليل الربحية
          </p>
        </div>

        {/* URL Input Card */}
        <div className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl p-6 mb-6">
          <div className="mb-4">
            <label className="block text-amazon-orange font-medium mb-2">
              رابط منتج أمازون
            </label>
            <div className="relative">
              <input
                type="url"
                value={state.url}
                onChange={handleUrlChange}
                placeholder="https://amazon.com/dp/B08N5WRWNW أو https://amazon.sa/dp/B08N5WRWNW"
                className="w-full px-4 py-3 bg-amazon-dark/30 border border-amazon-orange/30 rounded-xl text-white placeholder-amazon-orange/40 focus:outline-none focus:border-amazon-orange focus:ring-2 focus:ring-amazon-orange/20 transition-all"
                dir="ltr"
              />
              {state.url && (
                <button
                  onClick={handleClear}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-amazon-orange/60 hover:text-amazon-orange transition-colors"
                  aria-label="مسح الرابط"
                >
                  ✕
                </button>
              )}
            </div>
            {state.error && (
              <p className="mt-2 text-red-400 text-sm flex items-center gap-2">
                <span>⚠️</span>
                {state.error}
              </p>
            )}
          </div>

          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleAnalyze}
              disabled={!state.url || state.isLoading}
              className="flex-1 min-w-[150px] px-6 py-3 bg-amazon-orange text-white font-medium rounded-xl hover:bg-amazon-orange/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {state.isLoading ? 'جاري التحليل...' : 'تحليل الرابط'}
            </button>
            {state.showManualEntry && !state.extractedInfo && (
              <button
                onClick={handleManualEntry}
                className="px-6 py-3 bg-amazon-dark/30 border border-amazon-orange/30 text-amazon-orange font-medium rounded-xl hover:bg-amazon-orange/10 transition-colors"
              >
                إدخال يدوي
              </button>
            )}
          </div>

          {/* Supported marketplaces */}
          <div className="mt-6 pt-4 border-t border-amazon-orange/10">
            <p className="text-amazon-orange/50 text-sm mb-3">المتاجر المدعومة:</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries({
                US: '🇺🇸 US',
                UK: '🇬🇧 UK',
                DE: '🇩🇪 DE',
                FR: '🇫🇷 FR',
                IT: '🇮🇹 IT',
                ES: '🇪🇸 ES',
                SA: '🇸🇦 SA',
                AE: '🇦🇪 AE',
                JP: '🇯🇵 JP',
              }).map(([code, label]) => (
                <span
                  key={code}
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    state.extractedInfo?.marketplace === code
                      ? 'bg-amazon-orange/20 text-amazon-orange border border-amazon-orange/30'
                      : 'bg-amazon-dark/30 text-amazon-orange/50 border border-amazon-orange/10'
                  }`}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Extracted Info Card */}
        {state.extractedInfo && (
          <div className="bg-white/5 backdrop-blur-xl border border-amazon-green/30 rounded-2xl p-6 mb-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-amazon-green flex items-center gap-2">
                <span>✅</span>
                تم استخراج المعلومات بنجاح
              </h2>
              <span className="text-sm text-amazon-orange/60">الرابط نظيف</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-amazon-dark/30 rounded-xl p-4 border border-amazon-green/20">
                <p className="text-amazon-orange/60 text-sm mb-1">ASIN</p>
                <p className="text-white font-mono text-lg font-bold">{state.extractedInfo.asin}</p>
              </div>
              <div className="bg-amazon-dark/30 rounded-xl p-4 border border-amazon-green/20">
                <p className="text-amazon-orange/60 text-sm mb-1">المتجر</p>
                <p className="text-white font-medium">
                  {getMarketplaceInfo(state.extractedInfo.marketplace).name}
                </p>
              </div>
              <div className="bg-amazon-dark/30 rounded-xl p-4 border border-amazon-green/20">
                <p className="text-amazon-orange/60 text-sm mb-1">العملة</p>
                <p className="text-white font-medium">
                  {getMarketplaceInfo(state.extractedInfo.marketplace).currencySymbol}
                  {getMarketplaceInfo(state.extractedInfo.marketplace).currency}
                </p>
              </div>
            </div>

            <div className="mb-4">
              <p className="text-amazon-orange/60 text-sm mb-1">الرابط النظيف</p>
              <div className="bg-amazon-dark/30 rounded-xl p-3 border border-amazon-orange/20 font-mono text-sm text-amazon-orange/80 break-all">
                {cleanAmazonURL(state.extractedInfo.originalUrl)}
              </div>
            </div>

            <div className="flex gap-3 flex-wrap">
              <Link
                to={`/analyzer/detail/${state.extractedInfo.asin}/${state.extractedInfo.marketplace}`}
                className="flex-1 min-w-[150px] px-6 py-3 bg-amazon-green text-white font-medium rounded-xl text-center hover:bg-amazon-green/90 transition-colors"
              >
                الانتقال لتفاصيل المنتج وتحليل الربحية
              </Link>
              <button
                onClick={handleClear}
                className="px-6 py-3 bg-amazon-dark/30 border border-amazon-orange/30 text-amazon-orange font-medium rounded-xl hover:bg-amazon-orange/10 transition-colors"
              >
                تحليل رابط آخر
              </button>
            </div>

            <p className="mt-4 text-sm text-amazon-orange/50">
              ملاحظة: تم استخراج ASIN والمتجر من الرابط فقط. لجلب تفاصيل المنتج (الاسم، الصورة، السعر، التقييم)،
              ستحتاج إلى تكامل مع Amazon Product Advertising API أو إدخال البيانات يدوياً في الصفحة التالية.
            </p>
          </div>
        )}

        {/* Manual Entry Form */}
        {state.showManualEntry && !state.extractedInfo && (
          <div className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl p-6 mb-6 animate-fade-in">
            <h2 className="text-xl font-bold text-amazon-orange mb-4 flex items-center gap-2">
              <span>✏️</span>
              إدخال بيانات المنتج يدوياً
            </h2>
            <p className="text-amazon-orange/60 mb-6">
              لم نتمكن من استخراج ASIN من الرابط. يرجى إدخال ASIN (10 أحرف/أرقام) يدوياً مع اختيار المتجر.
            </p>

            <ManualEntryForm onSuccess={handleAnalyze} />
          </div>
        )}

        {/* Recent Analyses */}
        <RecentAnalyses />
      </div>
    </div>
  )
}

// Manual Entry Form Component
const ManualEntryForm: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
  const [asin, setAsin] = useState('')
  const [marketplace, setMarketplace] = useState<MarketplaceCode>('US')
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!asin || asin.length !== 10 || !/^[A-Z0-9]{10}$/i.test(asin)) {
      setError('ASIN يجب أن يكون 10 أحرف/أرقام')
      return
    }

    const uppercaseAsin = asin.toUpperCase()
    const url = `https://${marketplace === 'US' ? 'amazon.com' : `amazon.${marketplace.toLowerCase() === 'uk' ? 'co.uk' : marketplace.toLowerCase()}`}/dp/${uppercaseAsin}`

    try {
      const analyzedProduct: AnalyzedProduct = {
        id: `${uppercaseAsin}-${marketplace}-${Date.now()}`,
        asin: uppercaseAsin,
        marketplace: marketplace,
        originalUrl: url,
        productDetails: {
          asin: uppercaseAsin,
          marketplace: marketplace,
          originalUrl: url,
          dataSource: 'manual',
          fetchedAt: new Date().toISOString(),
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      const { putAll } = useStore.getState()
      const existingProducts = useStore.getState().analyzedProducts || []
      const updatedProducts = [...existingProducts.filter(p => p.id !== analyzedProduct.id), analyzedProduct]
      await putAll('analyzedProducts' as any, updatedProducts)
      onSuccess()
    } catch (err) {
      setError('فشل في حفظ البيانات: ' + (err instanceof Error ? err.message : 'خطأ غير معروف'))
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
      <div>
        <label className="block text-amazon-orange font-medium mb-2">ASIN</label>
        <input
          type="text"
          value={asin}
          onChange={(e) => setAsin(e.target.value.toUpperCase())}
          placeholder="مثال: B08N5WRWNW"
          maxLength={10}
          className="w-full px-4 py-3 bg-amazon-dark/30 border border-amazon-orange/30 rounded-xl text-white placeholder-amazon-orange/40 focus:outline-none focus:border-amazon-orange"
          style={{ textTransform: 'uppercase' }}
        />
      </div>

      <div>
        <label className="block text-amazon-orange font-medium mb-2">المتجر</label>
        <select
          value={marketplace}
          onChange={(e) => setMarketplace(e.target.value as MarketplaceCode)}
          className="w-full px-4 py-3 bg-amazon-dark/30 border border-amazon-orange/30 rounded-xl text-white focus:outline-none focus:border-amazon-orange"
        >
          <option value="US">🇺🇸 Amazon.com (US)</option>
          <option value="UK">🇬🇧 Amazon.co.uk (UK)</option>
          <option value="DE">🇩🇪 Amazon.de (Germany)</option>
          <option value="FR">🇫🇷 Amazon.fr (France)</option>
          <option value="IT">🇮🇹 Amazon.it (Italy)</option>
          <option value="ES">🇪🇸 Amazon.es (Spain)</option>
          <option value="SA">🇸🇦 Amazon.sa (Saudi Arabia)</option>
          <option value="AE">🇦🇪 Amazon.ae (UAE)</option>
          <option value="JP">🇯🇵 Amazon.co.jp (Japan)</option>
        </select>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        className="w-full px-6 py-3 bg-amazon-orange text-white font-medium rounded-xl hover:bg-amazon-orange/90 transition-colors"
      >
        متابعة بالبيانات اليدوية
      </button>
    </form>
  )
}

// Recent Analyses Component
const RecentAnalyses: React.FC = () => {
  const analyzedProducts = useStore(state => state.analyzedProducts || [])

  if (analyzedProducts.length === 0) return null

  const recent = [...analyzedProducts]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-amazon-orange">التحليلات الحديثة</h2>
        <Link to="/analyzer/comparison" className="text-amazon-orange/70 hover:text-amazon-orange text-sm">
          عرض الكل والمقارنة →
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {recent.map((product) => (
          <Link
            key={product.id}
            to={`/analyzer/detail/${product.asin}/${product.marketplace}`}
            className="bg-amazon-dark/30 border border-amazon-orange/10 rounded-xl p-4 hover:border-amazon-orange/30 transition-colors"
          >
            <div className="flex items-start gap-3">
              {product.productDetails.imageUrl && (
                <img
                  src={product.productDetails.imageUrl}
                  alt={product.productDetails.title || product.asin}
                  className="w-16 h-16 object-cover rounded-lg"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium truncate">
                  {product.productDetails.title || `منتج ${product.asin}`}
                </p>
                <p className="text-amazon-orange/60 text-sm">
                  {product.marketplace} • {product.asin}
                </p>
                {product.profitability && (
                  <p className="text-amazon-green text-sm font-medium mt-1">
                    ربح: {product.profitability.netProfit.toFixed(2)} {product.profitability.inputs.currency}
                  </p>
                )}
                <p className="text-amazon-orange/40 text-xs mt-1">
                  {new Date(product.createdAt).toLocaleDateString('ar-SA')}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default Analyzer