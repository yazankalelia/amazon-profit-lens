import { openDB, DBSchema, IDBPDatabase } from 'idb'

const DB_NAME = 'AmazonProfitLens'
const DB_VERSION = 1

// --- Stores ---
export const STORES = {
  PRODUCTS: 'products',
  ORDERS: 'orders',
  RETURNS: 'returns',
  ADS: 'ads',
  INVENTORY: 'inventory',
  ANALYZED_PRODUCTS: 'analyzedProducts'
} as const

export type StoreName = typeof STORES[keyof typeof STORES]

export type ProfitLensDB = DBSchema & {
  products: { key: string; value: any; indexes: { title: string; status: string } }
  orders: { key: string; value: any; indexes: { asin: string; orderDate: string; status: string } }
  returns: { key: string; value: any; indexes: { asin: string; returnDate: string } }
  ads: { key: string; value: any; indexes: { campaignName: string; date: string } }
  inventory: { key: string; value: any }
  analyzedProducts: { key: string; value: any; indexes: { asin: string; marketplace: string; createdAt: string } }
}

let dbPromise: Promise<IDBPDatabase<ProfitLensDB>> | null = null

async function getDB(): Promise<IDBPDatabase<ProfitLensDB>> {
  if (dbPromise) return dbPromise
  dbPromise = openDB<ProfitLensDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Products store
      if (!db.objectStoreNames.contains(STORES.PRODUCTS)) {
        const productsStore = db.createObjectStore(STORES.PRODUCTS, { keyPath: 'asin' })
        productsStore.createIndex('title', 'title', { unique: false })
        productsStore.createIndex('status', 'status', { unique: false })
      }
      // Orders store
      if (!db.objectStoreNames.contains(STORES.ORDERS)) {
        const ordersStore = db.createObjectStore(STORES.ORDERS, { keyPath: 'orderId' })
        ordersStore.createIndex('asin', 'asin', { unique: false })
        ordersStore.createIndex('orderDate', 'orderDate', { unique: false })
        ordersStore.createIndex('status', 'status', { unique: false })
      }
      // Returns store
      if (!db.objectStoreNames.contains(STORES.RETURNS)) {
        const returnsStore = db.createObjectStore(STORES.RETURNS, { keyPath: 'returnId' })
        returnsStore.createIndex('asin', 'asin', { unique: false })
        returnsStore.createIndex('returnDate', 'returnDate', { unique: false })
      }
      // Ads store
      if (!db.objectStoreNames.contains(STORES.ADS)) {
        const adsStore = db.createObjectStore(STORES.ADS, { keyPath: 'id' })
        adsStore.createIndex('campaignName', 'campaignName', { unique: false })
        adsStore.createIndex('date', 'date', { unique: false })
      }
      // Inventory store
      if (!db.objectStoreNames.contains(STORES.INVENTORY)) {
        db.createObjectStore(STORES.INVENTORY, { keyPath: 'asin' })
      }
      // Analyzed Products store
      if (!db.objectStoreNames.contains(STORES.ANALYZED_PRODUCTS)) {
        const analyzedStore = db.createObjectStore(STORES.ANALYZED_PRODUCTS, { keyPath: 'id' })
        analyzedStore.createIndex('asin', 'asin', { unique: false })
        analyzedStore.createIndex('marketplace', 'marketplace', { unique: false })
        analyzedStore.createIndex('createdAt', 'createdAt', { unique: false })
      }
    }
  })
  return dbPromise
}

export async function getAll<T>(storeName: StoreName): Promise<T[]> {
  const db = await getDB()
  return db.getAll(storeName)
}

export async function putAll<T>(storeName: StoreName, items: T[]): Promise<void> {
  const db = await getDB()
  const tx = db.transaction(storeName, 'readwrite')
  await tx.objectStore(storeName).clear()
  for (const item of items) {
    await tx.objectStore(storeName).put(item)
  }
  await tx.done
}

export async function getByKey<T>(storeName: StoreName, key: string): Promise<T | undefined> {
  const db = await getDB()
  return db.get(storeName, key)
}

export async function deleteByKey(storeName: StoreName, key: string): Promise<void> {
  const db = await getDB()
  await db.delete(storeName, key)
}

export const dbService = {
  getAll,
  putAll,
  getByKey,
  deleteByKey,
  clearStore: async (storeName: StoreName) => {
    const db = await getDB()
    await db.clear(storeName)
  },
  init: getDB
}