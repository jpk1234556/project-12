import React, { useEffect, useState } from 'react'
import api from '../services/api'
import Layout from '../components/Layout'

export default function Guardians(){
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ first_name:'', last_name:'', status:'unknown', phone:'', email:'' })
  const [editingId, setEditingId] = useState(null)

  const fetchData = () => {
    api.get('/core/guardians/', { params: query ? { search: query } : {} }).then(({data})=> setItems(data))
  }

  useEffect(()=>{ fetchData() },[])

  const save = async (e) => {
    e.preventDefault()
    if (editingId) {
      await api.put(`/core/guardians/${editingId}/`, form)
    } else {
      await api.post('/core/guardians/', form)
    }
    setForm({ first_name:'', last_name:'', status:'unknown', phone:'', email:'' })
    setEditingId(null)
    fetchData()
  }

  const edit = (it) => {
    setEditingId(it.id)
    setForm({ first_name: it.first_name, last_name: it.last_name, status: it.status||'unknown', phone: it.phone||'', email: it.email||'' })
  }

  const del = async (id) => {
    if(!confirm('Delete guardian?')) return
    await api.delete(`/core/guardians/${id}/`)
    fetchData()
  }

  return (
    <Layout>
      <div className="container-fluid py-4">
        <div className="d-flex mb-3 gap-2">
          <input className="form-control" placeholder="Search" value={query} onChange={(e)=>setQuery(e.target.value)} />
          <button className="btn btn-outline-secondary" onClick={fetchData}>Search</button>
        </div>

        <div className="card p-3 mb-4">
          <h5 className="mb-3">{editingId ? 'Edit Guardian' : 'Add Guardian'}</h5>
          <form className="row g-2" onSubmit={save}>
            <div className="col-md-3"><input placeholder="First name" className="form-control" value={form.first_name} onChange={e=>setForm({...form, first_name:e.target.value})} required/></div>
            <div className="col-md-3"><input placeholder="Last name" className="form-control" value={form.last_name} onChange={e=>setForm({...form, last_name:e.target.value})} required/></div>
            <div className="col-md-2">
              <select className="form-select" value={form.status} onChange={e=>setForm({...form, status:e.target.value})}>
                <option value="alive">Alive</option>
                <option value="deceased">Deceased</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
            <div className="col-md-2"><input placeholder="Phone" className="form-control" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})}/></div>
            <div className="col-md-2"><input placeholder="Email" className="form-control" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/></div>
            <div className="col-md-3"><button className="btn btn-primary w-100" type="submit">{editingId ? 'Update' : 'Create'}</button></div>
            {editingId && <div className="col-md-3"><button className="btn btn-secondary w-100" type="button" onClick={()=>{setEditingId(null); setForm({ first_name:'', last_name:'', status:'unknown', phone:'', email:'' })}}>Cancel</button></div>}
          </form>
        </div>

        <div className="card p-0">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Phone</th>
                <th>Email</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id}>
                  <td>{it.first_name} {it.last_name}</td>
                  <td>{it.status}</td>
                  <td>{it.phone || '—'}</td>
                  <td>{it.email || '—'}</td>
                  <td className="text-end">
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
