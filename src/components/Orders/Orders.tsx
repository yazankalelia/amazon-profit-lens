import React from 'react'
import useStore from '../../store'
import { Order } from '../../utils/types'

const Orders: React.FC = () => {
  const orders = useStore(state => state.orders)

  return (
    <div className="min-h-screen bg-amazon-dark text-amazon-orange p-6">
      <header className="mb-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">الطلبات</h1>
        <p className="text-amazon-orange/60 text-lg">متابعة حالة الطلبات</p>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-full bg-white/5 backdrop-blur-xl rounded-xl border border-amazon-orange/20">
          <thead>
            <tr className="border-b border-amazon-orange/20">
              <th className="text-left py-3 font-medium">رقم الطلب</th>
              <th className="text-left py-3 font-medium">ASIN</th>
              <th className="text-left py-3 font-medium">التاريخ</th>
              <th className="text-left py-3 font-medium">الحالة</th>
              <th className="text-left py-3 font-medium">الكمية</th>
              <th className="text-left py-3 font-medium">الإجمالي</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order: Order) => (
              <tr key={order.orderId} className="border-b border-amazon-orange/10 hover:bg-amazon-orange/5">
                <td className="py-3 font-medium">{order.orderId}</td>
                <td className="py-3">{order.asin}</td>
                <td className="py-3">{new Date(order.orderDate).toLocaleDateString('ar-AE')}</td>
                <td className="py-3">
                  {order.orderStatus}
                </td>
                <td className="py-3">{order.quantity}</td>
                <td className="py-3">
                  {order.itemPrice * order.quantity} $
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6">
        <button className="bg-amazon-orange text-white px-6 py-3 rounded-full font-medium hover:opacity-90 transition-opacity">
          تصدير جميع الطلبات
        </button>
      </div>
    </div>
  )
}

export default Orders