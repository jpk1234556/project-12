import React from 'react'
import TopNav from './TopNav'
import Sidebar from './Sidebar'

export default function Layout({ children }){
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <TopNav onToggleSidebar={() => setOpen(o => !o)} />

      {/* Mobile overlay */}
      {open && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100"
          style={{ background: 'rgba(0,0,0,0.35)', zIndex: 1039 }}
          onClick={() => setOpen(false)}
        />
      )}

      <div className="d-flex" style={{minHeight: 'calc(100vh - 56px)'}}>
        {/* Sidebar: fixed drawer on small screens, static on lg+ */}
        <div
          className={
            'd-none d-lg-block' +
            ''
          }
        >
          <Sidebar />
        </div>

        {/* Offcanvas-like sidebar for small devices */}
        <div
          className={"d-lg-none position-fixed top-0 start-0 h-100 bg-light border-end " + (open ? 'translate-none' : 'translate-100')}
          style={{ width: 260, zIndex: 1040, transform: open ? 'translateX(0)' : 'translateX(-100%)', transition: 'transform .2s ease-in-out' }}
        >
          <Sidebar onNavigate={() => setOpen(false)} />
        </div>

        {/* Content */}
        <div className="flex-grow-1" style={{maxWidth: '100%'}}>
          <div className="container-fluid py-4">
            {children}
          </div>
        </div>
      </div>
    </>
  )
}
