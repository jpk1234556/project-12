import React, { useState } from 'react'
import api from '../services/api'
import { saveAuth } from '../services/auth'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data: auth } = await api.post('/auth/token/', { username, password })
      // fetch self user
      const { data: user } = await api.get('/users/')
      const me = Array.isArray(user) ? user[0] : user
      saveAuth(auth, me)
      if (me.role === 'admin') navigate('/admin')
      else if (me.role === 'sponsor') navigate('/sponsor')
      else navigate('/students')
    } catch (err) {
      setError('Invalid credentials')
    }
  }

  return (
    <div className="container py-5" style={{ maxWidth: 420 }}>
      <h3 className="mb-3">Login</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Username</label>
          <input className="form-control" value={username} onChange={(e)=>setUsername(e.target.value)} />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input type="password" className="form-control" value={password} onChange={(e)=>setPassword(e.target.value)} />
        </div>
        <button className="btn btn-primary w-100" type="submit">Sign in</button>
      </form>
    </div>
  )
}
