import React from 'react'
import useStore from '../../store'
import { Return } from '../../utils/types'

const Returns: React.FC = () => {
  const returns = useStore(state => state.returns)

  return (
    <div className="min-h-screen bg-amazon-dark text-amazon-orange p-6">
      <header className="mb-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">المرتجعات</h1>
        <p className="text-amazon-orange/60 text-lg">متابعة المرتجعات والاسترداد</p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-full bg-white/5 backdrop-blur-xl rounded-xl border border-amazon-orange/20">
          <thead>
            <tr className="border-b border-amazon-orange/20">
              <th className="text-left py-3 font-medium">رقم الإرجاع</th>
              <th className="text-left py-3 font-medium">ASIN</th>
              <th className="text-left py-3 font-medium">التاريخ</th>
              <th className="text-left py-3 font-medium">السبب</th>
              <th className="text-left py-3 font-medium">المبلغ المسترد</th>
              <th className="text-left py-3 font-medium">الحالة</th>
            </tr>
          </thead>
          <tbody>
            {returns.map((r: Return) => (
              <tr key={r.returnId} className="border-b border-amazon-orange/10 hover:bg-amazon-orange/5">
                <td className="py-3 font-medium">{r.returnId}</td>
                <td className="py-3">{r.asin}</td>
                <td className="py-3">{new Date(r.returnDate).toLocaleDateString('ar-AE')}</td>
                <td className="py-3">{r.reason}</td>
                <td className="py-3">
                  {r.refundAmount} $
                </td>
                <td className="py-3">
                  {r.status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6">
        <button className="bg-amazon-orange text-white px-6 py-3 rounded-full font-medium hover:opacity-90 transition-opacity">
          تصدير سجل المرتجعات
        </button>
      </div>
    </div>
  )
}

export default Returns