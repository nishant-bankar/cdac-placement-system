import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import RoundTimeline from '../../components/RoundTimeline'
import { ChevronDown, ChevronUp, Award } from 'lucide-react'

export default function Applications() {
  const [apps, setApps]       = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)
  const [companyFilter, setCompanyFilter] = useState('')
  const [statusFilter, setStatusFilter]   = useState('')
  const [companies, setCompanies] = useState([])

  const fetchApps = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit: 100 })
      if (companyFilter) params.append('companyId', companyFilter)
      if (statusFilter)  params.append('status', statusFilter)
      const { data } = await api.get(`/applications?${params}`)
      setApps(data.data)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => {
    api.get('/companies?limit=100').then(({ data }) => setCompanies(data.data))
  }, [])
  useEffect(() => { fetchApps() }, [companyFilter, statusFilter])

  const updateRound = async (appId, roundNumber, status) => {
    try {
      await api.put(`/applications/${appId}/round`, { roundNumber, status })
      toast.success('Round updated'); fetchApps()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const selectStudent = async (appId) => {
    if (!confirm('Mark this student as PLACED? This will cancel all other applications.')) return
    try {
      await api.put(`/applications/${appId}/select`)
      toast.success('Student marked as placed!'); fetchApps()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const statusBadge = {
    Shortlisted: 'bg-blue-100 text-blue-700',
    Selected:    'bg-green-100 text-green-700',
    Rejected:    'bg-red-100 text-red-700',
    Cancelled:   'bg-gray-100 text-gray-500',
  }
  const confirmBadge = {
    Pending:   'bg-yellow-100 text-yellow-700',
    Confirmed: 'bg-green-100 text-green-700',
    OptOut:    'bg-red-100 text-red-700',
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Applications</h2>
        <p className="text-gray-500 text-sm">{apps.length} applications</p>
      </div>

      <div className="flex gap-3">
        <select value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Companies</option>
          {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
          <option value="">All Status</option>
          {['Shortlisted','Selected','Rejected','Cancelled'].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {loading ? <p className="text-gray-400">Loading...</p> :
        apps.map(app => (
          <div key={app._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50"
              onClick={() => setExpanded(expanded === app._id ? null : app._id)}>
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-xs font-bold text-blue-600">{app.studentId?.prn}</span>
                  <span className="font-medium text-gray-800">{app.studentId?.name}</span>
                  <span className="text-gray-400">→</span>
                  <span className="font-medium text-gray-700">{app.companyId?.name}</span>
                </div>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusBadge[app.status]}`}>{app.status}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${confirmBadge[app.confirmationStatus]}`}>{app.confirmationStatus}</span>
                  <span className="text-xs text-gray-400">Deadline: {new Date(app.optOutDeadline).toLocaleDateString()}</span>
                </div>
              </div>
              {expanded === app._id ? <ChevronUp size={18} className="text-gray-400"/> : <ChevronDown size={18} className="text-gray-400"/>}
            </div>

            {expanded === app._id && (
              <div className="border-t border-gray-100 p-4 bg-gray-50 space-y-4">
                <div>
                  <p className="text-xs font-medium text-gray-500 mb-3">Round Progress</p>
                  {app.roundStatuses?.length > 0 ? (
                    <RoundTimeline roundStatuses={app.roundStatuses} currentRound={app.currentRound} />
                  ) : <p className="text-xs text-gray-400">No rounds configured</p>}
                </div>

                {app.confirmationStatus === 'Confirmed' && app.status !== 'Selected' && app.status !== 'Cancelled' && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-gray-500">Update Rounds</p>
                    <div className="flex flex-wrap gap-2">
                      {app.roundStatuses?.filter(r => r.status === 'Pending').slice(0,1).map(r => (
                        <div key={r.roundNumber} className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">Round {r.roundNumber}: {r.roundName}</span>
                          <button onClick={() => updateRound(app._id, r.roundNumber, 'Cleared')}
                            className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full hover:bg-green-200">Cleared</button>
                          <button onClick={() => updateRound(app._id, r.roundNumber, 'Rejected')}
                            className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full hover:bg-red-200">Rejected</button>
                        </div>
                      ))}
                    </div>
                    {app.roundStatuses?.every(r => r.status === 'Cleared') && (
                      <button onClick={() => selectStudent(app._id)}
                        className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 font-medium">
                        <Award size={15}/> Mark as Selected (Place Student)
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}