import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from 'recharts'
import { getMarketplaceInfo, generateMarketplaceURL } from '../../utils/urlParser'
import type {
  ProductDetails,
  ProfitabilityInputs,
  ProfitabilityResult,
  AnalyzedProduct,
  MarketplaceCode,
} from '../../utils/types'
import useStore from '../../store'

const DEFAULT_INPUTS: ProfitabilityInputs = {
  sellingPrice: 0,
  currency: 'USD',
  purchaseCost: 0,
  shippingCost: 0,
  storageCost: 0,
  amazonFeeRate: 15,
  advertisingCost: 0,
  returnsRate: 5,
  otherCosts: 0,
  calculatedAt: new Date().toISOString(),
}

// FBA fulfillment fee estimates (simplified - in reality varies by size/weight)
const FBA_FEES: Record<string, number> = {
  'standard-small': 3.50,
  'standard-large': 5.50,
  'oversize-small': 9.00,
  'oversize-medium': 14.00,
  'oversize-large': 20.00,
}

const ProductDetail: React.FC = () => {
  const { asin, marketplace } = useParams<{ asin: string; marketplace: MarketplaceCode }>()
  const marketplaceCode = (marketplace || 'US') as MarketplaceCode
  const marketplaceInfo = getMarketplaceInfo(marketplaceCode)

  // State
  const [productDetails, setProductDetails] = useState<ProductDetails>({
    asin: asin || '',
    marketplace: marketplaceCode,
    originalUrl: generateMarketplaceURL(asin || '', marketplaceCode),
    dataSource: 'manual',
    fetchedAt: new Date().toISOString(),
  })
  const [inputs, setInputs] = useState<ProfitabilityInputs>({
    ...DEFAULT_INPUTS,
    currency: marketplaceInfo.currency,
  })
  const [result, setResult] = useState<ProfitabilityResult | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'details' | 'profitability'>('details')

  // Load existing analyzed product if exists
  const allAnalyzedProducts = useStore(state => state.analyzedProducts || [])
  const existing = allAnalyzedProducts.find(
    p => p.asin === asin && p.marketplace === marketplaceCode
  )

  useEffect(() => {
    if (existing) {
      setProductDetails(existing.productDetails)
      if (existing.profitability) {
        setInputs(existing.profitability.inputs)
        setResult(existing.profitability)
      }
      // If it's a new manual entry without a title, default to editing mode
      if (existing.productDetails.dataSource === 'manual' && !existing.productDetails.title) {
        setIsEditing(true)
      }
    }
  }, [existing])

  // Calculate profitability
  const calculateProfitability = (newInputs: ProfitabilityInputs): ProfitabilityResult => {
    const sellingPrice = newInputs.sellingPrice

    // Amazon referral fee
    const amazonReferralFee = sellingPrice * (newInputs.amazonFeeRate / 100)

    // FBA fulfillment fee (estimate based on price tier)
    let fulfillmentFee = FBA_FEES['standard-small'] ?? 3.50
    if (sellingPrice > 50) fulfillmentFee = FBA_FEES['standard-large'] ?? 5.50
    if (sellingPrice > 100) fulfillmentFee = FBA_FEES['oversize-small'] ?? 9.00
    if (sellingPrice > 200) fulfillmentFee = FBA_FEES['oversize-medium'] ?? 14.00
    if (sellingPrice > 500) fulfillmentFee = FBA_FEES['oversize-large'] ?? 20.00

    // Monthly storage fee (annualized per unit)
    const storageFee = newInputs.storageCost

    // Advertising allocation per unit
    const advertisingAllocation = newInputs.advertisingCost

    // Returns cost
    const returnsCost = sellingPrice * (newInputs.returnsRate / 100)

    // Total costs per unit
    const totalCosts =
      newInputs.purchaseCost +
      newInputs.shippingCost +
      amazonReferralFee +
      fulfillmentFee +
      storageFee +
      advertisingAllocation +
      returnsCost +
      newInputs.otherCosts

    // Results
    const grossRevenue = sellingPrice
    const netProfit = grossRevenue - totalCosts
    const profitMargin = sellingPrice > 0 ? (netProfit / sellingPrice) * 100 : 0
    const roi = totalCosts > 0 ? (netProfit / totalCosts) * 100 : 0

    return {
      inputs: newInputs,
      grossRevenue,
      amazonReferralFee,
      fulfillmentFee,
      storageFee,
      advertisingAllocation,
      returnsCost,
      totalCosts,
      netProfit,
      profitMargin,
      roi,
      profitPerUnit: netProfit,
      costPerUnit: totalCosts,
    }
  }

  // Auto-calculate when inputs change
  useEffect(() => {
    if (inputs.sellingPrice > 0) {
      setResult(calculateProfitability(inputs))
    } else {
      setResult(null)
    }
  }, [inputs])

  const handleInputChange = (field: keyof ProfitabilityInputs, value: number | string) => {
    setInputs(prev => ({ ...prev, [field]: value, calculatedAt: new Date().toISOString() }))
    setSaveMessage(null)
  }

  const handleSave = async () => {
    if (!asin) return

    setIsSaving(true)
    setSaveMessage(null)

    try {
      const analyzedProduct: AnalyzedProduct = {
        id: `${asin}-${marketplaceCode}-${Date.now()}`,
        asin,
        marketplace: marketplaceCode,
        originalUrl: productDetails.originalUrl,
        productDetails,
        profitability: result || undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // Save to IndexedDB via store
      const { putAll } = useStore.getState()
      const existingProducts = useStore.getState().analyzedProducts || []
      const updatedProducts = [...existingProducts.filter(p => p.id !== analyzedProduct.id), analyzedProduct]
      await putAll('analyzedProducts' as any, updatedProducts)

      setSaveMessage('تم حفظ المنتج بنجاح ✅')
      setIsEditing(true)

      // Clear message after 3 seconds
      setTimeout(() => setSaveMessage(null), 3000)
    } catch (error) {
      setSaveMessage('خطأ في الحفظ: ' + (error instanceof Error ? error.message : 'خطأ غير معروف'))
    } finally {
      setIsSaving(false)
    }
  }

  const handleFetchFromAPI = async () => {
    // Placeholder for Amazon Product Advertising API integration
    alert(
      'لتفعيل جلب البيانات التلقائي:\n\n' +
      '1. سجل في Amazon Product Advertising API (PA-API 5.0)\n' +
      '2. احصل على Access Key و Secret Key\n' +
      '3. أضف المفاتيح في متغيرات البيئة\n' +
      '4. سيتم جلب: الاسم، الصورة، السعر، التقييم، BSR، البائع\n\n' +
      'حالياً: يمكنك إدخال البيانات يدوياً أدناه.'
    )
  }

  if (!asin) {
    return (
      <div className="min-h-screen bg-amazon-dark/50 p-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-amazon-orange/70">جاري التحميل...</p>
        </div>
      </div>
    )
  }

  if (!existing) {
    // No existing analysis - show manual entry form to set product details
    // We'll redirect to the manual entry by showing a message and providing a way to go back
    return (
      <div className="min-h-screen bg-amazon-dark/50 p-8">
        <div className="max-w-4xl mx-auto text-center p-8">
          <div className="bg-amazon-dark/30 rounded-2xl p-8 mb-8">
            <h2 className="text-3xl font-bold text-amazon-orange mb-4">منتج جديد</h2>
            <p className="text-amazon-orange/60 mb-6">
              لم يتم العثور على تحليل سابق لهذا المنتج. يرجى إدخال البيانات يدوياً لبدء التحليل.
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => setIsEditing(true)}
                className="px-8 py-3 bg-amazon-orange text-white font-medium rounded-xl hover:bg-amazon-orange/90 transition-colors"
              >
                إدخال البيانات يدوياً
              </button>
              <Link
                to="/analyzer"
                className="px-8 py-3 bg-amazon-dark/30 border border-amazon-orange/30 text-amazon-orange font-medium rounded-xl hover:bg-amazon-orange/10 transition-colors"
              >
                العودة لتحليل رابط آخر
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-amazon-dark/50 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              to="/analyzer"
              className="text-amazon-orange/70 hover:text-amazon-orange transition-colors"
            >
              ← محلل الروابط
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-amazon-orange">تفاصيل المنتج</h1>
              <p className="text-amazon-orange/60">
                ASIN: {asin} • {marketplaceInfo.name} • {marketplaceInfo.currencySymbol}{marketplaceInfo.currency}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <a
              href={productDetails.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-amazon-dark/30 border border-amazon-orange/30 text-amazon-orange rounded-xl hover:bg-amazon-orange/10 transition-colors text-sm"
            >
              عرض على أمازون →
            </a>
            <button
              onClick={handleFetchFromAPI}
              className="px-4 py-2 bg-amazon-orange/10 border border-amazon-orange/30 text-amazon-orange rounded-xl hover:bg-amazon-orange/20 transition-colors text-sm"
            >
              جلب من API
            </button>
          </div>
        </div>

        {/* Save Status */}
        {saveMessage && (
          <div className={`mb-6 p-4 rounded-xl ${saveMessage.includes('خطأ') ? 'bg-red-500/20 border border-red-500/30 text-red-400' : 'bg-amazon-green/20 border border-amazon-green/30 text-amazon-green'}`}>
            {saveMessage}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 border-b border-amazon-orange/20">
          <nav className="flex gap-1" role="tablist">
            <button
              role="tab"
              aria-selected={activeTab === 'details'}
              onClick={() => setActiveTab('details')}
              className={`px-6 py-3 rounded-t-xl font-medium transition-colors ${
                activeTab === 'details'
                  ? 'bg-amazon-orange/20 text-amazon-orange border-b-2 border-amazon-orange'
                  : 'text-amazon-orange/60 hover:text-amazon-orange hover:bg-amazon-orange/5'
              }`}
            >
              تفاصيل المنتج
            </button>
            <button
              role="tab"
              aria-selected={activeTab === 'profitability'}
              onClick={() => setActiveTab('profitability')}
              className={`px-6 py-3 rounded-t-xl font-medium transition-colors ${
                activeTab === 'profitability'
                  ? 'bg-amazon-orange/20 text-amazon-orange border-b-2 border-amazon-orange'
                  : 'text-amazon-orange/60 hover:text-amazon-orange hover:bg-amazon-orange/5'
              }`}
            >
              حاسبة الربحية
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === 'details' && (
          <ProductDetailsTab
            productDetails={productDetails}
            setProductDetails={setProductDetails}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            marketplaceInfo={marketplaceInfo}
          />
        )}

        {activeTab === 'profitability' && (
          <ProfitabilityTab
            inputs={inputs}
            result={result}
            handleInputChange={handleInputChange}
            handleSave={handleSave}
            isSaving={isSaving}
            marketplaceInfo={marketplaceInfo}
          />
        )}
      </div>
    </div>
  )
}

// Product Details Tab
const ProductDetailsTab: React.FC<{
  productDetails: ProductDetails
  setProductDetails: React.Dispatch<React.SetStateAction<ProductDetails>>
  isEditing: boolean
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>
  marketplaceInfo: ReturnType<typeof getMarketplaceInfo>
}> = ({ productDetails, setProductDetails, isEditing, setIsEditing, marketplaceInfo }) => {
  const handleChange = (field: keyof ProductDetails, value: string) => {
    setProductDetails(prev => ({ ...prev, [field]: value }))
  }

  const dataSourceLabels: Record<ProductDetails['dataSource'], string> = {
    api: '🟢 من API رسمي',
    manual: '🟡 إدخال يدوي',
    partial: '🟠 جزئي (بعض البيانات من API)',
  }

  return (
    <div className="space-y-6">
      {/* Data Source Badge */}
      <div className="flex items-center justify-between">
        <span className="px-3 py-1 rounded-full text-sm bg-amazon-dark/30 border border-amazon-orange/20">
          مصدر البيانات: {dataSourceLabels[productDetails.dataSource]}
        </span>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 bg-amazon-orange/10 border border-amazon-orange/30 text-amazon-orange rounded-xl hover:bg-amazon-orange/20 transition-colors text-sm"
          >
            تعديل البيانات
          </button>
        )}
      </div>

      {/* Product Image & Basic Info */}
      <div className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Image */}
          <div className="md:w-64 flex-shrink-0">
            {productDetails.imageUrl ? (
              <img
                src={productDetails.imageUrl}
                alt={productDetails.title || 'Product'}
                className="w-full aspect-square object-cover rounded-xl border border-amazon-orange/20"
              />
            ) : (
              <div className="w-full aspect-square bg-amazon-dark/30 border-2 border-dashed border-amazon-orange/30 rounded-xl flex items-center justify-center">
                <span className="text-amazon-orange/40 text-6xl">📷</span>
              </div>
            )}
            {isEditing && (
              <div className="mt-3 space-y-2">
                <input
                  type="url"
                  value={productDetails.imageUrl || ''}
                  onChange={e => handleChange('imageUrl', e.target.value)}
                  placeholder="رابط صورة المنتج"
                  className="w-full px-3 py-2 bg-amazon-dark/30 border border-amazon-orange/30 rounded-lg text-white text-sm placeholder-amazon-orange/40 focus:outline-none focus:border-amazon-orange"
                />
              </div>
            )}
          </div>

          {/* Basic Info */}
          <div className="flex-1 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="اسم المنتج"
                value={productDetails.title || ''}
                onChange={v => handleChange('title', v)}
                placeholder="أدخل اسم المنتج"
                isEditing={isEditing}
                icon="📦"
              />
              <InputField
                label="السعر الحالي"
                value={productDetails.currentPrice?.toString() || ''}
                onChange={v => handleChange('currentPrice', v)}
                placeholder="مثال: 49.99"
                type="number"
                step="0.01"
                isEditing={isEditing}
                icon={marketplaceInfo.currencySymbol}
                suffix={marketplaceInfo.currency}
              />
              <InputField
                label="التقييم (من 5)"
                value={productDetails.rating?.toString() || ''}
                onChange={v => handleChange('rating', v)}
                placeholder="مثال: 4.5"
                type="number"
                step="0.1"
                min="0"
                max="5"
                isEditing={isEditing}
                icon="⭐"
              />
              <InputField
                label="عدد المراجعات"
                value={productDetails.reviewCount?.toString() || ''}
                onChange={v => handleChange('reviewCount', v)}
                placeholder="مثال: 1,234"
                type="number"
                isEditing={isEditing}
                icon="💬"
              />
              <InputField
                label="الفئة"
                value={productDetails.category || ''}
                onChange={v => handleChange('category', v)}
                placeholder="مثال: Electronics > Computers"
                isEditing={isEditing}
                icon="📂"
              />
              <InputField
                label="الترتيب البيعي (BSR)"
                value={productDetails.bsr?.toString() || ''}
                onChange={v => handleChange('bsr', v)}
                placeholder="مثال: 1,234 in Electronics"
                isEditing={isEditing}
                icon="📊"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="البائع"
                value={productDetails.seller || ''}
                onChange={v => handleChange('seller', v)}
                placeholder="اسم البائع أو Amazon"
                isEditing={isEditing}
                icon="🏪"
              />
              <InputField
                label="التوفر"
                value={productDetails.availability || ''}
                onChange={v => handleChange('availability', v)}
                placeholder="مثال: In Stock / Ships in 1-2 days"
                isEditing={isEditing}
                icon="📦"
              />
            </div>

            {isEditing && (
              <div className="flex gap-3 pt-4 border-t border-amazon-orange/10">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-6 py-2 bg-amazon-green text-white rounded-xl hover:bg-amazon-green/90 transition-colors"
                >
                  حفظ التغييرات
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-6 py-2 bg-amazon-dark/30 border border-amazon-orange/30 text-amazon-orange rounded-xl hover:bg-amazon-orange/10 transition-colors"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Key Identifiers */}
      <div className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-amazon-orange mb-4">المعرفات الأساسية</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="bg-amazon-dark/30 rounded-xl p-4">
            <p className="text-amazon-orange/60 mb-1">ASIN</p>
            <p className="text-white font-mono font-bold">{productDetails.asin}</p>
          </div>
          <div className="bg-amazon-dark/30 rounded-xl p-4">
            <p className="text-amazon-orange/60 mb-1">المتجر</p>
            <p className="text-white font-medium">{marketplaceInfo.name}</p>
          </div>
          <div className="bg-amazon-dark/30 rounded-xl p-4">
            <p className="text-amazon-orange/60 mb-1">الرابط الأصلي</p>
            <a
              href={productDetails.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amazon-orange/70 hover:text-amazon-orange truncate block font-mono text-xs"
            >
              {productDetails.originalUrl}
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

// Profitability Tab
const ProfitabilityTab: React.FC<{
  inputs: ProfitabilityInputs
  result: ProfitabilityResult | null
  handleInputChange: (field: keyof ProfitabilityInputs, value: number | string) => void
  handleSave: () => void
  isSaving: boolean
  marketplaceInfo: ReturnType<typeof getMarketplaceInfo>
}> = ({
  inputs,
  result,
  handleInputChange,
  handleSave,
  isSaving,
  marketplaceInfo,
}) => {
  const currencySymbol = marketplaceInfo.currencySymbol

  if (!result) {
    return (
      <div className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl p-12 text-center">
        <div className="text-6xl mb-4">🧮</div>
        <h3 className="text-xl font-bold text-amazon-orange mb-2">أدخل سعر البيع لبدء الحساب</h3>
        <p className="text-amazon-orange/60">
          املأ الحقول أدناه وسيتم حساب الربحية تلقائياً
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Inputs Section */}
      <div className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-amazon-orange mb-6">مدخلات التكلفة</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Revenue */}
          <div className="lg:col-span-2 space-y-4">
            <CostInput
              label="سعر البيع (للعملاء)"
              icon={currencySymbol}
              value={inputs.sellingPrice}
              onChange={v => handleInputChange('sellingPrice', v)}
              type="number"
              step="0.01"
              min="0"
              required
              highlight
            />
            <CostInput
              label="معدل رسوم أمازون (%)"
              icon="%"
              value={inputs.amazonFeeRate}
              onChange={v => handleInputChange('amazonFeeRate', v)}
              type="number"
              step="0.1"
              min="0"
              max="45"
              help="نسبة العمولة التي تأخذها أمازون (عادة 8-15% حسب الفئة)"
            />
          </div>

          {/* Costs */}
          <CostInput
            label="تكلفة الشراء/التصنيع"
            icon={currencySymbol}
            value={inputs.purchaseCost}
            onChange={v => handleInputChange('purchaseCost', v)}
            type="number"
            step="0.01"
            min="0"
            help="تكلفة الوحدة من المورد أو تكلفة التصنيع"
          />
          <CostInput
            label="الشحن الوارد (لكل وحدة)"
            icon={currencySymbol}
            value={inputs.shippingCost}
            onChange={v => handleInputChange('shippingCost', v)}
            type="number"
            step="0.01"
            min="0"
            help="تكلفة شحن الوحدة من المورد لمستودع أمازون"
          />
          <CostInput
            label="التخزين الشهري (لكل وحدة)"
            icon={currencySymbol}
            value={inputs.storageCost}
            onChange={v => handleInputChange('storageCost', v)}
            type="number"
            step="0.01"
            min="0"
            help="رسوم التخزين الشهرية في FBA لكل وحدة"
          />
          <CostInput
            label="الإعلانات (لكل وحدة/شهر)"
            icon={currencySymbol}
            value={inputs.advertisingCost}
            onChange={v => handleInputChange('advertisingCost', v)}
            type="number"
            step="0.01"
            min="0"
            help="ميزانية الإعلانات المخصصة لكل وحدة مباعة"
          />
          <CostInput
            label="معدل المرتجعات (%)"
            icon="%"
            value={inputs.returnsRate}
            onChange={v => handleInputChange('returnsRate', v)}
            type="number"
            step="0.1"
            min="0"
            max="100"
            help="النسبة المتوقعة للمنتجات المرتجعة"
          />
          <CostInput
            label="تكاليف أخرى (لكل وحدة)"
            icon={currencySymbol}
            value={inputs.otherCosts}
            onChange={v => handleInputChange('otherCosts', v)}
            type="number"
            step="0.01"
            min="0"
            help="تكاليف إضافية: تغليف، تأمين، إلخ"
          />
        </div>
      </div>

      {/* Results Section */}
      <div className="bg-white/5 backdrop-blur-xl border border-amazon-green/30 rounded-2xl p-6">
        <h3 className="text-lg font-bold text-amazon-green mb-6">نتائج التحليل</h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Summary Cards */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ResultCard
                label="صافي الربح للوحدة"
                value={result.netProfit.toFixed(2)}
                currency={currencySymbol}
                color={result.netProfit >= 0 ? 'green' : 'red'}
                icon="💰"
              />
              <ResultCard
                label="هامش الربح"
                value={result.profitMargin.toFixed(1)}
                suffix="%"
                color={result.profitMargin >= 20 ? 'green' : result.profitMargin >= 10 ? 'orange' : 'red'}
                icon="📈"
              />
              <ResultCard
                label="العائد على الاستثمار"
                value={result.roi.toFixed(1)}
                suffix="%"
                color={result.roi >= 50 ? 'green' : result.roi >= 20 ? 'orange' : 'red'}
                icon="🎯"
              />
              <ResultCard
                label="إجمالي التكاليف"
                value={result.totalCosts.toFixed(2)}
                currency={currencySymbol}
                color="orange"
                icon="💸"
              />
            </div>

            {/* Detailed Breakdown */}
            <div className="border-t border-amazon-orange/20 pt-6">
              <h4 className="text-amazon-orange font-medium mb-4">تفصيل التكاليف لكل وحدة</h4>
              <div className="space-y-3 text-sm">
                <CostRow label="الإيرادات (سعر البيع)" value={result.grossRevenue} currency={currencySymbol} positive />
                <CostRow label="رسوم أمازون (Referral Fee)" value={result.amazonReferralFee} currency={currencySymbol} />
                <CostRow label="رسوم FBA (Fulfillment)" value={result.fulfillmentFee} currency={currencySymbol} />
                <CostRow label="رسوم التخزين" value={result.storageFee} currency={currencySymbol} />
                <CostRow label="تكلفة الإعلانات" value={result.advertisingAllocation} currency={currencySymbol} />
                <CostRow label="تكلفة المرتجعات" value={result.returnsCost} currency={currencySymbol} />
                <CostRow label="تكلفة الشراء" value={inputs.purchaseCost} currency={currencySymbol} />
                <CostRow label="الشحن الوارد" value={inputs.shippingCost} currency={currencySymbol} />
                <CostRow label="تكاليف أخرى" value={inputs.otherCosts} currency={currencySymbol} />
                <div className="border-t border-amazon-orange/20 pt-2" />
                <CostRow
                  label="إجمالي التكاليف"
                  value={result.totalCosts}
                  currency={currencySymbol}
                  bold
                />
                <CostRow
                  label="صافي الربح"
                  value={result.netProfit}
                  currency={currencySymbol}
                  positive
                  bold
                />
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="space-y-6">
            <div className="h-64 bg-amazon-dark/30 rounded-xl p-4 border border-amazon-orange/10">
              <p className="text-amazon-orange/60 text-sm mb-4 text-center">توزيع التكاليف والربح</p>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'صافي الربح', value: Math.max(0, result.netProfit) },
                      { name: 'رسوم أمازون', value: result.amazonReferralFee },
                      { name: 'رسوم FBA', value: result.fulfillmentFee },
                      { name: 'تكلفة المنتج', value: inputs.purchaseCost + inputs.shippingCost },
                      { name: 'إعلانات ومرتجعات', value: result.advertisingAllocation + result.returnsCost },
                      { name: 'تكاليف أخرى', value: result.storageFee + inputs.otherCosts },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#11b981" /> {/* Profit */}
                    <Cell fill="#ff9900" /> {/* Referral */}
                    <Cell fill="#ffb84d" /> {/* FBA */}
                    <Cell fill="#3b82f6" /> {/* Product */}
                    <Cell fill="#ef4444" /> {/* Ads/Returns */}
                    <Cell fill="#6b7280" /> {/* Other */}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#131921', border: '1px solid #ff990033', borderRadius: '8px' }}
                    itemStyle={{ color: '#ff9900' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="h-48 bg-amazon-dark/30 rounded-xl p-4 border border-amazon-orange/10">
              <p className="text-amazon-orange/60 text-sm mb-4 text-center">الإيرادات مقابل التكاليف</p>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={[
                    { name: 'الإيرادات', value: result.grossRevenue, color: '#11b981' },
                    { name: 'التكاليف', value: result.totalCosts, color: '#ef4444' },
                  ]}
                >
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="#ff990066" fontSize={12} width={70} />
                  <Tooltip
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ backgroundColor: '#131921', border: '1px solid #ff990033', borderRadius: '8px' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                    {
                      [0, 1].map((_, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? '#11b981' : '#ef4444'} />
                      ))
                    }
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end pt-6 border-t border-amazon-orange/20 mt-6">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-8 py-3 bg-amazon-green text-white font-medium rounded-xl hover:bg-amazon-green/90 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {isSaving ? 'جاري الحفظ...' : 'حفظ التحليل'}
            <span>💾</span>
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/5 backdrop-blur-xl border border-amazon-orange/20 rounded-2xl p-6">
        <h4 className="text-amazon-orange font-medium mb-4">إجراءات سريعة</h4>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              const newInputs = { ...inputs, sellingPrice: inputs.sellingPrice * 1.1 }
              handleInputChange('sellingPrice', newInputs.sellingPrice)
            }}
            className="px-4 py-2 bg-amazon-orange/10 border border-amazon-orange/30 text-amazon-orange rounded-xl hover:bg-amazon-orange/20 transition-colors text-sm"
          >
            اختبار سعر +10%
          </button>
          <button
            onClick={() => {
              const newInputs = { ...inputs, sellingPrice: inputs.sellingPrice * 0.9 }
              handleInputChange('sellingPrice', newInputs.sellingPrice)
            }}
            className="px-4 py-2 bg-amazon-orange/10 border border-amazon-orange/30 text-amazon-orange rounded-xl hover:bg-amazon-orange/20 transition-colors text-sm"
          >
            اختبار سعر -10%
          </button>
          <button
            onClick={() => {
              handleInputChange('advertisingCost', inputs.advertisingCost * 1.5)
            }}
            className="px-4 py-2 bg-amazon-orange/10 border border-amazon-orange/30 text-amazon-orange rounded-xl hover:bg-amazon-orange/20 transition-colors text-sm"
          >
            زيادة الإعلانات 50%
          </button>
          <button
            onClick={() => {
              handleInputChange('purchaseCost', inputs.purchaseCost * 0.9)
            }}
            className="px-4 py-2 bg-amazon-orange/10 border border-amazon-orange/30 text-amazon-orange rounded-xl hover:bg-amazon-orange/20 transition-colors text-sm"
          >
            تقليل تكلفة الشراء 10%
          </button>
        </div>
      </div>
    </div>
  )
}

// Reusable Components
const InputField: React.FC<{
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  type?: string
  step?: string
  min?: string
  max?: string
  isEditing: boolean
  icon?: string
  suffix?: string
}> = ({ label, value, onChange, placeholder, type = 'text', step, min, max, isEditing, icon, suffix }) => {
  if (!isEditing && !value) return null

  return (
    <div className="bg-amazon-dark/30 rounded-xl p-4 border border-amazon-orange/10">
      <label className="block text-amazon-orange/60 text-sm mb-2 flex items-center gap-1">
        {icon && <span>{icon}</span>}
        {label}
      </label>
      {isEditing ? (
        <input
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          step={step}
          min={min}
          max={max}
          className="w-full px-3 py-2 bg-amazon-dark/50 border border-amazon-orange/30 rounded-lg text-white placeholder-amazon-orange/40 focus:outline-none focus:border-amazon-orange"
          dir="ltr"
        />
      ) : (
        <p className="text-white font-medium">{value || '—'}{suffix && ` ${suffix}`}</p>
      )}
    </div>
  )
}

const CostInput: React.FC<{
  label: string
  icon: string
  value: number
  onChange: (value: number) => void
  type?: string
  step?: string
  min?: string
  max?: string
  required?: boolean
  highlight?: boolean
  help?: string
}> = ({ label, icon, value, onChange, type = 'number', step = '0.01', min = '0', max, required, highlight, help }) => (
  <div className={`bg-amazon-dark/30 rounded-xl p-4 border ${highlight ? 'border-amazon-orange/30' : 'border-amazon-orange/10'}`}>
    <label className="block text-amazon-orange/60 text-sm mb-2 flex items-center gap-1">
      {icon && <span>{icon}</span>}
      {label}
      {required && <span className="text-red-400">*</span>}
    </label>
    <input
      type={type}
      value={value}
      onChange={e => onChange(parseFloat(e.target.value) || 0)}
      step={step}
      min={min}
      max={max}
      className="w-full px-3 py-2 bg-amazon-dark/50 border border-amazon-orange/30 rounded-lg text-white placeholder-amazon-orange/40 focus:outline-none focus:border-amazon-orange text-lg font-mono"
      dir="ltr"
      placeholder="0.00"
    />
    {help && <p className="text-amazon-orange/40 text-xs mt-1">{help}</p>}
  </div>
)

const ResultCard: React.FC<{
  label: string
  value: string
  currency?: string
  suffix?: string
  color: 'green' | 'orange' | 'red'
  icon: string
}> = ({ label, value, currency, suffix, color, icon }) => {
  const colorClasses = {
    green: 'text-amazon-green border-amazon-green/30 bg-amazon-green/10',
    orange: 'text-amazon-orange border-amazon-orange/30 bg-amazon-orange/10',
    red: 'text-red-400 border-red-400/30 bg-red-400/10',
  }

  return (
    <div className={`rounded-xl p-4 border ${colorClasses[color]}`}>
      <p className="text-amazon-orange/60 text-sm mb-1 flex items-center gap-1">
        {icon} {label}
      </p>
      <p className="text-2xl font-bold font-mono">
        {currency && <span className="text-lg">{currency}</span>}
        {value}
        {suffix && <span className="text-lg">{suffix}</span>}
      </p>
    </div>
  )
}

const CostRow: React.FC<{
  label: string
  value: number
  currency: string
  positive?: boolean
  bold?: boolean
}> = ({ label, value, currency, positive, bold }) => (
  <div className={`flex justify-between items-center py-2 ${bold ? 'text-lg font-bold' : ''} ${positive ? 'text-amazon-green' : 'text-white'}`}>
    <span className="text-amazon-orange/70">{label}</span>
    <span className="font-mono">{currency}{value.toFixed(2)}</span>
  </div>
)

export default ProductDetail