import React, { useEffect, useState } from 'react'
import api from '../services/api'
import Layout from '../components/Layout'

export default function Progress(){
  const [items, setItems] = useState([])
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ student:null, level:'primary', year:new Date().getFullYear(), term:'T1', score:'', remarks:'' })
  const [students, setStudents] = useState([])
  const [editingId, setEditingId] = useState(null)

  const fetchData = () => {
    api.get('/core/progress/', { params: query ? { search: query } : {} }).then(({data})=> setItems(data))
  }

  useEffect(()=>{ 
    fetchData()
    api.get('/core/students/').then(({data})=> setStudents(data))
  },[])

  const save = async (e) => {
    e.preventDefault()
    const payload = { ...form, student: form.student ? Number(form.student) : null, year: Number(form.year) }
    if (editingId) {
      await api.put(`/core/progress/${editingId}/`, payload)
    } else {
      await api.post('/core/progress/', payload)
    }
    setForm({ student:null, level:'primary', year:new Date().getFullYear(), term:'T1', score:'', remarks:'' })
    setEditingId(null)
    fetchData()
  }

  const edit = (it) => {
    setEditingId(it.id)
    setForm({ student: it.student, level: it.level, year: it.year, term: it.term, score: it.score||'', remarks: it.remarks||'' })
  }

  const del = async (id) => {
    if(!confirm('Delete progress entry?')) return
    await api.delete(`/core/progress/${id}/`)
    fetchData()
  }

  return (
    <Layout>
      <div className="container-fluid py-4">
        <div className="d-flex mb-3 gap-2">
          <input className="form-control" placeholder="Search by student, level, year" value={query} onChange={(e)=>setQuery(e.target.value)} />
          <button className="btn btn-outline-secondary" onClick={fetchData}>Search</button>
        </div>

        <div className="card p-3 mb-4">
          <h5 className="mb-3">{editingId ? 'Edit Progress' : 'Add Progress'}</h5>
          <form className="row g-2" onSubmit={save}>
            <div className="col-md-3">
              <select className="form-select" value={form.student||''} onChange={e=>setForm({...form, student:e.target.value})} required>
                <option value="">Select student</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select" value={form.level} onChange={e=>setForm({...form, level:e.target.value})}>
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
                <option value="university">University</option>
              </select>
            </div>
            <div className="col-md-2"><input type="number" className="form-control" placeholder="Year" value={form.year} onChange={e=>setForm({...form, year:e.target.value})}/></div>
            <div className="col-md-2">
              <select className="form-select" value={form.term} onChange={e=>setForm({...form, term:e.target.value})}>
                <option value="T1">Term 1</option>
                <option value="T2">Term 2</option>
                <option value="T3">Term 3</option>
                <option value="SEM1">Semester 1</option>
                <option value="SEM2">Semester 2</option>
              </select>
            </div>
            <div className="col-md-2"><input type="number" step="0.01" className="form-control" placeholder="Score" value={form.score} onChange={e=>setForm({...form, score:e.target.value})}/></div>
            <div className="col-md-12"><input className="form-control" placeholder="Remarks" value={form.remarks} onChange={e=>setForm({...form, remarks:e.target.value})}/></div>
            <div className="col-md-3"><button className="btn btn-primary w-100" type="submit">{editingId ? 'Update' : 'Create'}</button></div>
            {editingId && <div className="col-md-3"><button className="btn btn-secondary w-100" type="button" onClick={()=>{setEditingId(null); setForm({ student:null, level:'primary', year:new Date().getFullYear(), term:'T1', score:'', remarks:'' })}}>Cancel</button></div>}
          </form>
        </div>

        <div className="card p-0">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Student</th>
                <th>Level</th>
                <th>Year</th>
                <th>Term</th>
                <th>Score</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id}>
                  <td>{students.find(s=>s.id===it.student)?.first_name} {students.find(s=>s.id===it.student)?.last_name}</td>
                  <td>{it.level}</td>
                  <td>{it.year}</td>
                  <td>{it.term}</td>
                  <td>{it.score ?? '—'}</td>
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
