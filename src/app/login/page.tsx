'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [role, setRole] = useState<'agent' | 'client'>('client')
  const [isSignUp, setIsSignUp] = useState(false)
  
  const router = useRouter()
  const supabase = createClient()

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role,
              firstname: '',
              lastname: '',
            }
          }
        })
        if (error) throw error
        alert('Vérifiez vos emails pour confirmer votre inscription !')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        router.push('/')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md p-8 bg-slate-800 rounded-2xl shadow-xl border border-slate-700">
        <h1 className="text-3xl font-bold text-center mb-8 bg-linear-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
          {isSignUp ? 'Créer un compte' : 'Connexion'}
        </h1>
        
        <form onSubmit={handleAuth} className="space-y-6">
          {isSignUp && (
            <div className="flex gap-4 p-1 bg-slate-900 rounded-lg">
              <button
                type="button"
                onClick={() => setRole('client')}
                className={`flex-1 py-2 rounded-md transition-all ${role === 'client' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400'}`}
              >
                Client
              </button>
              <button
                type="button"
                onClick={() => setRole('agent')}
                className={`flex-1 py-2 rounded-md transition-all ${role === 'agent' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400'}`}
              >
                Agent
              </button>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
              required
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-linear-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold rounded-lg shadow-lg transform transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? 'Chargement...' : isSignUp ? "S'inscrire" : 'Se connecter'}
          </button>
        </form>

        <p className="mt-6 text-center text-slate-400">
          {isSignUp ? 'Déjà un compte ?' : 'Pas de compte ?'}{' '}
          <button
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-blue-400 hover:underline"
          >
            {isSignUp ? 'Se connecter' : "S'inscrire"}
          </button>
        </p>
      </div>
    </div>
  )
}
