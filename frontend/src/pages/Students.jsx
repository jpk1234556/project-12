import React, { useEffect, useState } from 'react'
import api from '../services/api'
import Layout from '../components/Layout'

export default function Students(){
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ first_name:'', last_name:'', gender:'', guardian_status:'unknown' })
  const [editingId, setEditingId] = useState(null)

  const fetchData = () => {
    api.get('/core/students/', { params: query ? { search: query } : {} }).then(({data})=> setItems(data))
  }

  useEffect(()=>{ fetchData() },[])

  const save = async (e) => {
    e.preventDefault()
    if (editingId) {
      await api.put(`/core/students/${editingId}/`, form)
    } else {
      await api.post('/core/students/', form)
    }
    setForm({ first_name:'', last_name:'', gender:'', guardian_status:'unknown' })
    setEditingId(null)
    fetchData()
  }

  const edit = (it) => {
    setEditingId(it.id)
    setForm({
      first_name: it.first_name,
      last_name: it.last_name,
      gender: it.gender || '',
      guardian_status: it.guardian_status || 'unknown',
      guardian_id: it.guardian?.id || null,
      background: it.background || ''
    })
  }

  const del = async (id) => {
    if(!confirm('Delete student?')) return
    await api.delete(`/core/students/${id}/`)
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
          <h5 className="mb-3">{editingId ? 'Edit Student' : 'Add Student'}</h5>
          <form className="row g-2" onSubmit={save}>
            <div className="col-md-3"><input placeholder="First name" className="form-control" value={form.first_name} onChange={e=>setForm({...form, first_name:e.target.value})} required/></div>
            <div className="col-md-3"><input placeholder="Last name" className="form-control" value={form.last_name} onChange={e=>setForm({...form, last_name:e.target.value})} required/></div>
            <div className="col-md-2">
              <select className="form-select" value={form.gender} onChange={e=>setForm({...form, gender:e.target.value})}>
                <option value="">Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select" value={form.guardian_status} onChange={e=>setForm({...form, guardian_status:e.target.value})}>
                <option value="alive">Guardian Alive</option>
                <option value="deceased">Guardian Deceased</option>
                <option value="unknown">Guardian Unknown</option>
              </select>
            </div>
            <div className="col-md-12"><textarea placeholder="Background" className="form-control" value={form.background||''} onChange={e=>setForm({...form, background:e.target.value})}></textarea></div>
            <div className="col-md-3">
              <button className="btn btn-primary w-100" type="submit">{editingId ? 'Update' : 'Create'}</button>
            </div>
            {editingId && <div className="col-md-3"><button className="btn btn-secondary w-100" type="button" onClick={()=>{setEditingId(null); setForm({ first_name:'', last_name:'', gender:'', guardian_status:'unknown'})}}>Cancel</button></div>}
          </form>
        </div>

        <div className="card p-0">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Name</th>
                <th>Guardian</th>
                <th>Gender</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id}>
                  <td>{it.first_name} {it.last_name}</td>
                  <td>{it.guardian ? `${it.guardian.first_name} ${it.guardian.last_name}` : '—'}</td>
                  <td>{it.gender || '—'}</td>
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
