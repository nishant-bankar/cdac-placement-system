import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import RoundTimeline from '../../components/RoundTimeline'
import { Building2, CheckCircle, XCircle, Clock, Award } from 'lucide-react'

export default function MyApplications() {
  const [apps, setApps]       = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState('all')

  const fetchApps = async () => {
    try {
      const { data } = await api.get('/applications?limit=50')
      setApps(data.data)
    } catch { toast.error('Failed to load applications') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchApps() }, [])

  const confirm = async (id) => {
    try {
      await api.post(`/applications/${id}/confirm`)
      toast.success('Confirmed! Good luck!'); fetchApps()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const optOut = async (id) => {
    if (!window.confirm('Are you sure you want to opt out?')) return
    try {
      await api.post(`/applications/${id}/optout`)
      toast.success('Opted out successfully'); fetchApps()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const getTimeLeft = (deadline) => {
    const diff = new Date(deadline) - new Date()
    if (diff <= 0) return { text: 'Deadline passed', urgent: true }
    const days  = Math.floor(diff / 86400000)
    const hours = Math.floor((diff % 86400000) / 3600000)
    return { text: days > 0 ? `${days}d ${hours}h left` : `${hours}h left`, urgent: days < 1 }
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

  const filtered = filter === 'all' ? apps : apps.filter(a =>
    filter === 'pending'   ? a.confirmationStatus === 'Pending' :
    filter === 'confirmed' ? a.confirmationStatus === 'Confirmed' :
    filter === 'optout'    ? a.confirmationStatus === 'OptOut' :
    filter === 'selected'  ? a.status === 'Selected' : true
  )

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">My Applications</h2>
        <p className="text-gray-500 text-sm mt-1">{apps.length} total shortlists received</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { key:'all',       label:`All (${apps.length})` },
          { key:'pending',   label:`Pending (${apps.filter(a=>a.confirmationStatus==='Pending').length})` },
          { key:'confirmed', label:`Confirmed (${apps.filter(a=>a.confirmationStatus==='Confirmed').length})` },
          { key:'optout',    label:`Opted Out (${apps.filter(a=>a.confirmationStatus==='OptOut').length})` },
          { key:'selected',  label:`Selected (${apps.filter(a=>a.status==='Selected').length})` },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              filter === f.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Building2 size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-lg">No applications found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(app => {
            const time   = getTimeLeft(app.optOutDeadline)
            const isPast = new Date() > new Date(app.optOutDeadline)

            return (
              <div key={app._id} className={`bg-white rounded-xl shadow-sm border p-5 transition ${
                app.status === 'Selected' ? 'border-green-300' :
                app.confirmationStatus === 'Pending' && !isPast ? 'border-yellow-300' : 'border-gray-100'}`}>

                {/* Header */}
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-gray-800 text-lg">{app.companyId?.name}</h4>
                      {app.status === 'Selected' && (
                        <span className="flex items-center gap-1 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium">
                          <Award size={11}/> PLACED
                        </span>
                      )}
                    </div>
                    <p className="text-blue-600 text-sm font-medium">{app.companyId?.jobRole}</p>
                    <p className="text-green-600 text-sm font-semibold">{app.companyId?.ctc}</p>
                    <p className="text-gray-400 text-sm">{app.companyId?.location}</p>
                  </div>
                  <div className="text-right space-y-1">
                    <div><span className={`text-xs px-2 py-1 rounded-full font-medium ${statusBadge[app.status]}`}>{app.status}</span></div>
                    <div><span className={`text-xs px-2 py-1 rounded-full font-medium ${confirmBadge[app.confirmationStatus]}`}>{app.confirmationStatus}</span></div>
                    {app.confirmationStatus === 'Pending' && (
                      <div><span className={`text-xs px-2 py-1 rounded-full font-medium ${time.urgent ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}`}>
                        <Clock size={10} className="inline mr-1"/>{time.text}
                      </span></div>
                    )}
                  </div>
                </div>

                {/* Technologies */}
                {app.companyId?.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {app.companyId.technologies.map(t => (
                      <span key={t} className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                  </div>
                )}

                {/* Deadline info */}
                <p className="text-xs text-gray-400 mt-2">
                  Shortlisted: {new Date(app.shortlistedAt).toLocaleDateString()} &nbsp;|&nbsp;
                  Deadline: {new Date(app.optOutDeadline).toLocaleDateString()}
                </p>

                {/* Round timeline */}
                {app.roundStatuses?.length > 0 && app.confirmationStatus === 'Confirmed' && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-xs text-gray-400 mb-3">Round Progress</p>
                    <RoundTimeline roundStatuses={app.roundStatuses} currentRound={app.currentRound} />
                  </div>
                )}

                {/* Action buttons */}
                {app.confirmationStatus === 'Pending' && !isPast && app.status === 'Shortlisted' && (
                  <div className="flex gap-3 mt-4">
                    <button onClick={() => confirm(app._id)}
                      className="flex-1 bg-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-green-700 transition flex items-center justify-center gap-2">
                      <CheckCircle size={15}/> Confirm Participation
                    </button>
                    <button onClick={() => optOut(app._id)}
                      className="flex-1 border border-red-300 text-red-600 py-2.5 rounded-lg text-sm font-medium hover:bg-red-50 transition flex items-center justify-center gap-2">
                      <XCircle size={15}/> Opt Out
                    </button>
                  </div>
                )}

                {app.confirmationStatus === 'Pending' && isPast && (
                  <p className="text-xs text-red-500 mt-3 text-center bg-red-50 py-2 rounded-lg">
                    Deadline passed — automatically opted out
                  </p>
                )}

                {app.status === 'Cancelled' && (
                  <p className="text-xs text-gray-400 mt-3 text-center bg-gray-50 py-2 rounded-lg">
                    {app.cancelReason || 'Application cancelled'}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}