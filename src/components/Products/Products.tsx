import React from 'react'
import useStore from '../../store'
import { CalculationInputs, ProductProfitCalc, InventoryItem } from '../../utils/types'

const Products: React.FC = () => {
  const products = useStore(state => state.products)
  const inventory = useStore(state => state.inventory)

  // Create inventory lookup map
  const inventoryMap = new Map(inventory.map(item => [item.asin, item]))

  // Calculate profit for each product
  const productCalculations = products.map(product => {
    const invItem = inventoryMap.get(product.asin)
    const inputs: CalculationInputs = {
      purchaseCost: product.purchaseCost,
      shippingCost: product.shippingCost,
      amazonFee: product.amazonFee,
      advertisingCost: product.advertisingCost,
      returnsRate: 0.1, // default 10% returns rate
      currentPrice: product.purchaseCost * 2.5, // estimated price
    }
    const calc = useStore.getState().calculateProductProfit(product, inputs)
    return {
      ...product,
      ...calc,
      invItem,
    }
  })

  return (
    <div className="min-h-screen bg-amazon-dark text-amazon-orange p-6">
      <header className="mb-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">منتجاتي</h1>
        <p className="text-amazon-orange/60 text-lg">إدارة المنتجات والربحية</p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {productCalculations.map((calc: ProductProfitCalc & { invItem?: InventoryItem }) => (
          <div
            key={calc.product.asin}
            className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20 hover:transition-all duration-300"
          >
            <h3 className="text-lg font-bold mb-3">{calc.product.title}</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-amazon-orange">إجمالي الإيرادات:</span>
                <span>{calc.grossRevenue.toLocaleString()} $</span>
              </div>
              <div>
                <span className="text-amazon-orange">التكاليف الإجمالية:</span>
                <span>{calc.totalCost.toLocaleString()} $</span>
              </div>
              <div>
                <span className="text-amazon-orange">صافي الربح:</span>
                <span className="text-amazon-orange font-bold">{calc.netProfit.toLocaleString()} $</span>
              </div>
              <div>
                <span className="text-amazon-orange">هامش الربح:</span>
                <span>{calc.profitMargin.toFixed(1)} %</span>
              </div>
            </div>

            <div className="mt-4">
              <h4 className="font-medium mb-2">تفاصيل التكاليف</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <span>شراء:</span> {calc.purchaseCost.toLocaleString()} $
                <span>شحن:</span> {calc.shippingCost.toLocaleString()} $
                <span>رسوم أمازون:</span> {calc.amazonFee.toLocaleString()} $
                <span>إعلانات:</span> {calc.advertisingCost.toLocaleString()} $
              </div>
            </div>

            <div className="mt-3">
              <h4 className="font-medium mb-2">حالة المخزون</h4>
              <div className="flex items-center gap-2 text-xs">
                <span>المخزون الحالي:</span>
                <span>{calc.product.currentStock} وحدة</span>
                <span className={calc.product.currentStock <= 10 ? 'text-red-500' : 'text-amazon-orange/60'}>
                  {calc.invItem && calc.product.currentStock <= calc.invItem.reorderPoint ? '⚠️ ناقص' : '✓'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Products