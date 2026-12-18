import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getMarketplaceInfo } from '../../utils/urlParser'
import type { AnalyzedProduct } from '../../utils/types'
import useStore from '../../store'

const ProductComparison: React.FC = () => {
  const navigate = useNavigate()
  const [selectedProducts, setSelectedProducts] = useState<AnalyzedProduct[]>([])
  const [comparisonMode, setComparisonMode] = useState<'detailed' | 'summary'>('detailed')
  const [searchTerm, setSearchTerm] = useState('')

  // Get all analyzed products from store
  const analyzedProducts = useStore(state => state.analyzedProducts) || []

  // Filter products based on search
  const filteredProducts = analyzedProducts
    .filter(p => {
      const title = p.productDetails?.title?.toLowerCase() || ''
      const asin = p.asin.toLowerCase()
      const marketplace = getMarketplaceInfo(p.marketplace).name.toLowerCase()
      const term = searchTerm.toLowerCase()
      return title.includes(term) || asin.includes(term) || marketplace.includes(term)
    })
    .sort((a, b) => new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime())

  // Get marketplace info for a product
  const getMarketplace = (product: AnalyzedProduct) => getMarketplaceInfo(product.marketplace)

  // Toggle product selection
  const toggleProduct = (product: AnalyzedProduct) => {
    setSelectedProducts(prev => {
      if (prev.some(p => p.id === product.id)) {
        return prev.filter(p => p.id !== product.id)
      }
      if (prev.length >= 4) {
        alert('يمكن مقارنة 4 منتجات كحد أقصى')
        return prev
      }
      return [...prev, product]
    })
  }

  // Clear selection
  const clearSelection = () => setSelectedProducts([])

  // Remove one product from comparison
  const removeFromComparison = (id: string) => {
    setSelectedProducts(prev => prev.filter(p => p.id !== id))
  }

  // Navigate to detail page
  const goToDetail = (product: AnalyzedProduct) => {
    navigate(`/analyzer/detail/${product.asin}/${product.marketplace}`)
  }

  // Format currency
  const formatCurrency = (value: number, currency: string, symbol: string) => {
    return `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`
  }

  // Format number
  const formatNumber = (value: number) => value.toLocaleString()

  if (analyzedProducts.length === 0) {
    return (
      <div className="min-h-screen bg-amazon-dark/50 p-8 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-8xl mb-4">📊</div>
          <h2 className="text-2xl font-bold text-amazon-orange mb-2">لا توجد منتجات محفوظة</h2>
          <p className="text-amazon-orange/60 mb-6">
            ابدأ بتحليل منتجات من <Link to="/analyzer" className="underline hover:text-amazon-orange">محلل الروابط</Link>
            لحفظها وعرضها هنا للمقارنة.
          </p>
          <Link
            to="/analyzer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-amazon-orange text-white rounded-xl hover:bg-amazon-orange/90 transition-colors"
          >
            ← الانتقال لمحلل الروابط
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-amazon-dark/50 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-amazon-orange">مقارنة المنتجات</h1>
            <p className="text-amazon-orange/60">
              {analyzedProducts.length} منتج محفوظ • {selectedProducts.length} محدد للمقارنة
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={clearSelection}
              disabled={selectedProducts.length === 0}
              className="px-4 py-2 bg-amazon-dark/30 border border-amazon-orange/30 text-amazon-orange/70 rounded-xl hover:bg-amazon-orange/10 disabled:opacity-50 transition-colors text-sm"
            >
              مسح التحديد
            </button>
          </div>
        </div>

        {/* Selected Products Bar */}
        {selectedProducts.length > 0 && (
          <div className="mb-6 p-4 bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-amazon-orange font-medium">
                منتجات محددة للمقارنة ({selectedProducts.length}/4)
              </h3>
              <button
                onClick={clearSelection}
                className="text-amazon-orange/60 hover:text-amazon-orange text-sm"
              >
                إلغاء الكل
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              {selectedProducts.map(product => {
                const mp = getMarketplace(product)
                return (
                  <div
                    key={product.id}
                    className="flex items-center gap-2 px-3 py-2 bg-amazon-dark/30 border border-amazon-orange/20 rounded-xl"
                  >
                    <span className="text-sm font-mono">{product.asin}</span>
                    <span className="px-2 py-0.5 text-xs bg-amazon-orange/20 text-amazon-orange rounded">
                      {mp.code}
                    </span>
                    <button
                      onClick={() => removeFromComparison(product.id)}
                      className="text-amazon-orange/60 hover:text-red-400"
                    >
                      ×
                    </button>
                  </div>
                )
              })}
              {selectedProducts.length >= 2 && (
                <button
                  onClick={() => setComparisonMode('detailed')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    comparisonMode === 'detailed'
                      ? 'bg-amazon-orange text-white'
                      : 'bg-amazon-dark/30 border border-amazon-orange/30 text-amazon-orange'
                  }`}
                >
                  عرض تفصيلي
                </button>
              )}
              {selectedProducts.length >= 2 && (
                <button
                  onClick={() => setComparisonMode('summary')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    comparisonMode === 'summary'
                      ? 'bg-amazon-orange text-white'
                      : 'bg-amazon-dark/30 border border-amazon-orange/30 text-amazon-orange'
                  }`}
                >
                  ملخص سريع
                </button>
              )}
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="البحث بالاسم، ASIN، أو المتجر..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 pl-10 bg-amazon-dark/30 border border-amazon-orange/20 rounded-xl text-white placeholder-amazon-orange/40 focus:outline-none focus:border-amazon-orange"
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amazon-orange/50">🔍</span>
          </div>
        </div>

        {/* Comparison View */}
        {selectedProducts.length >= 2 && comparisonMode === 'detailed' && (
          <DetailedComparisonView
            products={selectedProducts}
            getMarketplace={getMarketplace}
            formatCurrency={formatCurrency}
            formatNumber={formatNumber}
            goToDetail={goToDetail}
          />
        )}

        {selectedProducts.length >= 2 && comparisonMode === 'summary' && (
          <SummaryComparisonView
            products={selectedProducts}
            getMarketplace={getMarketplace}
            formatCurrency={formatCurrency}
            formatNumber={formatNumber}
            goToDetail={goToDetail}
          />
        )}

        {/* Products List */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-amazon-orange mb-4">
            جميع المنتجات المحفوظة ({filteredProducts.length})
          </h2>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12 text-amazon-orange/60">
              لا توجد منتجات تطابق البحث
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map(product => {
                const mp = getMarketplace(product)
                const profit = product.profitability
                const isSelected = selectedProducts.some(p => p.id === product.id)

                return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    marketplace={mp}
                    isSelected={isSelected}
                    onToggle={() => toggleProduct(product)}
                    onDetail={() => goToDetail(product)}
                    profit={profit}
                    formatCurrency={formatCurrency}
                    formatNumber={formatNumber}
                  />
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Detailed Comparison Table
const DetailedComparisonView: React.FC<{
  products: AnalyzedProduct[]
  getMarketplace: (p: AnalyzedProduct) => ReturnType<typeof getMarketplaceInfo>
  formatCurrency: (v: number, c: string, s: string) => string
  formatNumber: (v: number) => string
  goToDetail: (p: AnalyzedProduct) => void
}> = ({ products, getMarketplace, formatCurrency, formatNumber, goToDetail }) => {
  const rows = [
    { key: 'title', label: 'اسم المنتج', type: 'text' as const },
    { key: 'asin', label: 'ASIN', type: 'text' as const },
    { key: 'marketplace', label: 'المتجر', type: 'text' as const },
    { key: 'currentPrice', label: 'السعر الحالي', type: 'currency' as const },
    { key: 'rating', label: 'التقييم', type: 'rating' as const },
    { key: 'reviewCount', label: 'عدد المراجعات', type: 'number' as const },
    { key: 'bsr', label: 'BSR', type: 'text' as const },
    { key: 'category', label: 'الفئة', type: 'text' as const },
    { key: 'seller', label: 'البائع', type: 'text' as const },
    { key: 'profitability.sellingPrice', label: 'سعر البيع (للحساب)', type: 'currency' as const },
    { key: 'profitability.purchaseCost', label: 'تكلفة الشراء', type: 'currency' as const },
    { key: 'profitability.shippingCost', label: 'الشحن الوارد', type: 'currency' as const },
    { key: 'profitability.amazonFeeRate', label: 'رسوم أمازون (%)', type: 'percent' as const },
    { key: 'profitability.fulfillmentFee', label: 'رسوم FBA', type: 'currency' as const },
    { key: 'profitability.storageFee', label: 'رسوم التخزين', type: 'currency' as const },
    { key: 'profitability.advertisingAllocation', label: 'تكلفة الإعلانات', type: 'currency' as const },
    { key: 'profitability.returnsCost', label: 'تكلفة المرتجعات', type: 'currency' as const },
    { key: 'profitability.totalCosts', label: 'إجمالي التكاليف', type: 'currency' as const },
    { key: 'profitability.netProfit', label: 'صافي الربح', type: 'profit' as const },
    { key: 'profitability.profitMargin', label: 'هامش الربح (%)', type: 'percent' as const },
    { key: 'profitability.roi', label: 'العائد على الاستثمار (%)', type: 'percent' as const },
  ]

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-amazon-orange/20 flex items-center justify-between">
        <h3 className="text-amazon-orange font-bold">مقارنة تفصيلية</h3>
        <span className="text-amazon-orange/60 text-sm">{products.length} منتجات</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-amazon-dark/30 border-b border-amazon-orange/20">
              <th className="px-4 py-3 text-right text-amazon-orange/70 font-medium whitespace-nowrap">المعيار</th>
              {products.map(p => (
                <th
                  key={p.id}
                  className="px-4 py-3 text-center text-amazon-orange/70 font-medium whitespace-nowrap"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span className="font-mono text-sm">{p.asin}</span>
                    <span className="px-1.5 py-0.5 text-xs bg-amazon-orange/20 text-amazon-orange rounded">
                      {getMarketplace(p).code}
                    </span>
                    <button
                      onClick={() => goToDetail(p)}
                      className="text-amazon-orange/60 hover:text-amazon-orange"
                      title="عرض التفاصيل"
                    >
                      🔗
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(row => {
              const getValue = (product: AnalyzedProduct) => {
                const keys = row.key.split('.')
                let value: any = product
                for (const k of keys) {
                  value = value?.[k]
                }
                return value
              }

              return (
                <tr key={row.key} className="border-b border-amazon-orange/10 hover:bg-amazon-dark/20">
                  <td className="px-4 py-3 text-right text-amazon-orange/70 font-medium whitespace-nowrap">
                    {row.label}
                  </td>
                  {products.map(product => {
                    const value = getValue(product)
                    const mp = getMarketplace(product)

                    let display: React.ReactNode
                    if (value === undefined || value === null || value === '') {
                      display = <span className="text-amazon-orange/30">—</span>
                    } else {
                      switch (row.type) {
                        case 'currency':
                          display = (
                            <span className="font-mono">
                              {formatCurrency(value, mp.currency, mp.currencySymbol)}
                            </span>
                          )
                          break
                        case 'percent':
                          display = <span className="font-mono">{value.toFixed(1)}%</span>
                          break
                        case 'number':
                          display = <span className="font-mono">{formatNumber(value)}</span>
                          break
                        case 'rating':
                          display = (
                            <span className="flex items-center justify-center gap-1">
                              ⭐ <span className="font-mono">{value.toFixed(1)}</span>
                            </span>
                          )
                          break
                        case 'profit':
                          display = (
                            <span
                              className={`font-mono font-bold ${
                                value >= 0 ? 'text-amazon-green' : 'text-red-400'
                              }`}
                            >
                              {formatCurrency(value, mp.currency, mp.currencySymbol)}
                            </span>
                          )
                          break
                        default:
                          display = <span>{String(value)}</span>
                      }
                    }

                    return (
                      <td key={product.id} className="px-4 py-3 text-center">
                        {display}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Summary Comparison View
const SummaryComparisonView: React.FC<{
  products: AnalyzedProduct[]
  getMarketplace: (p: AnalyzedProduct) => ReturnType<typeof getMarketplaceInfo>
  formatCurrency: (v: number, c: string, s: string) => string
  formatNumber: (v: number) => string
  goToDetail: (p: AnalyzedProduct) => void
}> = ({ products, getMarketplace, formatCurrency, formatNumber, goToDetail }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {products.map(product => {
        const mp = getMarketplace(product)
        const profit = product.profitability
        const details = product.productDetails

        return (
          <div
            key={product.id}
            className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                {details?.imageUrl ? (
                  <img
                    src={details.imageUrl}
                    alt={details.title || ''}
                    className="w-16 h-16 object-cover rounded-lg border border-amazon-orange/20"
                  />
                ) : (
                  <div className="w-16 h-16 bg-amazon-dark/30 border-2 border-dashed border-amazon-orange/30 rounded-lg flex items-center justify-center">
                    <span className="text-2xl">📦</span>
                  </div>
                )}
                <div>
                  <h4 className="text-white font-medium truncate max-w-xs">{details?.title || 'بدون اسم'}</h4>
                  <div className="flex items-center gap-2 text-sm mt-1">
                    <span className="font-mono text-amazon-orange/70">{product.asin}</span>
                    <span className="px-2 py-0.5 text-xs bg-amazon-orange/20 text-amazon-orange rounded">
                      {mp.code}
                    </span>
                    <span className="text-amazon-orange/50">
                      {details?.dataSource === 'api' ? '🟢' : details?.dataSource === 'partial' ? '🟠' : '🟡'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => goToDetail(product)}
                className="px-3 py-1.5 text-xs bg-amazon-orange/10 border border-amazon-orange/30 text-amazon-orange rounded-lg hover:bg-amazon-orange/20"
              >
                عرض التفاصيل
              </button>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-amazon-dark/30 rounded-xl p-3">
                <p className="text-amazon-orange/60 text-xs mb-1">السعر الحالي</p>
                <p className="text-white font-mono font-bold">
                  {details?.currentPrice
                    ? formatCurrency(details.currentPrice, mp.currency, mp.currencySymbol)
                    : '—'}
                </p>
              </div>
              <div className="bg-amazon-dark/30 rounded-xl p-3">
                <p className="text-amazon-orange/60 text-xs mb-1">التقييم</p>
                <p className="text-white font-mono font-bold">
                  {details?.rating ? `⭐ ${details.rating.toFixed(1)}` : '—'}
                </p>
              </div>
              <div className="bg-amazon-dark/30 rounded-xl p-3">
                <p className="text-amazon-orange/60 text-xs mb-1">BSR</p>
                <p className="text-white font-mono font-bold text-xs">
                  {details?.bsr ? `#${formatNumber(details.bsr)}` : '—'}
                </p>
              </div>
            </div>

            {/* Profitability Summary */}
            {profit ? (
              <div className="border-t border-amazon-orange/10 pt-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-amazon-orange/70">سعر البيع المحسوب</span>
                  <span className="font-mono">{formatCurrency(profit.inputs.sellingPrice, mp.currency, mp.currencySymbol)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amazon-orange/70">إجمالي التكاليف</span>
                  <span className="font-mono">{formatCurrency(profit.totalCosts, mp.currency, mp.currencySymbol)}</span>
                </div>
                <div className="flex justify-between border-t border-amazon-orange/10 pt-2">
                  <span className="text-amazon-orange/70 font-medium">صافي الربح</span>
                  <span className={`font-mono font-bold ${profit.netProfit >= 0 ? 'text-amazon-green' : 'text-red-400'}`}>
                    {formatCurrency(profit.netProfit, mp.currency, mp.currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amazon-orange/70 text-sm">هامش الربح</span>
                  <span className={`font-mono ${profit.profitMargin >= 20 ? 'text-amazon-green' : profit.profitMargin >= 10 ? 'text-amazon-orange' : 'text-red-400'}`}>
                    {profit.profitMargin.toFixed(1)}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amazon-orange/70 text-sm">العائد (ROI)</span>
                  <span className={`font-mono ${profit.roi >= 50 ? 'text-amazon-green' : profit.roi >= 20 ? 'text-amazon-orange' : 'text-red-400'}`}>
                    {profit.roi.toFixed(1)}%
                  </span>
                </div>
              </div>
            ) : (
              <div className="border-t border-amazon-orange/10 pt-4 text-center text-amazon-orange/50">
                لم يتم حساب الربحية بعد
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// Product Card for List View
const ProductCard: React.FC<{
  product: AnalyzedProduct
  marketplace: ReturnType<typeof getMarketplaceInfo>
  isSelected: boolean
  onToggle: () => void
  onDetail: () => void
  profit: AnalyzedProduct['profitability']
  formatCurrency: (v: number, c: string, s: string) => string
  formatNumber: (v: number) => string
}> = ({ product, marketplace, isSelected, onToggle, onDetail, profit, formatCurrency, formatNumber }) => {
  const details = product.productDetails

  return (
    <div
      className={`bg-white/5 backdrop-blur-xl border rounded-2xl p-4 transition-all ${
        isSelected
          ? 'border-amazon-orange ring-2 ring-amazon-orange/30'
          : 'border-amazon-orange/20 hover:border-amazon-orange/40'
      }`}
    >
      <div className="flex items-start gap-3 mb-3">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggle}
          className="mt-1 accent-amazon-orange w-4 h-4"
        />
        <div className="flex-1 min-w-0">
          <h4 className="text-white font-medium truncate pr-2">{details?.title || 'منتج بدون اسم'}</h4>
          <div className="flex items-center gap-2 text-xs mt-1">
            <span className="font-mono text-amazon-orange/70">{product.asin}</span>
            <span className="px-1.5 py-0.5 bg-amazon-orange/20 text-amazon-orange rounded text-xs">
              {marketplace.code}
            </span>
            <span className="text-amazon-orange/50">
              {details?.dataSource === 'api' ? '🟢' : details?.dataSource === 'partial' ? '🟠' : '🟡'}
            </span>
          </div>
        </div>
      </div>

      {details?.imageUrl && (
        <div className="aspect-square bg-amazon-dark/30 rounded-xl overflow-hidden mb-3 border border-amazon-orange/10">
          <img
            src={details.imageUrl}
            alt={details.title || ''}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="space-y-2 text-sm">
        {details?.currentPrice && (
          <div className="flex justify-between">
            <span className="text-amazon-orange/60">السعر الحالي</span>
            <span className="font-mono text-white">
              {formatCurrency(details.currentPrice, marketplace.currency, marketplace.currencySymbol)}
            </span>
          </div>
        )}
        {details?.rating && (
          <div className="flex justify-between">
            <span className="text-amazon-orange/60">التقييم</span>
            <span className="text-white">⭐ {details.rating.toFixed(1)} ({formatNumber(details.reviewCount || 0)})</span>
          </div>
        )}
        {details?.bsr && (
          <div className="flex justify-between">
            <span className="text-amazon-orange/60">BSR</span>
            <span className="font-mono text-white">#{formatNumber(details.bsr)}</span>
          </div>
        )}

        {profit && (
          <div className="border-t border-amazon-orange/10 pt-2 space-y-1">
            <div className="flex justify-between">
              <span className="text-amazon-orange/60 text-xs">سعر البيع</span>
              <span className="font-mono text-xs text-white">
                {formatCurrency(profit.inputs.sellingPrice, marketplace.currency, marketplace.currencySymbol)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-amazon-orange/60 text-xs">صافي الربح</span>
              <span className={`font-mono text-xs ${profit.netProfit >= 0 ? 'text-amazon-green' : 'text-red-400'}`}>
                {formatCurrency(profit.netProfit, marketplace.currency, marketplace.currencySymbol)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-amazon-orange/60 text-xs">هامش الربح</span>
              <span className={`font-mono text-xs ${profit.profitMargin >= 20 ? 'text-amazon-green' : profit.profitMargin >= 10 ? 'text-amazon-orange' : 'text-red-400'}`}>
                {profit.profitMargin.toFixed(1)}%
              </span>
            </div>
          </div>
        )}
      </div>

      <button
        onClick={onDetail}
        className="w-full mt-4 px-3 py-2 bg-amazon-orange/10 border border-amazon-orange/30 text-amazon-orange rounded-xl hover:bg-amazon-orange/20 transition-colors text-sm font-medium"
      >
        عرض التفاصيل والحاسبة
      </button>
    </div>
  )
}

export default ProductComparison