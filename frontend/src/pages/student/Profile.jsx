import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import toast from 'react-hot-toast'
import { User, Mail, Hash, BookOpen, KeyRound, Eye, EyeOff } from 'lucide-react'

export default function Profile() {
  const { user, logout } = useAuth()
  const [showPwForm, setShowPwForm] = useState(false)
  const [showOld, setShowOld]       = useState(false)
  const [showNew, setShowNew]       = useState(false)
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirmPassword:'' })
  const [loading, setLoading]       = useState(false)

  const changePassword = async (e) => {
    e.preventDefault()
    if (pwForm.newPassword.length < 6)
      return toast.error('New password must be at least 6 characters')
    if (pwForm.newPassword !== pwForm.confirmPassword)
      return toast.error('Passwords do not match')
    setLoading(true)
    try {
      await api.put('/auth/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword:     pwForm.newPassword,
      })
      toast.success('Password changed! Please login again.')
      setPwForm({ currentPassword:'', newPassword:'', confirmPassword:'' })
      setShowPwForm(false)
      setTimeout(() => logout(), 1500)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password')
    } finally { setLoading(false) }
  }

  return (
    <div className="max-w-lg space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">My Profile</h2>

      {/* Profile card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <User size={28} className="text-blue-600"/>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">{user?.name}</h3>
            <p className="text-gray-500 text-sm">{user?.course} — Batch {user?.batch}</p>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { icon: Hash,     label:'PRN',    value: user?.prn },
            { icon: Mail,     label:'Email',  value: user?.email },
            { icon: BookOpen, label:'Course', value: user?.course },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                <Icon size={15} className="text-gray-500"/>
              </div>
              <div>
                <p className="text-xs text-gray-400">{label}</p>
                <p className="text-sm font-medium text-gray-700">{value || '—'}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Placement Status</span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              user?.placementStatus==='Placed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              {user?.placementStatus}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Account Status</span>
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
              user?.accountStatus==='Blocked' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {user?.accountStatus}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Calls Used</span>
            <span className="text-sm font-bold text-gray-700">{user?.totalCalls}/20</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width:`${((user?.totalCalls||0)/20)*100}%` }}/>
          </div>
        </div>
      </div>

      {/* Change Password card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <KeyRound size={15} className="text-orange-500"/>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">Change Password</p>
              <p className="text-xs text-gray-400">Update your login password</p>
            </div>
          </div>
          <button onClick={() => setShowPwForm(!showPwForm)}
            className="text-sm text-blue-600 hover:underline font-medium">
            {showPwForm ? 'Cancel' : 'Change'}
          </button>
        </div>

        {showPwForm && (
          <form onSubmit={changePassword} className="mt-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Current Password</label>
              <div className="relative">
                <input type={showOld ? 'text' : 'password'}
                  value={pwForm.currentPassword}
                  onChange={e => setPwForm({...pwForm, currentPassword: e.target.value})}
                  placeholder="Your current password"
                  className="w-full px-3 py-2 pr-10 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                <button type="button" onClick={() => setShowOld(!showOld)}
                  className="absolute right-3 top-2.5 text-gray-400">
                  {showOld ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">New Password</label>
              <div className="relative">
                <input type={showNew ? 'text' : 'password'}
                  value={pwForm.newPassword}
                  onChange={e => setPwForm({...pwForm, newPassword: e.target.value})}
                  placeholder="Min 6 characters"
                  className="w-full px-3 py-2 pr-10 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
                <button type="button" onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-2.5 text-gray-400">
                  {showNew ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Confirm New Password</label>
              <input type="password"
                value={pwForm.confirmPassword}
                onChange={e => setPwForm({...pwForm, confirmPassword: e.target.value})}
                placeholder="Re-enter new password"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-orange-500 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-orange-600 disabled:opacity-50 transition">
              {loading ? 'Changing...' : 'Change Password'}
            </button>
            <p className="text-xs text-gray-400 text-center">You will be logged out after changing password</p>
          </form>
        )}
      </div>
    </div>
  )
}