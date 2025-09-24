import React, { useEffect, useState } from 'react'
import api from '../services/api'
import Layout from '../components/Layout'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'

export default function AdminDashboard(){
  const [summary, setSummary] = useState(null)

  useEffect(()=>{
    api.get('/dashboard/admin-summary/').then(({data})=> setSummary(data))
  },[])

  if(!summary) return <div className="p-4">Loading...</div>

  const chartData = Object.entries(summary.avg_scores_by_level).map(([level, avg])=>({level, avg}))

  return (
    <Layout>
      <div className="container-fluid py-4">
        <div className="row g-3">
          <div className="col-md-4"><div className="card p-3"><h5>Students</h5><div className="display-6">{summary.totals.students}</div></div></div>
          <div className="col-md-4"><div className="card p-3"><h5>Sponsors</h5><div className="display-6">{summary.totals.sponsors}</div></div></div>
          <div className="col-md-4"><div className="card p-3"><h5>Active Sponsorships</h5><div className="display-6">{summary.totals.active_sponsorships}</div></div></div>
        </div>
        <div className="card mt-4 p-3">
          <h5>Average Scores by Level</h5>
          <div style={{width:'100%', height:300}}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="level" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avg" fill="#0d6efd" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </Layout>
  )
}
