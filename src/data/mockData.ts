import type {
  Product,
  Order,
  Return,
  AdCampaign,
  InventoryItem,
  ProfitMetrics,
  CalculationInputs,
  ProductProfitCalc
} from '../utils/types'

// --- Mock Products ---
export const MOCK_PRODUCTS: Product[] = [
  {
    asin: 'B07NFYL5N5',
    title: ' ergonomic office chair',
    category: 'Office Products',
    sku: 'CHAIR-001',
    purchaseCost: 45.50,
    shippingCost: 8.25,
    amazonFee: 15.00,
    advertisingCost: 12.00,
    returnsCount: 3,
    currentStock: 47
  },
  {
    asin: 'B07VNR2J3J',
    title: ' portable laptop stand',
    category: 'Computer Accessories',
    sku: 'STAND-002',
    purchaseCost: 22.00,
    shippingCost: 5.50,
    amazonFee: 8.75,
    advertisingCost: 9.50,
    returnsCount: 1,
    currentStock: 123
  },
  {
    asin: 'B08L56PQKK',
    title: ' wireless bluetooth headphones',
    category: 'Audio',
    sku: 'HEAD-003',
    purchaseCost: 35.00,
    shippingCost: 12.00,
    amazonFee: 14.00,
    advertisingCost: 18.00,
    returnsCount: 5,
    currentStock: 89
  },
  {
    asin: 'B07XPHTLH8',
    title: ' desk lamp LED',
    category: 'Lighting',
    sku: 'LAMP-004',
    purchaseCost: 18.00,
    shippingCost: 4.75,
    amazonFee: 7.50,
    advertisingCost: 6.00,
    returnsCount: 2,
    currentStock: 210
  },
  {
    asin: 'B083RGZ8MV',
    title: ' gaming mouse RGB',
    category: 'Gaming',
    sku: 'MOUSE-005',
    purchaseCost: 28.00,
    shippingCost: 6.50,
    amazonFee: 11.00,
    advertisingCost: 10.50,
    returnsCount: 0,
    currentStock: 67
  }
]

// --- Mock Orders ---
export const MOCK_ORDERS: Order[] = [
  {
    orderId: 'ORD-20240115-001',
    asin: 'B07NFYL5N5',
    orderDate: '2024-01-15',
    orderStatus: 'Delivered',
    quantity: 2,
    itemPrice: 89.99,
    itemCost: 45.50,
    shippingCost: 8.25,
    amazonFee: 15.00
  },
  {
    orderId: 'ORD-20240115-002',
    asin: 'B07VNR2J3J',
    orderDate: '2024-01-15',
    orderStatus: 'Delivered',
    quantity: 1,
    itemPrice: 49.99,
    itemCost: 22.00,
    shippingCost: 5.50,
    amazonFee: 8.75
  },
  {
    orderId: 'ORD-20240116-003',
    asin: 'B08L56PQKK',
    orderDate: '2024-01-16',
    orderStatus: 'Delivered',
    quantity: 3,
    itemPrice: 59.99,
    itemCost: 35.00,
    shippingCost: 12.00,
    amazonFee: 14.00
  },
  {
    orderId: 'ORD-20240116-004',
    asin: 'B07XPHTLH8',
    orderDate: '2024-01-16',
    orderStatus: 'Delivered',
    quantity: 1,
    itemPrice: 34.99,
    itemCost: 18.00,
    shippingCost: 4.75,
    amazonFee: 7.50
  },
  {
    orderId: 'ORD-20240117-005',
    asin: 'B083RGZ8MV',
    orderDate: '2024-01-17',
    orderStatus: 'Shipped',
    quantity: 1,
    itemPrice: 64.99,
    itemCost: 28.00,
    shippingCost: 6.50,
    amazonFee: 11.00
  },
  {
    orderId: 'ORD-20240117-006',
    asin: 'B07NFYL5N5',
    orderDate: '2024-01-17',
    orderStatus: 'Pending',
    quantity: 1,
    itemPrice: 89.99,
    itemCost: 45.50,
    shippingCost: 8.25,
    amazonFee: 15.00
  }
]

// --- Mock Returns ---
export const MOCK_RETURNS: Return[] = [
  {
    returnId: 'RET-20240118-001',
    asin: 'B07NFYL5N5',
    returnDate: '2024-01-18',
    reason: 'Product defective',
    refundAmount: 89.99,
    originalItemPrice: 89.99,
    orderId: 'ORD-20240115-001',
    status: 'Approved'
  },
  {
    returnId: 'RET-20240118-002',
    asin: 'B08L56PQKK',
    returnDate: '2024-01-18',
    reason: 'Not as described',
    refundAmount: 59.99,
    originalItemPrice: 59.99,
    orderId: 'ORD-20240116-003',
    status: 'Approved'
  },
  {
    returnId: 'RET-20240119-003',
    asin: 'B07VNR2J3J',
    returnDate: '2024-01-19',
    reason: 'Wrong size',
    refundAmount: 49.99,
    originalItemPrice: 49.99,
    orderId: 'ORD-20240115-002',
    status: 'Rejected'
  },
  {
    returnId: 'RET-20240120-004',
    asin: 'B07XPHTLH8',
    returnDate: '2024-01-20',
    reason: 'Damaged packaging',
    refundAmount: 34.99,
    originalItemPrice: 34.99,
    orderId: 'ORD-20240116-004',
    status: 'Approved'
  },
  {
    returnId: 'RET-20240121-005',
    asin: 'B083RGZ8MV',
    returnDate: '2024-01-21',
    reason: 'Used item',
    refundAmount: 64.99,
    originalItemPrice: 64.99,
    orderId: 'ORD-20240117-005',
    status: 'Rejected'
  }
]

// --- Mock Ads ---
export const MOCK_ADS: AdCampaign[] = [
  {
    id: 'AD-001',
    campaignName: 'Brand Search Campaign',
    date: '2024-01-15',
    clicks: 1245,
    impressions: 8920,
    spend: 150.50,
    sales: 890.00,
    acos: 16.88,
    roas: 5.91
  },
  {
    id: 'AD-002',
    campaignName: 'Product Display Ads',
    date: '2024-01-16',
    clicks: 890,
    impressions: 5230,
    spend: 85.20,
    sales: 620.00,
    acos: 13.73,
    roas: 7.28
  },
  {
    id: 'AD-003',
    campaignName: 'Retargeting Campaign',
    date: '2024-01-17',
    clicks: 1560,
    impressions: 12450,
    spend: 180.00,
    sales: 1150.00,
    acos: 15.65,
    roas: 6.39
  },
  {
    id: 'AD-004',
    campaignName: 'Sponsored Products',
    date: '2024-01-18',
    clicks: 2100,
    impressions: 15600,
    spend: 210.00,
    sales: 1450.00,
    acos: 14.48,
    roas: 6.90
  },
  {
    id: 'AD-005',
    campaignName: 'Seasonal Promotion',
    date: '2024-01-19',
    clicks: 980,
    impressions: 6780,
    spend: 95.00,
    sales: 720.00,
    acos: 13.19,
    roas: 7.58
  }
]

// --- Mock Inventory ---
export const MOCK_INVENTORY: InventoryItem[] = [
  { asin: 'B07NFYL5N5', currentStock: 47, reorderPoint: 30, lastRestocked: '2024-01-10', totalUnitsSold: 245 },
  { asin: 'B07VNR2J3J', currentStock: 123, reorderPoint: 50, lastRestocked: '2024-01-12', totalUnitsSold: 389 },
  { asin: 'B08L56PQKK', currentStock: 89, reorderPoint: 40, lastRestocked: '2024-01-14', totalUnitsSold: 512 },
  { asin: 'B07XPHTLH8', currentStock: 210, reorderPoint: 80, lastRestocked: '2024-01-11', totalUnitsSold: 678 },
  { asin: 'B083RGZ8MV', currentStock: 67, reorderPoint: 35, lastRestocked: '2024-01-13', totalUnitsSold: 189 }
]

// --- Calculated Profit Metrics ---
export const calculateProfitMetrics = (): ProfitMetrics => {
  const totalSales = MOCK_ORDERS.reduce((sum, order) => sum + order.itemPrice * order.quantity, 0)
  const totalOrders = MOCK_ORDERS.length
  const totalReturns = MOCK_RETURNS.length
  const amazonFees = MOCK_ORDERS.reduce((sum, order) => sum + order.amazonFee, 0)
  const productCosts = MOCK_ORDERS.reduce((sum, order) => sum + order.itemCost * order.quantity, 0)
  const advertisingCosts = MOCK_ADS.reduce((sum, ad) => sum + ad.spend, 0)

  const totalRevenue = totalSales - amazonFees - productCosts - advertisingCosts
  const netProfit = totalRevenue - totalReturns * 25 // average return cost estimation
  const profitMargin = totalSales > 0 ? (netProfit / totalSales) * 100 : 0

  return {
    totalSales,
    totalOrders,
    netProfit,
    profitMargin,
    totalReturns,
    amazonFees,
    productCosts: productCosts,
    advertisingCosts
  }
}

// --- Product Profit Calculation ---
export const calculateProductProfit = (product: Product, inputs: CalculationInputs): ProductProfitCalc => {
  const grossRevenue = inputs.currentPrice
  const totalCost = inputs.purchaseCost + inputs.shippingCost + inputs.amazonFee + inputs.advertisingCost
  const returnsCost = inputs.returnsRate * inputs.currentPrice
  const netProfit = grossRevenue - totalCost - returnsCost
  const profitMargin = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0

  return {
    product,
    purchaseCost: inputs.purchaseCost,
    shippingCost: inputs.shippingCost,
    amazonFee: inputs.amazonFee,
    advertisingCost: inputs.advertisingCost,
    returnsCost,
    netProfit,
    profitMargin,
    grossRevenue,
    totalCost
  }
}

// --- Export combined data ---
export const MOCK_DATA = {
  products: MOCK_PRODUCTS,
  orders: MOCK_ORDERS,
  returns: MOCK_RETURNS,
  ads: MOCK_ADS,
  inventory: MOCK_INVENTORY,
  profitMetrics: calculateProfitMetrics()
}
