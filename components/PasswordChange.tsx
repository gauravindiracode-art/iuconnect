import React, { useState } from 'react';
import { googleSheetService } from '../services/googleSheets';

interface PasswordChangeProps {
  email: string;
}

const PasswordChange: React.FC<PasswordChangeProps> = ({ email }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await googleSheetService.changePassword(email, newPassword);
      if (res.success) {
        setNewPassword('');
        setConfirmPassword('');
        window.location.reload();
      } else {
        setError(res.message);
        setLoading(false);
      }
    } catch (err) {
      setError('Failed to update password');
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 max-w-2xl mx-auto w-full animate-in zoom-in duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-red-50 text-red-600 p-2 rounded-lg">
          <i className="fas fa-shield-alt"></i>
        </div>
        <h2 className="text-xl font-bold text-slate-800">Change Password</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm border border-green-100">
            {success}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 block">New Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-eduTeal outline-none transition-all"
            placeholder="Min. 6 characters"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 block">Confirm New Password</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-eduTeal outline-none transition-all"
            placeholder="Confirm password"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-eduBlue text-white font-bold py-3 px-8 rounded-xl hover:bg-slate-800 transition-colors disabled:opacity-50"
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
};

export default PasswordChange;