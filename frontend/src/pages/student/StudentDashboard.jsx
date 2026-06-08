import { useState, useEffect } from 'react'
import api from '../../api/axios'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import RoundTimeline from '../../components/RoundTimeline'
import { Clock, CheckCircle, XCircle, Award, Phone } from 'lucide-react'

export default function StudentDashboard() {
  const { user, refreshUser } = useAuth()
  const [apps, setApps]       = useState([])
  const [loading, setLoading] = useState(true)

  const fetchApps = async () => {
    try {
      const { data } = await api.get('/applications?limit=50')
      setApps(data.data); setLoading(false)
    } catch { setLoading(false) }
  }

  useEffect(() => { fetchApps(); refreshUser() }, [])

  const confirm = async (id) => {
    try {
      await api.post(`/applications/${id}/confirm`)
      toast.success('Confirmed! Good luck!'); fetchApps()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const optOut = async (id) => {
    if (!confirm('Are you sure you want to opt out?')) return
    try {
      await api.post(`/applications/${id}/optout`)
      toast.success('Opted out'); fetchApps()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const getTimeLeft = (deadline) => {
    const diff = new Date(deadline) - new Date()
    if (diff <= 0) return { text: 'Deadline passed', urgent: true }
    const days  = Math.floor(diff / 86400000)
    const hours = Math.floor((diff % 86400000) / 3600000)
    return { text: days > 0 ? `${days}d ${hours}h left` : `${hours}h left`, urgent: days < 1 }
  }

  const activeApps    = apps.filter(a => a.status === 'Shortlisted' && a.confirmationStatus !== 'OptOut')
  const confirmedApps = apps.filter(a => a.confirmationStatus === 'Confirmed')
  const pendingApps   = apps.filter(a => a.confirmationStatus === 'Pending' && a.status === 'Shortlisted')

  return (
    <div className="space-y-6">
      {/* Placed banner */}
      {user?.placementStatus === 'Placed' && (
        <div className="bg-green-500 text-white rounded-xl p-5 flex items-center gap-4">
          <Award size={36} className="flex-shrink-0" />
          <div>
            <h3 className="font-bold text-lg">Congratulations! You are Placed 🎉</h3>
            <p className="text-green-100 text-sm mt-0.5">All other processes have been closed for you.</p>
          </div>
        </div>
      )}

      {/* Blocked banner */}
      {user?.accountStatus === 'Blocked' && (
        <div className="bg-red-500 text-white rounded-xl p-5">
          <h3 className="font-bold">Account Blocked</h3>
          <p className="text-red-100 text-sm mt-1">Reason: {user.blockReason}</p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-3xl font-bold text-blue-600">{user?.totalCalls || 0}</p>
          <p className="text-xs text-gray-500 mt-1">Calls Used</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-3xl font-bold text-gray-800">{20 - (user?.totalCalls || 0)}</p>
          <p className="text-xs text-gray-500 mt-1">Calls Remaining</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-3xl font-bold text-yellow-600">{pendingApps.length}</p>
          <p className="text-xs text-gray-500 mt-1">Action Needed</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-3xl font-bold text-green-600">{confirmedApps.length}</p>
          <p className="text-xs text-gray-500 mt-1">Confirmed</p>
        </div>
      </div>

      {/* Pending action first */}
      {pendingApps.length > 0 && (
        <div>
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <Clock size={18} className="text-yellow-500" /> Action Required ({pendingApps.length})
          </h3>
          <div className="space-y-3">
            {pendingApps.map(app => {
              const time = getTimeLeft(app.optOutDeadline)
              const isPast = new Date() > new Date(app.optOutDeadline)
              return (
                <div key={app._id} className="bg-white rounded-xl shadow-sm border border-yellow-200 p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h4 className="font-bold text-gray-800 text-lg">{app.companyId?.name}</h4>
                      <p className="text-blue-600 text-sm">{app.companyId?.jobRole}</p>
                      <p className="text-green-600 text-sm font-medium">{app.companyId?.ctc}</p>
                      <p className="text-gray-500 text-sm">{app.companyId?.location}</p>
                    </div>
                    <div className="text-right">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${time.urgent ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                        {time.text}
                      </span>
                      <p className="text-xs text-gray-400 mt-1">Deadline: {new Date(app.optOutDeadline).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mt-3">
                    {app.companyId?.technologies?.map(t => (
                      <span key={t} className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>

                  {!isPast && (
                    <div className="flex gap-3 mt-4">
                      <button onClick={() => confirm(app._id)}
                        className="flex-1 bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 transition flex items-center justify-center gap-2">
                        <CheckCircle size={16}/> Confirm Participation
                      </button>
                      <button onClick={() => optOut(app._id)}
                        className="flex-1 border border-red-300 text-red-600 py-2.5 rounded-lg text-sm font-medium hover:bg-red-50 transition flex items-center justify-center gap-2">
                        <XCircle size={16}/> Opt Out
                      </button>
                    </div>
                  )}
                  {isPast && <p className="text-xs text-red-500 mt-3 text-center">Deadline passed — auto opted out</p>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Confirmed apps with round progress */}
      {confirmedApps.length > 0 && (
        <div>
          <h3 className="font-bold text-gray-800 mb-3">Active Processes</h3>
          <div className="space-y-3">
            {confirmedApps.map(app => (
              <div key={app._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-gray-800">{app.companyId?.name}</h4>
                    <p className="text-sm text-gray-500">{app.companyId?.jobRole} — {app.companyId?.ctc}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    app.status === 'Selected' ? 'bg-green-100 text-green-700' :
                    app.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'}`}>{app.status}</span>
                </div>
                {app.roundStatuses?.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-400 mb-2">Round Progress</p>
                    <RoundTimeline roundStatuses={app.roundStatuses} currentRound={app.currentRound} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {apps.length === 0 && !loading && (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg">No shortlists yet</p>
          <p className="text-sm mt-1">You'll be notified when shortlisted for a company</p>
        </div>
      )}
    </div>
  )
}