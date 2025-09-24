import React from 'react'
import { NavLink } from 'react-router-dom'
import { getUser } from '../services/auth'

export default function Sidebar({ onNavigate }){
  const user = getUser()
  const role = user?.role

  const linkClass = ({ isActive }) => 'list-group-item list-group-item-action ' + (isActive ? 'active' : '')

  return (
    <div className="d-flex flex-column bg-light border-end" style={{width: 240, minHeight: '100vh', position: 'sticky', top: 0}}>
      <div className="p-3 border-bottom"><strong>Menu</strong></div>
      <div className="list-group list-group-flush">
        {role === 'admin' && (
          <>
            <NavLink to="/admin" className={linkClass} onClick={onNavigate}>Dashboard</NavLink>
            <NavLink to="/students" className={linkClass} onClick={onNavigate}>Students</NavLink>
            <NavLink to="/guardians" className={linkClass} onClick={onNavigate}>Guardians</NavLink>
            <NavLink to="/sponsors" className={linkClass} onClick={onNavigate}>Sponsors</NavLink>
            <NavLink to="/sponsorships" className={linkClass} onClick={onNavigate}>Sponsorships</NavLink>
            <NavLink to="/progress" className={linkClass} onClick={onNavigate}>Education Progress</NavLink>
          </>
        )}
        {role === 'sponsor' && (
          <>
            <NavLink to="/sponsor" className={linkClass} onClick={onNavigate}>Dashboard</NavLink>
            <NavLink to="/students" className={linkClass} onClick={onNavigate}>Students</NavLink>
            <NavLink to="/progress" className={linkClass} onClick={onNavigate}>Education Progress</NavLink>
          </>
        )}
        {role === 'guardian' && (
          <>
            <NavLink to="/students" className={linkClass} onClick={onNavigate}>My Children</NavLink>
            <NavLink to="/progress" className={linkClass} onClick={onNavigate}>Progress</NavLink>
          </>
        )}
      </div>
    </div>
  )
}
