'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { Property, Profile } from '@/types/database'
import Navbar from '@/components/Navbar'
import { useRouter } from 'next/navigation'

export default function MyProperties() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [newProperty, setNewProperty] = useState({
    title: '',
    description: '',
    price: '',
    city: ''
  })
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    price: '',
    city: ''
  })
  
  const router = useRouter()
  const supabase = createClient()

  const refreshProperties = async (userId: string) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/properties/my?user_id=${userId}`, {
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setProperties(data)
      }
    } catch (error) {
      console.error('Error fetching properties from API:', error)
    }
    setLoading(false)
  }

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

      if (!profile || profile.role !== 'agent') {
        router.push('/')
        return
      }

      setProfile(profile)
      refreshProperties(user.id)
    }

    checkUser()
  }, [])

  const togglePublish = async (id: string, currentStatus: boolean) => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/properties/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ is_published: !currentStatus })
      })
      
      if (response.ok) {
        setProperties(properties.map(p => p.id === id ? { ...p, is_published: !currentStatus } : p))
      }
    } catch (error) {
      console.error('Error updating property:', error)
    }
  }

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    const { data: { session } } = await supabase.auth.getSession()
    if (!user) return

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/properties/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({
          title: newProperty.title,
          description: newProperty.description,
          price: parseFloat(newProperty.price),
          city: newProperty.city,
          agent_id: user.id,
          is_published: false
        })
      })

      if (response.ok) {
        setIsModalOpen(false)
        setNewProperty({ title: '', description: '', price: '', city: '' })
        refreshProperties(user.id)
      } else {
        const err = await response.json()
        alert(err.detail || 'Erreur lors de la création')
      }
    } catch (error) {
      console.error('Error creating property:', error)
    }
  }

  const handleEditClick = (property: Property) => {
    setEditingProperty(property)
    setEditForm({
      title: property.title,
      description: property.description || '',
      price: property.price.toString(),
      city: property.city
    })
    setIsEditModalOpen(true)
  }

  const handleUpdateProperty = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingProperty) return

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/properties/${editingProperty.id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({
          title: editForm.title,
          description: editForm.description,
          price: parseFloat(editForm.price),
          city: editForm.city,
        })
      })

      if (response.ok) {
        setIsEditModalOpen(false)
        setEditingProperty(null)
        const { data: { user } } = await supabase.auth.getUser()
        if (user) refreshProperties(user.id)
      } else {
        const err = await response.json()
        alert(err.detail || 'Erreur lors de la modification')
      }
    } catch (error) {
      console.error('Error updating property:', error)
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-extrabold text-white mb-2">Gestion Immobilière</h1>
            <p className="text-slate-400">Gérez vos annonces et leur visibilité.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 transition-all active:scale-95"
          >
            + Ajouter un bien
          </button>
        </header>

        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-700 w-full max-w-lg rounded-3xl p-8 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-6">Ajouter une nouvelle annonce</h2>
              <form onSubmit={handleCreateProperty} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Titre</label>
                  <input
                    required
                    type="text"
                    value={newProperty.title}
                    onChange={(e) => setNewProperty({ ...newProperty, title: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Ville</label>
                  <input
                    required
                    type="text"
                    value={newProperty.city}
                    onChange={(e) => setNewProperty({ ...newProperty, city: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Prix (€)</label>
                  <input
                    required
                    type="number"
                    value={newProperty.price}
                    onChange={(e) => setNewProperty({ ...newProperty, price: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                  <textarea
                    rows={4}
                    value={newProperty.description}
                    onChange={(e) => setNewProperty({ ...newProperty, description: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="flex gap-4 mt-8">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 text-slate-400 font-bold hover:text-white transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-all"
                  >
                    Créer l'annonce
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {isEditModalOpen && (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-700 w-full max-w-lg rounded-3xl p-8 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-6">Modifier l'annonce</h2>
              <form onSubmit={handleUpdateProperty} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Titre</label>
                  <input
                    required
                    type="text"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Ville</label>
                  <input
                    required
                    type="text"
                    value={editForm.city}
                    onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Prix (€)</label>
                  <input
                    required
                    type="number"
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Description</label>
                  <textarea
                    rows={4}
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div className="flex gap-4 mt-8">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditModalOpen(false)
                      setEditingProperty(null)
                    }}
                    className="flex-1 py-3 text-slate-400 font-bold hover:text-white transition-colors"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-all"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-slate-800 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : properties.length > 0 ? (
          <div className="bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-700 bg-slate-900/50">
                  <th className="px-6 py-4 text-slate-400 font-semibold uppercase text-xs tracking-wider">Bien</th>
                  <th className="px-6 py-4 text-slate-400 font-semibold uppercase text-xs tracking-wider">Ville</th>
                  <th className="px-6 py-4 text-slate-400 font-semibold uppercase text-xs tracking-wider">Prix</th>
                  <th className="px-6 py-4 text-slate-400 font-semibold uppercase text-xs tracking-wider">Status</th>
                  <th className="px-6 py-4 text-slate-400 font-semibold uppercase text-xs tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {properties.map((property) => (
                  <tr key={property.id} className="hover:bg-slate-700/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-white">{property.title}</td>
                    <td className="px-6 py-4 text-slate-400">{property.city}</td>
                    <td className="px-6 py-4 text-white font-mono">
                      {new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(property.price)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        property.is_published 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                      }`}>
                        {property.is_published ? 'Publié' : 'Brouillon'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-3">
                      <button 
                        onClick={() => togglePublish(property.id, property.is_published)}
                        className={`text-xs font-bold uppercase tracking-tight hover:underline ${
                          property.is_published ? 'text-slate-400' : 'text-emerald-400'
                        }`}
                      >
                        {property.is_published ? 'Dépublier' : 'Publier'}
                      </button>
                      <button 
                        onClick={() => handleEditClick(property)}
                        className="text-blue-400 text-xs font-bold uppercase tracking-tight hover:underline"
                      >
                        Modifier
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-24 bg-slate-800/50 rounded-3xl border border-dashed border-slate-700">
            <p className="text-slate-400 text-lg">Vous n'avez pas encore ajouté de biens.</p>
          </div>
        )}
      </main>
    </div>
  )
}
