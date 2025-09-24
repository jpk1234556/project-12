import React, { useEffect, useState } from 'react'
import api from '../services/api'
import Layout from '../components/Layout'

export default function Sponsors(){
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ organization_name:'', contact_name:'', email:'', phone:'' })
  const [editingId, setEditingId] = useState(null)

  const fetchData = () => {
    api.get('/core/sponsors/', { params: query ? { search: query } : {} }).then(({data})=> setItems(data))
  }

  useEffect(()=>{ fetchData() },[])

  const save = async (e) => {
    e.preventDefault()
    if (editingId) {
      await api.put(`/core/sponsors/${editingId}/`, form)
    } else {
      await api.post('/core/sponsors/', form)
    }
    setForm({ organization_name:'', contact_name:'', email:'', phone:'' })
    setEditingId(null)
    fetchData()
  }

  const edit = (it) => {
    setEditingId(it.id)
    setForm({ organization_name: it.organization_name, contact_name: it.contact_name||'', email: it.email||'', phone: it.phone||'' })
  }

  const del = async (id) => {
    if(!confirm('Delete sponsor?')) return
    await api.delete(`/core/sponsors/${id}/`)
    fetchData()
  }

  const downloadReport = (id) => {
    window.location.href = `/api/reports/sponsor/${id}/presentation.pdf`
  }

  return (
    <Layout>
      <div className="container-fluid py-4">
        <div className="d-flex mb-3 gap-2">
          <input className="form-control" placeholder="Search" value={query} onChange={(e)=>setQuery(e.target.value)} />
          <button className="btn btn-outline-secondary" onClick={fetchData}>Search</button>
        </div>

        <div className="card p-3 mb-4">
          <h5 className="mb-3">{editingId ? 'Edit Sponsor' : 'Add Sponsor'}</h5>
          <form className="row g-2" onSubmit={save}>
            <div className="col-md-4"><input placeholder="Organization" className="form-control" value={form.organization_name} onChange={e=>setForm({...form, organization_name:e.target.value})} required/></div>
            <div className="col-md-3"><input placeholder="Contact name" className="form-control" value={form.contact_name} onChange={e=>setForm({...form, contact_name:e.target.value})}/></div>
            <div className="col-md-3"><input placeholder="Email" className="form-control" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/></div>
            <div className="col-md-2"><input placeholder="Phone" className="form-control" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})}/></div>
            <div className="col-md-3"><button className="btn btn-primary w-100" type="submit">{editingId ? 'Update' : 'Create'}</button></div>
            {editingId && <div className="col-md-3"><button className="btn btn-secondary w-100" type="button" onClick={()=>{setEditingId(null); setForm({ organization_name:'', contact_name:'', email:'', phone:'' })}}>Cancel</button></div>}
          </form>
        </div>

        <div className="card p-0">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Contact</th>
                <th>Email</th>
                <th>Phone</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id}>
                  <td>{it.organization_name}</td>
                  <td>{it.contact_name || '—'}</td>
                  <td>{it.email || '—'}</td>
                  <td>{it.phone || '—'}</td>
                  <td className="text-end">
                    <button className="btn btn-sm btn-outline-secondary me-2" onClick={()=>downloadReport(it.id)}>PDF</button>
                    <button className="btn btn-sm btn-outline-primary me-2" onClick={()=>edit(it)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={()=>del(it.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
