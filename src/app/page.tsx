'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Property } from '@/types/database'
import Navbar from '@/components/Navbar'

export default function Home() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/properties`)
        if (response.ok) {
          const data = await response.json()
          setProperties(data)
        }
      } catch (error) {
        console.error('Error fetching properties from API:', error)
      }
      setLoading(false)
    }

    fetchProperties()
  }, [])

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="mb-12">
          <h1 className="text-4xl font-extrabold text-white mb-4">
            Découvrez nos exclusivités
          </h1>
          <p className="text-slate-400 text-lg">
            Les meilleurs biens immobiliers sélectionnés pour vous.
          </p>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 bg-slate-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property) => (
              <div key={property.id} className="group bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 hover:border-blue-500/50 transition-all hover:shadow-2xl hover:shadow-blue-500/10">
                <div className="h-48 bg-slate-700 relative">
                  <div className="absolute top-4 right-4 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-blue-400 font-bold text-sm">
                    {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(property.price)}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                    {property.title}
                  </h3>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                    {property.description}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">{property.city}</span>
                    <button className="text-blue-400 font-semibold hover:text-blue-300 transition-colors">
                      Voir détails →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-slate-800/50 rounded-3xl border border-dashed border-slate-700">
            <p className="text-slate-400 text-lg">Aucun bien publié pour le moment.</p>
          </div>
        )}
      </main>
    </div>
  )
}
