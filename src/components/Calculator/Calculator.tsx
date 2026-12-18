import React, { useState, useCallback } from 'react'
import useStore from '../../store'
import { Product, CalculationInputs, ProductProfitCalc } from '../../utils/types'

const Calculator: React.FC = () => {
  const products = useStore(state => state.products)
  const calculateProductProfit = useStore(state => state.calculateProductProfit)
  const [inputs, setInputs] = useState<CalculationInputs>({
    purchaseCost: 0,
    shippingCost: 0,
    amazonFee: 0,
    advertisingCost: 0,
    returnsRate: 0.1,
    currentPrice: 0,
  })
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [result, setResult] = useState<ProductProfitCalc | null>(null)

  // Handle product selection
  const handleProductSelect = useCallback((product: Product) => {
    setSelectedProduct(product)
    // Set default inputs based on product data
    setInputs({
      purchaseCost: product.purchaseCost,
      shippingCost: product.shippingCost,
      amazonFee: product.amazonFee,
      advertisingCost: product.advertisingCost,
      returnsRate: 0.1,
      currentPrice: product.purchaseCost * 2.5,
    })
  }, [])

  // Calculate profit
  const handleCalculate = useCallback(() => {
    if (!selectedProduct) return

    const calcInputs: CalculationInputs = {
      purchaseCost: inputs.purchaseCost,
      shippingCost: inputs.shippingCost,
      amazonFee: inputs.amazonFee,
      advertisingCost: inputs.advertisingCost,
      returnsRate: inputs.returnsRate,
      currentPrice: inputs.currentPrice,
    }

    const profitCalc = calculateProductProfit(selectedProduct, calcInputs)
    setResult(profitCalc)
  }, [selectedProduct, inputs, calculateProductProfit])

  // Handle inputs change
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setInputs(prev => ({
      ...prev,
      [name]: name === 'returnsRate' ? parseFloat(value) : parseFloat(value) || 0,
    }))
  }, [])

  return (
    <div className="min-h-screen bg-amazon-dark text-amazon-orange p-6">
      <header className="mb-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">حاسبة الربحية</h1>
        <p className="text-amazon-orange/60 text-lg">احسب ربحية المنتج مع جميع التكاليف</p>
      </header>

      <div className="max-w-3xl mx-auto">
        {/* Product Selection */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20 mb-6">
          <h3 className="text-lg font-bold mb-4">اختر Product</h3>
          <div className="grid grid-cols-2 gap-2">
            {products.map((product) => (
              <button
                key={product.asin}
                onClick={() => handleProductSelect(product)}
                className={`w-full py-3 px-4 text-left rounded-xl ${
                  selectedProduct?.asin === product.asin
                    ? 'bg-amazon-orange text-white font-medium'
                    : 'text-amazon-orange/60 hover:bg-amazon-orange/5 transition-colors'
                }`}
              >
                <span className="font-medium">{product.title}</span>
                <span className="text-amazon-orange/60 text-sm ml-2">({product.asin})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Inputs Form */}
        {selectedProduct && (
          <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20 mb-6">
            <h3 className="text-lg font-bold mb-4">إدخال تفاصيل التكاليف</h3>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm text-amazon-orange/60 mb-1 block">سعر الشراء</label>
                <input
                  type="number"
                  name="purchaseCost"
                  value={inputs.purchaseCost}
                  onChange={handleInputChange}
                  className="w-full bg-amazon-dark text-white px-3 py-2 rounded border border-amazon-orange/20 focus:outline-none focus:border-amazon-orange"
                />
                <span>{selectedProduct.purchaseCost.toLocaleString()} $</span>
              </div>

              <div>
                <label className="text-sm text-amazon-orange/60 mb-1 block">رسوم الشحن</label>
                <input
                  type="number"
                  name="shippingCost"
                  value={inputs.shippingCost}
                  onChange={handleInputChange}
                  className="w-full bg-amazon-dark text-white px-3 py-2 rounded border border-amazon-orange/20 focus:outline-none focus:border-amazon-orange"
                />
                <span>{selectedProduct.shippingCost.toLocaleString()} $</span>
              </div>

              <div>
                <label className="text-sm text-amazon-orange/60 mb-1 block">رسوم أمازون</label>
                <input
                  type="number"
                  name="amazonFee"
                  value={inputs.amazonFee}
                  onChange={handleInputChange}
                  className="w-full bg-amazon-dark text-white px-3 py-2 rounded border border-amazon-orange/20 focus:outline-none focus:border-amazon-orange"
                />
                <span>{selectedProduct.amazonFee.toLocaleString()} $</span>
              </div>

              <div>
                <label className="text-sm text-amazon-orange/60 mb-1 block">تكاليف الإعلانات</label>
                <input
                  type="number"
                  name="advertisingCost"
                  value={inputs.advertisingCost}
                  onChange={handleInputChange}
                  className="w-full bg-amazon-dark text-white px-3 py-2 rounded border border-amazon-orange/20 focus:outline-none focus:border-amazon-orange"
                />
                <span>{selectedProduct.advertisingCost.toLocaleString()} $</span>
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm text-amazon-orange/60 mb-1 block">معدل المرتجعات (%)</label>
              <input
                type="number"
                name="returnsRate"
                value={inputs.returnsRate}
                onChange={handleInputChange}
                className="w-full bg-amazon-dark text-white px-3 py-2 rounded border border-amazon-orange/20 focus:outline-none focus:border-amazon-orange"
                min="0"
                max="1"
                step="0.01"
              />
              <span>{(inputs.returnsRate * 100).toFixed(1)}%</span>
            </div>

            <div className="mb-4">
              <label className="text-sm text-amazon-orange/60 mb-1 block">سعر البيع الحالي</label>
              <input
                type="number"
                name="currentPrice"
                value={inputs.currentPrice}
                onChange={handleInputChange}
                className="w-full bg-amazon-dark text-white px-3 py-2 rounded border border-amazon-orange/20 focus:outline-none focus:border-amazon-orange"
              />
              <span>{(selectedProduct.purchaseCost * 2.5).toLocaleString()} $</span>
            </div>

            <button
              onClick={handleCalculate}
              className="w-full bg-amazon-orange text-white px-6 py-3 rounded-full font-medium hover:opacity-90 transition-opacity"
            >
              احسب الربحية
            </button>
          </div>
        )}

        {/* Result Display */}
        {result && (
          <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20 mt-8">
            <h3 className="text-lg font-bold mb-4">نتائج حساب الربحية</h3>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm text-amazon-orange/60 mb-1">إجمالي الإيرادات</p>
                <p className="text-2xl font-bold amazon-orange">{result.grossRevenue.toLocaleString()} $</p>
              </div>
              <div>
                <p className="text-sm text-amazon-orange/60 mb-1">التكاليف الإجمالية</p>
                <p className="text-2xl font-bold text-amazon-orange">{result.totalCost.toLocaleString()} $</p>
              </div>
              <div>
                <p className="text-sm text-amazon-orange/60 mb-1">صافي الربح</p>
                <p className="text-2xl font-bold text-amazon-orange">{result.netProfit.toLocaleString()} $</p>
              </div>
              <div>
                <p className="text-sm text-amazon-orange/60 mb-1">هامش الربح</p>
                <p className="text-2xl font-bold text-amazon-orange">{result.profitMargin.toFixed(1)}%</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-amazon-orange/60">شراء:</p>
                <p>{result.purchaseCost.toLocaleString()} $</p>
              </div>
              <div>
                <p className="text-amazon-orange/60">شحن:</p>
                <p>{result.shippingCost.toLocaleString()} $</p>
              </div>
              <div>
                <p className="text-amazon-orange/60">رسوم أمازون:</p>
                <p>{result.amazonFee.toLocaleString()} $</p>
              </div>
              <div>
                <p className="text-amazon-orange/60">إعلانات:</p>
                <p>{result.advertisingCost.toLocaleString()} $</p>
              </div>
              <div>
                <p className="text-amazon-orange/60">تكلفة المرتجعات:</p>
                <p>{result.returnsCost.toLocaleString()} $</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Calculator