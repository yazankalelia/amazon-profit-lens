import { useEffect } from 'react'
import { Routes, Route } from 'react-router-dom'
import useStore from './store'
import Dashboard from './components/Dashboard/Dashboard'
import Products from './components/Products/Products'
import Orders from './components/Orders/Orders'
import Returns from './components/Returns/Returns'
import Ads from './components/Ads/Ads'
import Inventory from './components/Inventory/Inventory'
import Calculator from './components/Calculator/Calculator'
import Import from './components/Import/Import'
import Analyzer from './components/Analyzer/Analyzer'
import ProductDetail from './components/Analyzer/ProductDetail'
import ProductComparison from './components/Analyzer/ProductComparison'
import Navigation from './components/Navigation/Navigation'

const App: React.FC = () => {
  const store = useStore()

  useEffect(() => {
    store.initialize()
  }, [store])

  return (
    <div className="min-h-screen bg-amazon-dark">
      <Navigation />
      <main className="lg:ml-64">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/ads" element={<Ads />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/calculator" element={<Calculator />} />
          <Route path="/import" element={<Import />} />
          <Route path="/analyzer" element={<Analyzer />} />
          <Route path="/analyzer/detail/:asin/:marketplace" element={<ProductDetail />} />
          <Route path="/analyzer/comparison" element={<ProductComparison />} />
        </Routes>
      </main>
    </div>
  )
}

export default App