import React, { useEffect, useState } from 'react'
import api from '../services/api'
import Layout from '../components/Layout'

export default function SponsorDashboard(){
  const [summary, setSummary] = useState(null)

  useEffect(()=>{
    api.get('/dashboard/sponsor-summary/').then(({data})=> setSummary(data))
  },[])

  if(!summary) return <div className="p-4">Loading...</div>

  return (
    <Layout>
      <div className="container-fluid py-4">
        <div className="card p-3 mb-3">
          <h5>Sponsored Students</h5>
          <div className="display-6">{summary.totals.students}</div>
        </div>
        <div className="card p-3">
          <h5>Recent Progress</h5>
          <ul className="list-group list-group-flush">
            {summary.recent_progress.map((r, idx)=> (
              <li key={idx} className="list-group-item">
                {r.student} - {r.level} {r.year} {r.term} - Score: {r.score}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Layout>
  )
}
