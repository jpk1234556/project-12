import React from 'react'
import { getUser, clearAuth } from '../services/auth'
import { useNavigate } from 'react-router-dom'

export default function TopNav({ onToggleSidebar }) {
  const user = getUser()
  const navigate = useNavigate()
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container-fluid">
        <div className="d-flex align-items-center">
          <button className="btn btn-outline-light me-2 d-lg-none" type="button" onClick={()=>onToggleSidebar && onToggleSidebar()}>
            <span className="navbar-toggler-icon" />
          </button>
          <span className="navbar-brand mb-0 h1">SMS</span>
        </div>
        <div className="d-flex text-white">
          <span className="me-3">{user?.username} ({user?.role})</span>
          <button className="btn btn-outline-light btn-sm" onClick={()=>{clearAuth(); navigate('/login')}}>Logout</button>
        </div>
      </div>
    </nav>
  )
}
