import { create } from 'zustand'
import type {
  Product,
  Order,
  Return,
  AdCampaign,
  InventoryItem,
  ProfitMetrics,
  CalculationInputs,
  ProductProfitCalc,
  AnalyzedProduct,
} from '../utils/types'
import { calculateProfitMetrics, calculateProductProfit, MOCK_DATA } from '../data/mockData'
import { getAll, putAll, getByKey, deleteByKey } from '../utils/db'
import { dbService } from '../utils/db'

// Selectors type
export const productsSelector = 'products'
export const ordersSelector = 'orders'
export const returnsSelector = 'returns'
export const adsSelector = 'ads'
export const inventorySelector = 'inventory'
export const analyzedProductsSelector = 'analyzedProducts'

type StoreKeys = 'products' | 'orders' | 'returns' | 'ads' | 'inventory' | 'analyzedProducts'

// Store interface
export interface ProfitLensStore {
  // State
  products: Product[]
  orders: Order[]
  returns: Return[]
  ads: AdCampaign[]
  inventory: InventoryItem[]
  analyzedProducts: AnalyzedProduct[]
  profitMetrics: ProfitMetrics

  // Actions
  initialize: () => Promise<void>
  getAll: <K extends StoreKeys>(key: K) => ProfitLensStore[K]
  putAll: <K extends StoreKeys>(key: K, items: ProfitLensStore[K]) => Promise<void>
  getByKey: <K extends StoreKeys>(key: K, id: string) => Promise<ProfitLensStore[K] | undefined>
  deleteByKey: <K extends StoreKeys>(key: K, id: string) => Promise<void>
  clearAll: () => Promise<void>

  // Mock data getters
  getMockProducts: () => Product[]
  getMockOrders: () => Order[]
  getMockReturns: () => Return[]
  getMockAds: () => AdCampaign[]
  getMockInventory: () => InventoryItem[]

  // Calculations
  calculateProfitMetrics: () => ProfitMetrics
  calculateProductProfit: (product: Product, inputs: CalculationInputs) => ProductProfitCalc
}

const useStore = create<ProfitLensStore>((set, get) => ({
  // Initial state from IndexedDB or mock
  products: [],
  orders: [],
  returns: [],
  ads: [],
  inventory: [],
  analyzedProducts: [],
  profitMetrics: calculateProfitMetrics(),

  initialize: async () => {
    const products = (await getAll(productsSelector)) as Product[]
    const orders = (await getAll(ordersSelector)) as Order[]
    const returns = (await getAll(returnsSelector)) as Return[]
    const ads = (await getAll(adsSelector)) as AdCampaign[]
    const inventory = (await getAll(inventorySelector)) as InventoryItem[]
    const analyzedProducts = (await getAll(analyzedProductsSelector)) as AnalyzedProduct[]
    set({ products, orders, returns, ads, inventory, analyzedProducts })

    // If stores are empty, populate with mock data
    const storedProducts = get().products
    const storedOrders = get().orders

    if (storedProducts.length === 0 || storedOrders.length === 0) {
      await putAll(productsSelector, MOCK_DATA.products)
      await putAll(ordersSelector, MOCK_DATA.orders)
      await putAll(returnsSelector, MOCK_DATA.returns)
      await putAll(adsSelector, MOCK_DATA.ads)
      await putAll(inventorySelector, MOCK_DATA.inventory)
      set({
        products: MOCK_DATA.products,
        orders: MOCK_DATA.orders,
        returns: MOCK_DATA.returns,
        ads: MOCK_DATA.ads,
        inventory: MOCK_DATA.inventory,
        profitMetrics: calculateProfitMetrics(),
      })
    }
  },

  getAll: (key) => get()[key],

  putAll: async (key: StoreKeys, items: any) => {
    await putAll(key, items)
    set(() => ({
      [key]: items
    }))
  },

  getByKey: async (key: StoreKeys, id: string) => getByKey(key, id),

  deleteByKey: async (key: StoreKeys, id: string) => deleteByKey(key, id),

  clearAll: async () => {
    await dbService.clearStore(productsSelector)
    await dbService.clearStore(ordersSelector)
    await dbService.clearStore(returnsSelector)
    await dbService.clearStore(adsSelector)
    await dbService.clearStore(inventorySelector)
    await dbService.clearStore(analyzedProductsSelector)
    set({
      products: [],
      orders: [],
      returns: [],
      ads: [],
      inventory: [],
      analyzedProducts: [],
      profitMetrics: calculateProfitMetrics()
    })
  },

  // Mock data getters
  getMockProducts: () => MOCK_DATA.products,
  getMockOrders: () => MOCK_DATA.orders,
  getMockReturns: () => MOCK_DATA.returns,
  getMockAds: () => MOCK_DATA.ads,
  getMockInventory: () => MOCK_DATA.inventory,

  // Calculations
  calculateProfitMetrics: () => calculateProfitMetrics(),

  calculateProductProfit: (product, inputs) =>
    calculateProductProfit(product, inputs)
}))

export default useStore