import React, { useState, useCallback } from 'react'
import useStore from '../../store'
import { Product, Order, Return, AdCampaign, InventoryItem } from '../../utils/types'

const Import: React.FC = () => {
  const [isImporting, setIsImporting] = useState(false)
  const [status, setStatus] = useState<string>('')
  const [fileData, setFileData] = useState<string[]>([])
  const [error, setError] = useState<string>('')

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event: ProgressEvent<FileReader>) => {
      const text = event.target?.result as string
      const lines = text.split('\n').filter(line => line.trim())
      setFileData(lines)
      setStatus(`تم تحميل ${lines.length} صف`)
      setError('')
    }
    reader.readAsText(file)
  }, [])

  const validateCSVRow = (row: string, type: 'products' | 'orders' | 'returns' | 'ads' | 'inventory'): boolean => {
    const fields = row.split(',')
    switch (type) {
      case 'products':
        return fields.length >= 10
      case 'orders':
        return fields.length >= 8
      case 'returns':
        return fields.length >= 8
      case 'ads':
        return fields.length >= 9
      case 'inventory':
        return fields.length >= 5
      default:
        return false
    }
  }

  const handleImport = useCallback(async (type: 'products' | 'orders' | 'returns' | 'ads' | 'inventory') => {
    setIsImporting(true)
    setError('')
    setStatus('')

    try {
      const validRows = fileData.filter(row => validateCSVRow(row, type))

      if (validRows.length === 0) {
        setError('لا توجد صفوف صحيحة في الملف')
        setIsImporting(false)
        return
      }

      let importedItems: any[]

      switch (type) {
        case 'products':
          importedItems = validRows.map((row: string) => {
            const fields = row.split(',')
            return {
              asin: fields[0] || '',
              title: fields[1] || 'منتج جديد',
              category: fields[2] || 'Non-category',
              sku: fields[3] || `SKU-${Date.now()}`,
              purchaseCost: parseFloat(fields[4] || '0') || 0,
              shippingCost: parseFloat(fields[5] || '0') || 0,
              amazonFee: parseFloat(fields[6] || '0') || 0,
              advertisingCost: parseFloat(fields[7] || '0') || 0,
              returnsCount: parseInt(fields[8] || '0') || 0,
              currentStock: parseInt(fields[9] || '0') || 0,
            } as Product
          })
          useStore.getState().putAll('products', importedItems)
          setStatus(`تم استيراد ${importedItems.length} منتج`)
          break

        case 'orders':
          importedItems = validRows.map((row: string) => {
            const fields = row.split(',')
            return {
              orderId: fields[0] || '',
              asin: fields[1] || '',
              orderDate: fields[2] || '',
              orderStatus: fields[3] || 'Pending',
              quantity: parseInt(fields[4] || '1') || 1,
              itemPrice: parseFloat(fields[5] || '0') || 0,
              itemCost: parseFloat(fields[6] || '0') || 0,
              shippingCost: parseFloat(fields[7] || '0') || 0,
            } as Order
          })
          useStore.getState().putAll('orders', importedItems)
          setStatus(`تم استيراد ${importedItems.length} طلب`)
          break

        case 'returns':
          importedItems = validRows.map((row: string) => {
            const fields = row.split(',')
            return {
              returnId: fields[0] || '',
              asin: fields[1] || '',
              returnDate: fields[2] || '',
              reason: fields[3] || '',
              refundAmount: parseFloat(fields[4] || '0') || 0,
              originalItemPrice: parseFloat(fields[5] || '0') || 0,
              orderId: fields[6] || '',
              status: fields[7] || 'Pending',
            } as Return
          })
          useStore.getState().putAll('returns', importedItems)
          setStatus(`تم استيراد ${importedItems.length} مرتجع`)
          break

        case 'ads':
          importedItems = validRows.map((row: string) => {
            const fields = row.split(',')
            return {
              id: fields[0] || `AD-${Date.now()}`,
              campaignName: fields[1] || 'New Campaign',
              date: fields[2] || '',
              clicks: parseInt(fields[3] || '0') || 0,
              impressions: parseInt(fields[4] || '0') || 0,
              spend: parseFloat(fields[5] || '0') || 0,
              sales: parseFloat(fields[6] || '0') || 0,
              acos: parseFloat(fields[7] || '0') || 0,
              roas: parseFloat(fields[8] || '0') || 0,
            } as AdCampaign
          })
          useStore.getState().putAll('ads', importedItems)
          setStatus(`تم استيراد ${importedItems.length} حملة إعلانية`)
          break

        case 'inventory':
          importedItems = validRows.map((row: string) => {
            const fields = row.split(',')
            return {
              asin: fields[0] || '',
              currentStock: parseInt(fields[1] || '0') || 0,
              reorderPoint: parseInt(fields[2] || '20') || 20,
              lastRestocked: fields[3] || '',
              totalUnitsSold: parseInt(fields[4] || '0') || 0,
            } as InventoryItem
          })
          useStore.getState().putAll('inventory', importedItems)
          setStatus(`تم استيراد ${importedItems.length} عنصر مخزون`)
          break
      }

      setIsImporting(false)
    } catch (err: any) {
      setError(`خطأ في الاستيراد: ${err.message}`)
      setIsImporting(false)
    }
  }, [fileData])

  const typeLabels: Record<string, string> = {
    products: 'المنتجات',
    orders: 'الطلبات',
    returns: 'المرتجعات',
    ads: 'الحملات الإعلانية',
    inventory: 'المخزون',
  }

  const typeHeaders: Record<string, string[]> = {
    products: ['ASIN', 'Title', 'Category', 'SKU', 'Purchase Cost', 'Shipping Cost', 'Amazon Fee', 'Ad Cost', 'Returns Count', 'Current Stock'],
    orders: ['Order ID', 'ASIN', 'Order Date', 'Order Status', 'Quantity', 'Item Price', 'Item Cost', 'Shipping Cost'],
    returns: ['Return ID', 'ASIN', 'Return Date', 'Reason', 'Refund Amount', 'Original Price', 'Order ID', 'Status'],
    ads: ['ID', 'Campaign Name', 'Date', 'Clicks', 'Impressions', 'Spend', 'Sales', 'ACOS', 'ROAS'],
    inventory: ['ASIN', 'Current Stock', 'Reorder Point', 'Last Restocked', 'Total Units Sold'],
  }

  return (
    <div className="min-h-screen bg-amazon-dark text-amazon-orange p-6">
      <header className="mb-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">استيراد البيانات</h1>
        <p className="text-amazon-orange/60 text-lg">استيراد تقارير CSV من أمازون</p>
      </header>

      <div className="max-w-2xl mx-auto">
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20 mb-6">
          <h3 className="text-lg font-bold mb-4">استيراد ملف CSV</h3>

          <div className="mb-4">
            <label className="text-amazon-orange/60 mb-2 block">اسحب الملف أو استعرض</label>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="w-full bg-amazon-dark text-white px-3 py-2 rounded border border-amazon-orange/20 cursor-pointer"
            />
          </div>

          {fileData.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">معاينة البيانات ({fileData.length} صف):</h4>
              <div className="overflow-x-auto">
                <table className="w-full min-w-full text-sm">
                  <thead>
                    <tr>
                      <th className="border-b border-amazon-orange/20">الصف</th>
                      {(fileData[0]?.split(',') || []).map((header: string, i: number) => (
                        <th key={i} className="border-b border-amazon-orange/10 px-3 py-2 text-left">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {fileData.slice(0, 5).map((row: string, i: number) => (
                      <tr key={i}>
                        <td className="border-b border-amazon-orange/10 px-3 py-2">{i + 1}</td>
                        {row.split(',').map((cell: string, j: number) => (
                          <td key={j} className="border-b border-amazon-orange/10 px-3 py-2 whitespace-normal">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-3 p-3 bg-amazon-orange/10 rounded-xl text-amazon-orange text-sm">
              {error}
            </div>
          )}

          {status && (
            <div className="mt-3 p-3 bg-amazon-green/10 rounded-xl text-amazon-green text-sm">
              {status}
            </div>
          )}
        </div>

        <div className="mt-6 space-y-4">
          <h3 className="text-lg font-bold">نوع البيانات للاستيراد</h3>
          <div className="grid grid-cols-2 gap-3">
            {(['products', 'orders', 'returns', 'ads', 'inventory'] as const).map((type) => (
              <div key={type} className="bg-white/5 backdrop-blur-xl rounded-xl p-4 border border-amazon-orange/20">
                <h4 className="font-medium mb-2">{typeLabels[type]}</h4>
                <p className="text-xs text-amazon-orange/60 mb-3">
                  الأعمدة: {typeHeaders[type]?.join(', ')}
                </p>
                <button
                  disabled={isImporting || fileData.length === 0}
                  onClick={() => handleImport(type)}
                  className={`w-full py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                    isImporting || fileData.length === 0
                      ? 'bg-amazon-orange/30 text-amazon-orange/50 cursor-not-allowed'
                      : 'bg-amazon-orange text-white hover:opacity-90'
                  }`}
                >
                  استيراد كـ {typeLabels[type]}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Import