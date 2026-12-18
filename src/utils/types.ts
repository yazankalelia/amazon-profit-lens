export interface Product {
  asin: string
  title: string
  category: string
  sku: string
  purchaseCost: number
  shippingCost: number
  amazonFee: number
  advertisingCost: number
  returnsCount: number
  currentStock: number
}

export interface Order {
  orderId: string
  asin: string
  orderDate: string
  orderStatus: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled'
  quantity: number
  itemPrice: number
  itemCost: number
  shippingCost: number
  amazonFee: number
}

export interface Return {
  returnId: string
  asin: string
  returnDate: string
  reason: string
  refundAmount: number
  originalItemPrice: number
  orderId: string
  status: 'Pending' | 'Approved' | 'Rejected'
}

export interface AdCampaign {
  id: string
  campaignName: string
  date: string
  clicks: number
  impressions: number
  spend: number
  sales: number
  acos: number
  roas: number
}

export interface InventoryItem {
  asin: string
  currentStock: number
  reorderPoint: number
  lastRestocked: string
  totalUnitsSold: number
}

export interface ProfitMetrics {
  totalSales: number
  totalOrders: number
  netProfit: number
  profitMargin: number
  totalReturns: number
  amazonFees: number
  productCosts: number
  advertisingCosts: number
}

export interface CalculationInputs {
  purchaseCost: number
  shippingCost: number
  amazonFee: number
  advertisingCost: number
  returnsRate: number
  currentPrice: number
}

export interface ProductProfitCalc {
  product: Product
  purchaseCost: number
  shippingCost: number
  amazonFee: number
  advertisingCost: number
  returnsCost: number
  netProfit: number
  profitMargin: number
  grossRevenue: number
  totalCost: number
}

// Amazon Marketplace codes
export type MarketplaceCode =
  | 'US' | 'UK' | 'DE' | 'FR' | 'IT' | 'ES' | 'SA' | 'AE' | 'JP'

export interface MarketplaceInfo {
  code: MarketplaceCode
  domain: string
  name: string
  currency: string
  currencySymbol: string
  language: string
}

// Extracted from URL only (no API calls)
export interface ExtractedProductInfo {
  asin: string
  marketplace: MarketplaceCode
  originalUrl: string
  extractedAt: string
}

// Product details from API or manual entry
export interface ProductDetails {
  // Extracted/identified
  asin: string
  marketplace: MarketplaceCode
  originalUrl: string

  // From API or manual entry
  title?: string
  imageUrl?: string
  currentPrice?: number
  currency?: string
  rating?: number
  reviewCount?: number
  category?: string
  bsr?: number // Best Sellers Rank
  seller?: string
  availability?: string

  // Metadata
  dataSource: 'api' | 'manual' | 'partial'
  lastFetchedAt?: string
  fetchedAt: string
}

// Profitability calculation inputs (user-entered costs)
export interface ProfitabilityInputs {
  // Selling
  sellingPrice: number
  currency: string

  // Costs (user enters these)
  purchaseCost: number      // Cost to buy/manufacture per unit
  shippingCost: number      // Inbound shipping per unit
  storageCost: number       // Monthly storage per unit
  amazonFeeRate: number     // Amazon referral fee % (e.g., 15)
  advertisingCost: number   // Ads spend per unit (or per month)
  returnsRate: number       // Expected return rate % (e.g., 5)
  otherCosts: number        // Any other costs per unit

  // Metadata
  calculatedAt: string
}

// Full profitability result
export interface ProfitabilityResult {
  inputs: ProfitabilityInputs

  // Breakdown
  grossRevenue: number
  amazonReferralFee: number
  fulfillmentFee: number    // FBA fee estimate
  storageFee: number
  advertisingAllocation: number
  returnsCost: number
  totalCosts: number

  // Results
  netProfit: number
  profitMargin: number      // %
  roi: number               // Return on Investment %

  // Per unit
  profitPerUnit: number
  costPerUnit: number
}

// Saved analyzed product (stored in IndexedDB)
export interface AnalyzedProduct {
  id: string                // UUID
  asin: string
  marketplace: MarketplaceCode
  originalUrl: string

  // Product details (from API or manual)
  productDetails: ProductDetails

  // Profitability (user calculated)
  profitability?: ProfitabilityResult

  // Metadata
  createdAt: string
  updatedAt: string
  tags?: string[]
  notes?: string
}

// For comparison
export interface ComparisonProduct {
  analyzedProduct: AnalyzedProduct
  // Key metrics for comparison
  sellingPrice: number
  purchaseCost: number
  netProfit: number
  profitMargin: number
  roi: number
  totalCosts: number
}
