import React, { useEffect, useState } from 'react'
import api from '../services/api'
import TopNav from '../components/TopNav'

export default function Sponsorships(){
  const [items, setItems] = useState([])
  const [students, setStudents] = useState([])
  const [sponsors, setSponsors] = useState([])
  const [form, setForm] = useState({ student:'', sponsor:'', start_date:'', end_date:'', status:'active', amount:'0', currency:'USD' })
  const [editingId, setEditingId] = useState(null)

  const fetchData = async () => {
    const [{data: sp}, {data: st}, {data: ss}] = await Promise.all([
      api.get('/core/sponsors/'),
      api.get('/core/students/'),
      api.get('/core/sponsorships/')
    ])
    setSponsors(sp)
    setStudents(st)
    setItems(ss)
  }

  useEffect(()=>{ fetchData() },[])

  const save = async (e) => {
    e.preventDefault()
    const payload = { ...form, student: Number(form.student), sponsor: Number(form.sponsor), amount: Number(form.amount) }
    if (editingId) {
      await api.put(`/core/sponsorships/${editingId}/`, payload)
    } else {
      await api.post('/core/sponsorships/', payload)
    }
    setForm({ student:'', sponsor:'', start_date:'', end_date:'', status:'active', amount:'0', currency:'USD' })
    setEditingId(null)
    fetchData()
  }

  const edit = (it) => {
    setEditingId(it.id)
    setForm({
      student: it.student,
      sponsor: it.sponsor,
      start_date: it.start_date || '',
      end_date: it.end_date || '',
      status: it.status,
      amount: String(it.amount || '0'),
      currency: it.currency || 'USD'
    })
  }

  const del = async (id) => {
    if(!confirm('Delete sponsorship?')) return
    await api.delete(`/core/sponsorships/${id}/`)
    fetchData()
  }

  const nameOfStudent = (id) => {
    const s = students.find(x=>x.id===id)
    return s ? `${s.first_name} ${s.last_name}` : id
  }
  const nameOfSponsor = (id) => {
    const s = sponsors.find(x=>x.id===id)
    return s ? s.organization_name : id
  }

  return (
    <>
      <TopNav />
      <div className="container py-4">
        <div className="card p-3 mb-4">
          <h5 className="mb-3">{editingId ? 'Edit Sponsorship' : 'Add Sponsorship'}</h5>
          <form className="row g-2" onSubmit={save}>
            <div className="col-md-3">
              <select className="form-select" value={form.student} onChange={e=>setForm({...form, student:e.target.value})} required>
                <option value="">Select student</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <select className="form-select" value={form.sponsor} onChange={e=>setForm({...form, sponsor:e.target.value})} required>
                <option value="">Select sponsor</option>
                {sponsors.map(s => <option key={s.id} value={s.id}>{s.organization_name}</option>)}
              </select>
            </div>
            <div className="col-md-2"><input type="date" className="form-control" placeholder="Start" value={form.start_date} onChange={e=>setForm({...form, start_date:e.target.value})} required/></div>
            <div className="col-md-2"><input type="date" className="form-control" placeholder="End" value={form.end_date} onChange={e=>setForm({...form, end_date:e.target.value})}/></div>
            <div className="col-md-2">
              <select className="form-select" value={form.status} onChange={e=>setForm({...form, status:e.target.value})}>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="ended">Ended</option>
              </select>
            </div>
            <div className="col-md-2"><input type="number" step="0.01" className="form-control" placeholder="Amount" value={form.amount} onChange={e=>setForm({...form, amount:e.target.value})}/></div>
            <div className="col-md-2"><input className="form-control" placeholder="Currency" value={form.currency} onChange={e=>setForm({...form, currency:e.target.value})}/></div>
            <div className="col-md-3"><button className="btn btn-primary w-100" type="submit">{editingId ? 'Update' : 'Create'}</button></div>
            {editingId && <div className="col-md-3"><button className="btn btn-secondary w-100" type="button" onClick={()=>{setEditingId(null); setForm({ student:'', sponsor:'', start_date:'', end_date:'', status:'active', amount:'0', currency:'USD' })}}>Cancel</button></div>}
          </form>
        </div>

        <div className="card p-0">
          <table className="table mb-0">
            <thead>
              <tr>
                <th>Student</th>
                <th>Sponsor</th>
                <th>Start</th>
                <th>End</th>
                <th>Status</th>
                <th>Amount</th>
                <th>Currency</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map(it => (
                <tr key={it.id}>
                  <td>{nameOfStudent(it.student)}</td>
                  <td>{nameOfSponsor(it.sponsor)}</td>
                  <td>{it.start_date}</td>
                  <td>{it.end_date || '—'}</td>
                  <td>{it.status}</td>
                  <td>{it.amount}</td>
                  <td>{it.currency}</td>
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
    </>
  )
}
