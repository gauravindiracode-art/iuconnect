
import React, { useState } from 'react';
import { googleSheetService } from '../services/googleSheets';

interface RegisterFormProps {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onSuccess, onSwitchToLogin }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await googleSheetService.register(email);
      if (res.success) {
        setMessage(res.message);
      } else {
        setError(res.message);
      }
    } catch (err) {
      setError('An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
      <div className="bg-eduTeal p-8 text-white text-center">
        <h2 className="text-2xl font-bold">Join IUConnect</h2>
        <p className="text-teal-500 mt-2 bg-white/20 inline-block px-3 py-1 rounded-full text-xs">New Educators & Students</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {message ? (
          <div className="space-y-4 text-center animate-in zoom-in duration-300">
            <div className="bg-green-50 text-green-700 p-4 rounded-xl border border-green-100">
              <i className="fas fa-check-circle text-2xl mb-2 block text-green-500"></i>
              <p className="font-bold text-lg mb-1">Registration Sent!</p>
              <p className="text-sm">{message}</p>
            </div>
            <button
              onClick={onSwitchToLogin}
              className="w-full bg-eduBlue text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-colors"
            >
              Back to Login
            </button>
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100 flex items-center gap-2">
                <i className="fas fa-exclamation-circle"></i>
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 block">Enter your Email</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                  <i className="fas fa-envelope"></i>
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:border-eduTeal focus:ring-2 focus:ring-eduTeal/20 outline-none transition-all"
                  placeholder="yourname@domain.com"
                />
              </div>
            </div>

            <div className="bg-eduYellow/10 border border-eduYellow/20 p-4 rounded-xl">
              <div className="flex gap-3">
                <i className="fas fa-info-circle text-eduYellow text-lg mt-0.5"></i>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Upon registration, check your inbox for a verification link. Your default password will be <span className="font-bold text-eduBlue italic">indira</span>.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-eduTeal hover:bg-teal-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-eduTeal/20 transform active:scale-[0.98] transition-all disabled:opacity-70 flex items-center justify-center"
            >
              {loading ? (
                <i className="fas fa-circle-notch fa-spin text-xl"></i>
              ) : (
                'Register'
              )}
            </button>

            <div className="text-center pt-4">
              <p className="text-slate-500 text-sm">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={onSwitchToLogin}
                  className="text-eduBlue font-bold hover:underline"
                >
                  Login here
                </button>
              </p>
            </div>
          </>
        )}
      </form>
    </div>
  );
};

export default RegisterForm;
