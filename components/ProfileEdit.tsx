import React, { useState } from 'react';
import { googleSheetService } from '../services/googleSheets';

interface ProfileEditProps {
  email: string;
  initialName: string;
  onUpdate: (newName: string) => void;
}

const ProfileEdit: React.FC<ProfileEditProps> = ({ email, initialName, onUpdate }) => {
  const [name, setName] = useState(initialName);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await googleSheetService.updateProfile(email, name);
      if (res.success) {
        onUpdate(name);
        window.location.reload();
      } else {
        setError(res.message);
        setLoading(false);
      }
    } catch (err) {
      setError('Failed to update profile');
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-8 rounded-3xl shadow-xl border border-slate-100 max-w-2xl mx-auto w-full animate-in zoom-in duration-300">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-eduTeal/10 text-eduTeal p-2 rounded-lg">
          <i className="fas fa-id-card"></i>
        </div>
        <h2 className="text-xl font-bold text-slate-800">Profile Information</h2>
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
          <label className="text-sm font-semibold text-slate-700 block">Full Name</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <i className="fas fa-user"></i>
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-eduTeal outline-none transition-all"
              placeholder="Your Full Name"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-eduTeal text-white font-bold py-3 px-8 rounded-xl hover:bg-teal-700 transition-colors disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Name'}
        </button>
      </form>
    </div>
  );
};

export default ProfileEdit;