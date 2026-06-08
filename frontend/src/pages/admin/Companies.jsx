import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { Plus, Trash2, MapPin, Calendar, Pencil } from 'lucide-react'

const emptyForm = { name:'', jobRole:'', ctc:'', location:'', technologies:'', bond:'None', eligibility:'', driveDate:'', description:'', rounds:[{roundName:'Aptitude'},{roundName:'Technical'},{roundName:'HR'}] }

export default function Companies() {
  const [companies, setCompanies]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [showModal, setShowModal]   = useState(false)
  const [editCompany, setEditCompany] = useState(null)
  const [form, setForm]     = useState(emptyForm)
  const [jdFile, setJdFile] = useState(null)

  const fetchCompanies = async () => {
    try {
      const { data } = await api.get('/companies?limit=50')
      setCompanies(data.data); setLoading(false)
    } catch { toast.error('Failed'); setLoading(false) }
  }

  useEffect(() => { fetchCompanies() }, [])

  const openCreate = () => { setEditCompany(null); setForm(emptyForm); setJdFile(null); setShowModal(true) }
  const openEdit   = (c) => {
    setEditCompany(c)
    setForm({
      name: c.name, jobRole: c.jobRole, ctc: c.ctc, location: c.location||'',
      technologies: c.technologies?.join(', ')||'', bond: c.bond||'None',
      eligibility: c.eligibility||'', driveDate: c.driveDate ? c.driveDate.slice(0,10) : '',
      description: c.description||'',
      rounds: c.rounds?.length ? c.rounds.map(r=>({roundName:r.roundName})) : [{roundName:''}]
    })
    setJdFile(null); setShowModal(true)
  }

  const addRound    = () => setForm(f => ({ ...f, rounds: [...f.rounds, { roundName:'' }] }))
  const removeRound = (i) => setForm(f => ({ ...f, rounds: f.rounds.filter((_,idx) => idx!==i) }))
  const updateRound = (i, val) => setForm(f => {
    const rounds = [...f.rounds]; rounds[i] = { roundName: val }; return { ...f, rounds }
  })

  const submitForm = async (e) => {
    e.preventDefault()
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'rounds')       fd.append(k, JSON.stringify(v))
        else if (k === 'technologies') fd.append(k, JSON.stringify(v.split(',').map(t=>t.trim()).filter(Boolean)))
        else fd.append(k, v)
      })
      if (jdFile) fd.append('jdFile', jdFile)

      if (editCompany) {
        await api.put(`/companies/${editCompany._id}`, fd, { headers: {'Content-Type':'multipart/form-data'} })
        toast.success('Company updated!')
      } else {
        await api.post('/companies', fd, { headers: {'Content-Type':'multipart/form-data'} })
        toast.success('Company created!')
      }
      setShowModal(false); setEditCompany(null); setForm(emptyForm); setJdFile(null)
      fetchCompanies()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const deleteCompany = async (id) => {
    if (!window.confirm('Delete this company drive?')) return
    try { await api.delete(`/companies/${id}`); toast.success('Deleted'); fetchCompanies() }
    catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Companies</h2>
          <p className="text-gray-500 text-sm">{companies.length} drives registered</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium">
          <Plus size={16}/> Add Company
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? <p className="text-gray-400">Loading...</p> :
        companies.length === 0 ? <p className="text-gray-400 col-span-3 text-center py-12">No companies yet. Add one!</p> :
        companies.map(c => (
          <div key={c._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-gray-800 text-lg">{c.name}</h3>
                <p className="text-blue-600 text-sm font-medium">{c.jobRole}</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => openEdit(c)}
                  className="p-1.5 text-blue-400 hover:bg-blue-50 rounded-lg transition">
                  <Pencil size={14}/>
                </button>
                <button onClick={() => deleteCompany(c._id)}
                  className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition">
                  <Trash2 size={14}/>
                </button>
              </div>
            </div>
            <div className="space-y-1.5 text-sm text-gray-500">
              <div className="flex items-center gap-2"><span className="text-sm">₹</span>{c.ctc}</div>
              {c.location && <div className="flex items-center gap-2"><MapPin size={13}/>{c.location}</div>}
              {c.driveDate && <div className="flex items-center gap-2"><Calendar size={13}/>{new Date(c.driveDate).toLocaleDateString()}</div>}
              {c.bond !== 'None' && <div className="text-xs text-orange-500">Bond: {c.bond}</div>}
            </div>
            <div className="flex flex-wrap gap-1 mt-3">
              {c.technologies?.map(t => (
                <span key={t} className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">{t}</span>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-gray-50">
              <p className="text-xs text-gray-400 mb-1.5">Rounds ({c.rounds?.length})</p>
              <div className="flex flex-wrap gap-1">
                {c.rounds?.map((r,i) => (
                  <span key={i} className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{r.roundName}</span>
                ))}
              </div>
            </div>
            {c.jdFile && (
              <a href={`http://localhost:5000${c.jdFile}`} target="_blank" rel="noreferrer"
                className="mt-3 text-xs text-blue-500 hover:underline block">
                📄 View JD
              </a>
            )}
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl w-full max-w-lg p-6 shadow-2xl my-4">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              {editCompany ? `Edit — ${editCompany.name}` : 'Add Company Drive'}
            </h3>
            <form onSubmit={submitForm} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                {[
                  {label:'Company Name', key:'name',      placeholder:'TCS',              col:'col-span-2'},
                  {label:'Job Role',     key:'jobRole',   placeholder:'Software Engineer'},
                  {label:'CTC',          key:'ctc',       placeholder:'3.5 LPA'},
                  {label:'Location',     key:'location',  placeholder:'Pune'},
                  {label:'Bond',         key:'bond',      placeholder:'2 years / None'},
                  {label:'Technologies (comma separated)', key:'technologies', placeholder:'Java, Spring Boot', col:'col-span-2'},
                  {label:'Eligibility',  key:'eligibility', placeholder:'PGCP-AC/PGCP-AI/All', col:'col-span-2'},
                  {label:'Description',  key:'description', placeholder:'About the drive...', col:'col-span-2'},
                ].map(f => (
                  <div key={f.key} className={f.col||''}>
                    <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                    <input placeholder={f.placeholder} value={form[f.key]}
                      onChange={e => setForm({...form, [f.key]: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Drive Date</label>
                <input type="date" value={form.driveDate} onChange={e => setForm({...form, driveDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-gray-600">Hiring Rounds</label>
                  <button type="button" onClick={addRound} className="text-xs text-blue-600 hover:underline">+ Add Round</button>
                </div>
                <div className="space-y-2">
                  {form.rounds.map((r,i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 w-5">{i+1}.</span>
                      <input value={r.roundName} onChange={e => updateRound(i, e.target.value)}
                        placeholder="Round name e.g. Aptitude, GD, Technical, HR"
                        className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                      {form.rounds.length > 1 && (
                        <button type="button" onClick={() => removeRound(i)} className="text-red-400 hover:text-red-600 text-lg leading-none">×</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Job Description (PDF/DOC) {editCompany && '— leave blank to keep existing'}
                </label>
                <input type="file" accept=".pdf,.doc,.docx" onChange={e => setJdFile(e.target.files[0])}
                  className="w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-600 file:text-xs"/>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button"
                  onClick={() => { setShowModal(false); setEditCompany(null); setForm(emptyForm) }}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
                  {editCompany ? 'Save Changes' : 'Create Drive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}