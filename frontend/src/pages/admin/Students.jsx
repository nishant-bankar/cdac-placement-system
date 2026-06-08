import { useState, useEffect } from 'react'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { UserPlus, Search, Shield, ShieldOff, Trash2, Pencil } from 'lucide-react'

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
const YEARS  = ['2023','2024','2025','2026','2027']
const COURSES = ['PGCP-AC','PGCP-AI','PGCP-ITISS','PGCP-HPCSA','PGCP-CSF','PGCP-FBD']

const emptyForm = {
  prn:'', name:'', email:'', password:'Student@1234',
  course:'PGCP-AC', batchMonth:'August', batchYear:'2026', phone:''
}
export default function Students() {
  const [students, setStudents]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [showModal, setShowModal]     = useState(false)
  const [editStudent, setEditStudent] = useState(null)
  const [blockModal, setBlockModal]   = useState(null)
  const [blockReason, setBlockReason] = useState('')
  const [form, setForm]               = useState(emptyForm)

  const fetchStudents = async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/students?search=${search}&limit=50`)
      setStudents(data.data)
    } catch { toast.error('Failed to load students') }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchStudents() }, [search])

  const openCreate = () => {
    setEditStudent(null)
    setForm(emptyForm)
    setShowModal(true)
  }

  const openEdit = (s) => {
    setEditStudent(s)
    const parts = (s.batch || 'August 2024').split(' ')
    setForm({
      prn: s.prn, name: s.name, email: s.email, password:'',
      course: s.course || 'PGCP-AC',
      batchMonth: parts[0] || 'August',
      batchYear:  parts[1] || '2026',
      phone: s.phone || ''
    })
    setShowModal(true)
  }

  const validatePRN = (prn) => /^\d{12}$/.test(prn)

  const submitForm = async (e) => {
    e.preventDefault()
    const batch = `${form.batchMonth} ${form.batchYear}`

    if (!editStudent && !validatePRN(form.prn))
      return toast.error('PRN must be exactly 12 digits (numbers only)')

    try {
      if (editStudent) {
        await api.put(`/students/${editStudent._id}`, {
          name: form.name, email: form.email,
          course: form.course, batch, phone: form.phone
        })
        toast.success('Student updated!')
      } else {
        await api.post('/students', { ...form, batch })
        toast.success('Student created!')
      }
      setShowModal(false)
      setEditStudent(null)
      setForm(emptyForm)
      fetchStudents()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const blockStudent = async () => {
    if (!blockReason.trim()) return toast.error('Enter block reason')
    try {
      await api.put(`/students/${blockModal._id}/block`, { reason: blockReason })
      toast.success('Student blocked')
      setBlockModal(null); setBlockReason(''); fetchStudents()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const unblockStudent = async (id) => {
    try {
      await api.put(`/students/${id}/unblock`)
      toast.success('Student unblocked'); fetchStudents()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed') }
  }

  const deleteStudent = async (id) => {
    if (!window.confirm('Delete this student permanently?')) return
    try { await api.delete(`/students/${id}`); toast.success('Deleted'); fetchStudents() }
    catch { toast.error('Failed') }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Students</h2>
          <p className="text-gray-500 text-sm">{students.length} students registered</p>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium">
          <UserPlus size={16}/> Add Student
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-3 text-gray-400"/>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by name, PRN, email..."
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['PRN','Name','Course / Batch','Calls','Placement','Status','Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">Loading...</td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-8 text-gray-400">No students found</td></tr>
              ) : students.map(s => (
                <tr key={s._id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-blue-600">{s.prn}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{s.name}</div>
                    <div className="text-xs text-gray-400">{s.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-gray-700 font-medium">{s.course}</div>
                    <div className="text-xs text-gray-400">{s.batch}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-medium ${
                      s.totalCalls >= 18 ? 'text-red-600' :
                      s.totalCalls >= 10 ? 'text-orange-500' : 'text-gray-700'}`}>
                      {s.totalCalls}/20
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      s.placementStatus === 'Placed'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'}`}>
                      {s.placementStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      s.accountStatus === 'Blocked'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-green-100 text-green-700'}`}>
                      {s.accountStatus}
                    </span>
                    {s.accountStatus === 'Blocked' && s.blockReason && (
                      <p className="text-xs text-red-400 mt-0.5 max-w-28 truncate">{s.blockReason}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(s)} title="Edit"
                        className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition">
                        <Pencil size={15}/>
                      </button>
                      {s.accountStatus === 'Active' ? (
                        <button onClick={() => setBlockModal(s)} title="Block"
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition">
                          <Shield size={15}/>
                        </button>
                      ) : (
                        <button onClick={() => unblockStudent(s._id)} title="Unblock"
                          className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg transition">
                          <ShieldOff size={15}/>
                        </button>
                      )}
                      <button onClick={() => deleteStudent(s._id)} title="Delete"
                        className="p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition">
                        <Trash2 size={15}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              {editStudent ? `Edit — ${editStudent.name}` : 'Add New Student'}
            </h3>

            <form onSubmit={submitForm} className="space-y-3">

              {/* PRN — only on create */}
              {!editStudent && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    PRN <span className="text-gray-400">(12 digits only)</span>
                  </label>
                  <input
                    type="text" inputMode="numeric" maxLength={12}
                    placeholder="e.g. 220840120034"
                    value={form.prn}
                    onChange={e => setForm({...form, prn: e.target.value.replace(/\D/g,'')})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono tracking-widest"/>
                  <p className={`text-xs mt-1 ${form.prn.length === 12 ? 'text-green-500' : 'text-gray-400'}`}>
                    {form.prn.length}/12 digits {form.prn.length === 12 ? '✓' : ''}
                  </p>
                </div>
              )}

              {/* Name */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
                <input placeholder="Student Name" value={form.name}
                  onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                <input type="email" placeholder="student@cdac.in" value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>

              {/* Password — only on create */}
              {!editStudent && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Password</label>
                  <input type="password" value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                </div>
              )}

              {/* Phone */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                <input placeholder="9999999999" value={form.phone}
                  onChange={e => setForm({...form, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
              </div>

              {/* Course */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Course</label>
                <select value={form.course} onChange={e => setForm({...form, course: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {COURSES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              {/* Batch — Month + Year */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Batch <span className="text-gray-400">(Month &amp; Year)</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <select value={form.batchMonth}
                    onChange={e => setForm({...form, batchMonth: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {MONTHS.map(m => <option key={m}>{m}</option>)}
                  </select>
                  <select value={form.batchYear}
                    onChange={e => setForm({...form, batchYear: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {YEARS.map(y => <option key={y}>{y}</option>)}
                  </select>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Will be saved as: <strong>{form.batchMonth} {form.batchYear}</strong>
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button type="button"
                  onClick={() => { setShowModal(false); setEditStudent(null); setForm(emptyForm) }}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
                  {editStudent ? 'Save Changes' : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Block Modal */}
      {blockModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-gray-800 mb-1">Block Student</h3>
            <p className="text-sm text-gray-500 mb-4">{blockModal.name} ({blockModal.prn})</p>
            <textarea value={blockReason} onChange={e => setBlockReason(e.target.value)}
              placeholder="Reason: cheating, misconduct, violation..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"/>
            <div className="flex gap-3 mt-4">
              <button onClick={() => { setBlockModal(null); setBlockReason('') }}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={blockStudent}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700">
                Block
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}