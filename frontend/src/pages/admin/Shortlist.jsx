import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { Upload, FileSpreadsheet, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

export default function Shortlist() {
  const [companies, setCompanies] = useState([])
  const [companyId, setCompanyId] = useState('')
  const [file, setFile]           = useState(null)
  const [days, setDays]           = useState(3)
  const [loading, setLoading]     = useState(false)
  const [summary, setSummary]     = useState(null)

  useEffect(() => {
    api.get('/companies?limit=100').then(({ data }) => setCompanies(data.data))
  }, [])

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file || !companyId) return toast.error('Select company and Excel file')
    setLoading(true); setSummary(null)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('companyId', companyId)
      fd.append('optOutDays', days)
      const { data } = await api.post('/applications', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      setSummary(data.summary)
      toast.success(`Shortlist processed! ${data.summary.successfullyAdded} added`)
    } catch (err) { toast.error(err.response?.data?.message || 'Upload failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Upload Shortlist</h2>
        <p className="text-gray-500 text-sm mt-1">Upload Excel (.xlsx) with PRNs in the first column</p>
      </div>

      {/* <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
        <strong>Excel format:</strong> Column A = PRN (header in row 1, data from row 2)
        <br/>Example: A1=PRN, A2=PRN001, A3=PRN002...
      </div> */}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Company Drive</label>
            <select value={companyId} onChange={e => setCompanyId(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">-- Choose Company --</option>
              {companies.map(c => (
                <option key={c._id} value={c._id}>{c.name} — {c.jobRole}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirmation Deadline (days)</label>
            <input type="number" min={1} max={14} value={days} onChange={e => setDays(e.target.value)}
              className="w-32 px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            <span className="text-xs text-gray-400 ml-2">Students have this many days to confirm</span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Excel File (.xlsx)</label>
            <div className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
              file ? 'border-green-400 bg-green-50' : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50'}`}
              onClick={() => document.getElementById('xlFile').click()}>
              <input id="xlFile" type="file" accept=".xlsx,.xls" className="hidden"
                onChange={e => setFile(e.target.files[0])} />
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileSpreadsheet size={24} className="text-green-500" />
                  <div className="text-left">
                    <p className="text-sm font-medium text-green-700">{file.name}</p>
                    <p className="text-xs text-green-500">{(file.size/1024).toFixed(1)} KB</p>
                  </div>
                </div>
              ) : (
                <>
                  <Upload size={28} className="text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Click to upload Excel file</p>
                  <p className="text-xs text-gray-400 mt-1">.xlsx or .xls only</p>
                </>
              )}
            </div>
          </div>

          <button type="submit" disabled={loading || !file || !companyId}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition text-sm">
            {loading ? 'Processing...' : 'Process Shortlist'}
          </button>
        </form>
      </div>

      {summary && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h3 className="font-bold text-gray-800">Processing Summary</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label:'Total in File',    value: summary.totalInFile,           color:'bg-gray-100 text-gray-700' },
              { label:'Successfully Added',value:summary.successfullyAdded,     color:'bg-green-100 text-green-700' },
              { label:'Limit Reached (20)',value:summary.skippedLimitReached,   color:'bg-orange-100 text-orange-700' },
              { label:'Placed/Blocked',   value: summary.skippedPlacedOrBlocked,color:'bg-red-100 text-red-700' },
              { label:'Duplicate',        value: summary.skippedDuplicate,      color:'bg-yellow-100 text-yellow-700' },
            ].map(s => (
              <div key={s.label} className={`rounded-lg px-4 py-3 ${s.color}`}>
                <p className="text-xs font-medium opacity-80">{s.label}</p>
                <p className="text-2xl font-bold mt-0.5">{s.value}</p>
              </div>
            ))}
          </div>
          {summary.invalidPRNs.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-xs font-medium text-red-700 mb-1">Invalid PRNs ({summary.invalidPRNs.length}):</p>
              <p className="text-xs text-red-600 font-mono">{summary.invalidPRNs.join(', ')}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}