import React, { useMemo } from 'react'
import useStore from '../../store'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts'
import { Order, Return, AdCampaign, InventoryItem } from '../../utils/types'

const Dashboard: React.FC = () => {
  const orders = useStore(state => state.orders) as Order[]
  const returns = useStore(state => state.returns) as Return[]
  const ads = useStore(state => state.ads) as AdCampaign[]
  const inventory = useStore(state => state.inventory) as InventoryItem[]
  const calculateProfitMetrics = useStore(state => state.calculateProfitMetrics)

  // Calculate metrics
  const metrics = useMemo(() => calculateProfitMetrics(), [calculateProfitMetrics]) as import('../../utils/types').ProfitMetrics

  // Prepare chart data
  const salesChartData = useMemo(() => {
    const salesByDate: Record<string, { date: string; sales: number; spend: number }> = {}
    orders.forEach(order => {
      const date = order.orderDate.split('T')[0] || ''
      if (!salesByDate[date]) {
        salesByDate[date] = { date, sales: 0, spend: 0 }
      }
      salesByDate[date].sales += order.itemPrice * order.quantity
    })
    ads.forEach(ad => {
      const date = ad.date.split('T')[0] || ''
      if (!salesByDate[date]) {
        salesByDate[date] = { date, sales: 0, spend: 0 }
      }
      salesByDate[date].spend += ad.spend
    })
    return Object.values(salesByDate).sort((a, b) => a.date.localeCompare(b.date))
  }, [orders, ads])

  const profitOverTimeData = useMemo(() => {
    const profitByDate: Record<string, { date: string; profit: number }> = {}
    orders.forEach(order => {
      const date = order.orderDate.split('T')[0] || ''
      if (!profitByDate[date]) {
        profitByDate[date] = { date, profit: 0 }
      }
      profitByDate[date].profit += order.itemPrice * order.quantity
    })
    returns.forEach(ret => {
      const date = ret.returnDate.split('T')[0] || ''
      if (!profitByDate[date]) {
        profitByDate[date] = { date, profit: 0 }
      }
      profitByDate[date].profit -= ret.refundAmount
    })
    return Object.values(profitByDate).sort((a, b) => a.date.localeCompare(b.date))
  }, [orders, returns])

  const adsChartData = useMemo(() =>
    ads.map(ad => ({
      campaignName: ad.campaignName,
      roas: ad.roas,
      spend: ad.spend,
      sales: ad.sales,
      acos: ad.acos,
    }))
  , [ads])

  return (
    <div className="min-h-screen bg-amazon-dark text-amazon-orange p-6">
      <header className="mb-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">Amazon Profit Lens</h1>
        <p className="text-amazon-orange/60 text-lg">مرصد تحليل الأرباح — لوحة التحكم</p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Total Sales Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
          <h3 className="text-sm font-medium text-amazon-orange/60 mb-2">إجمالي المبيعات</h3>
          <p className="text-3xl font-bold">{metrics.totalSales?.toLocaleString() || '0'} $</p>
        </div>

        {/* Total Orders Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
          <h3 className="text-sm font-medium text-amazon-orange/60 mb-2">عدد الطلبات</h3>
          <p className="text-3xl font-bold">{metrics.totalOrders || '0'} طلب</p>
        </div>

        {/* Net Profit Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
          <h3 className="text-sm font-medium text-amazon-orange/60 mb-2">صافي الأرباح</h3>
          <p className="text-3xl font-bold text-amazon-orange">{metrics.netProfit?.toLocaleString() || '0'} $</p>
        </div>

        {/* Profit Margin Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
          <h3 className="text-sm font-medium text-amazon-orange/60 mb-2">هامش الربح</h3>
          <p className="text-3xl font-bold">{metrics.profitMargin?.toFixed(1) || '0'} %</p>
        </div>

        {/* Returns Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
          <h3 className="text-sm font-medium text-amazon-orange/60 mb-2">المرتجعات</h3>
          <p className="text-3xl font-bold red-500">{metrics.totalReturns || '0'} منتج</p>
        </div>

        {/* Amazon Fees Card */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
          <h3 className="text-sm font-medium text-amazon-orange/60 mb-2">رسوم أمازون</h3>
          <p className="text-3xl font-bold">{metrics.amazonFees?.toLocaleString() || '0'} $</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Sales Chart */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
          <h3 className="text-lg font-bold mb-4">مخطط المبيعات</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" label={{ value: 'التاريخ', angle: -45, margin: { top: 20 } }} />
              <YAxis label={{ value: 'الدخل ($)' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="spend" fill="#FF9900" label={{ value: 'الإنفاق' }} />
              <Bar dataKey="sales" fill="rgba(255, 255, 255, 0.8)" label={{ value: 'المبيعات' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Profit Over Time Chart */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
          <h3 className="text-lg font-bold mb-4">ربح على مدار الوقت</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={profitOverTimeData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" label={{ value: 'التاريخ', angle: -45, margin: { top: 20 } }} />
              <YAxis label={{ value: 'الربح ($)' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="profit" fill="#FF9900" label={{ value: 'الربح' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Advertising ROI Chart */}
        <div className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
          <h3 className="text-lg font-bold mb-4">ROI الإعلانات</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={adsChartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="campaignName" label={{ value: 'اسم الحملة' }} />
              <YAxis label={{ value: 'ROAS' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="roas" fill="#FF9900" label={{ value: 'ROAS' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Inventory Section */}
      <div className="mt-8 bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20">
        <h3 className="text-lg font-bold mb-4">حالة المخزون</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-full">
            <thead>
              <tr className="border-b border-amazon-orange/20">
                <th className="text-left py-3 font-medium">ASIN</th>
                <th className="text-left py-3 font-medium">المخزون الحالي</th>
                <th className="text-left py-3 font-medium">نقطة إعادة الطلب</th>
                <th className="text-left py-3 font-medium">وحدات مباعة</th>
                <th className="text-left py-3 font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item: InventoryItem) => (
                <tr key={item.asin} className="border-b border-amazon-orange/10 hover:bg-amazon-orange/5">
                  <td className="py-3 font-medium">{item.asin}</td>
                  <td className="py-3">{item.currentStock}</td>
                  <td className="py-3">{item.reorderPoint}</td>
                  <td className="py-3">{item.totalUnitsSold}</td>
                  <td className="py-3">
                    {item.currentStock <= item.reorderPoint ? '⚠️ ناقص' : '✓ جيد'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Dashboard