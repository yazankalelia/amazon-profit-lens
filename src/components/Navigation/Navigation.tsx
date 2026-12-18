import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const navItems = [
  { path: '/', label: 'لوحة التحكم', icon: '📊' },
  { path: '/products', label: 'المنتجات', icon: '📦' },
  { path: '/analyzer', label: 'محلل الروابط', icon: '🔗' },
  { path: '/orders', label: 'الطلبات', icon: '📋' },
  { path: '/returns', label: 'المرتجعات', icon: '↩️' },
  { path: '/ads', label: 'الإعلانات', icon: '📈' },
  { path: '/inventory', label: 'المخزون', icon: '📦' },
  { path: '/calculator', label: 'حاسبة الربحية', icon: '🧮' },
  { path: '/import', label: 'استيراد البيانات', icon: '📁' },
] as const

const Navigation: React.FC = () => {
  const location = useLocation()

  return (
    <nav className="fixed top-0 right-0 h-full w-64 bg-white/5 backdrop-blur-xl border-l border-amazon-orange/20 z-50 hidden lg:block">
      <div className="flex flex-col h-full p-4">
        {/* Logo */}
        <div className="mb-8 pb-6 border-b border-amazon-orange/20">
          <Link to="/" className="flex items-center gap-3">
            <span className="text-2xl">🔍</span>
            <span className="font-bold text-xl text-amazon-orange">Amazon Profit Lens</span>
          </Link>
          <p className="text-amazon-orange/60 text-sm mt-2">مرصد أمازون</p>
        </div>

        {/* Navigation Links */}
        <ul className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-amazon-orange/20 text-amazon-orange font-medium'
                      : 'text-amazon-orange/60 hover:bg-amazon-orange/5 hover:text-amazon-orange'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>

        {/* Footer */}
        <div className="pt-6 border-t border-amazon-orange/20">
          <div className="text-xs text-amazon-orange/40 text-center">
            Amazon Profit Lens v1.0.0
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navigation