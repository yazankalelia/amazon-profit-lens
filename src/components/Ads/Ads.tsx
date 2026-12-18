import React from 'react'
import useStore from '../../store'
import { AdCampaign } from '../../utils/types'

const Ads: React.FC = () => {
  const ads = useStore(state => state.ads) as AdCampaign[]

  return (
    <div className="min-h-screen bg-amazon-dark text-amazon-orange p-6">
      <header className="mb-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-2">الإعلانات</h1>
        <p className="text-amazon-orange/60 text-lg">متابعة أداء حملات الإعلانات</p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {ads.map((ad: AdCampaign) => (
          <div
            key={ad.id}
            className="bg-white/5 backdrop-blur-xl rounded-xl p-6 border border-amazon-orange/20 hover:transition-all duration-300"
          >
            <h3 className="text-lg font-bold mb-3">{ad.campaignName}</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-amazon-orange">أنفاق:</span>
                <span>{ad.spend.toLocaleString()} $</span>
              </div>
              <div>
                <span className="text-amazon-orange">مبيعات:</span>
                <span>{ad.sales.toLocaleString()} $</span>
              </div>
              <div>
                <span className="text-amazon-orange">ROAS:</span>
                <span>{ad.roas.toFixed(2)}x</span>
              </div>
              <div>
                <span className="text-amazon-orange">ACOS:</span>
                <span>{ad.acos.toFixed(2)}%</span>
              </div>
            </div>

            <div className="mt-4">
              <h4 className="font-medium mb-2">المetrics</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <span>انpressions:</span> {ad.impressions}
                <span>انقرات:</span> {ad.clicks}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Ads