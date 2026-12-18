import React from 'react'
import useStore from '../../store'
import { InventoryItem } from '../../utils/types'

const Inventory: React.FC = () => {
  const inventory = useStore(state => state.inventory)

  return (
    <div className="min-h-screen bg-amazon-dark text-amazon-orange p-6">
      <header className="mb-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">المخزون</h1>
        <p className="text-amazon-orange/60 text-lg">مراقبة مستويات المخزون</p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {inventory.map((item: InventoryItem) => (
          <div
            key={item.asin}
            className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20 hover:transition-all duration-300"
            style={{ borderLeft: item.currentStock <= item.reorderPoint ? '3px solid #ff4d4d' : '3px solid #4ade80' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="text-lg font-bold">{item.asin}</span>
                <span className="text-amazon-orange/60 text-sm">ASIN</span>
              </div>
              <div className="text-right">
                <span className="text-3xl font-bold">{item.currentStock}</span>
                <span className="text-amazon-orange/60 text-xs">وحدة</span>
              </div>
            </div>

            <p className="text-sm text-amazon-orange/60 mb-2">نقطة إعادة الطلب: {item.reorderPoint}</p>

            <div className="mb-3">
              <div className="h-2 bg-amazon-orange/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amazon-orange transition-all duration-500"
                  style={{ width: Math.min((item.currentStock / (item.reorderPoint * 2)) * 100, 100) + '%' }}
                ></div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span>بُعِيت:</span>
              <span>{item.totalUnitsSold} وحدة</span>
            </div>

            <div className="mt-2">
              {item.currentStock <= item.reorderPoint ? (
                <span className="text-sm text-red-500 font-medium">⚠️ ناقص - إعادة الطلب مطلوبة</span>
              ) : (
                <span className="text-sm text-amazon-orange/60 font-medium">✓ كافٍ</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Inventory