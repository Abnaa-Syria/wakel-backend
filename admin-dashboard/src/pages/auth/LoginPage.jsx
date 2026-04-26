import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success('تم تسجيل الدخول بنجاح');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err?.message || 'خطأ في تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-800 to-primary-600 p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-2xl shadow-lg mb-4">
            <span className="text-3xl font-bold text-primary-600">و</span>
          </div>
          <h1 className="text-2xl font-bold text-white">منصة وّكل</h1>
          <p className="text-primary-200 text-sm mt-1">لوحة تحكم المدير</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-1">تسجيل الدخول</h2>
          <p className="text-sm text-gray-500 mb-6">أدخل بياناتك للدخول إلى لوحة التحكم</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label-field">البريد الإلكتروني</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="admin@wakel.com"
                autoComplete="email"
                dir="ltr"
              />
            </div>

            <div>
              <label className="label-field">كلمة المرور</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
                autoComplete="current-password"
                dir="ltr"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full btn-primary py-3 text-base ${loading ? 'opacity-60' : ''}`}
            >
              {loading ? 'جاري الدخول...' : 'دخول'}
            </button>
          </form>

          <div className="mt-6 p-3 bg-gray-50 rounded-lg text-xs text-gray-500">
            <p className="font-medium mb-1">بيانات الدخول التجريبية:</p>
            <p dir="ltr" className="text-left">admin@wakel.com / Admin@12345</p>
          </div>
        </div>
      </div>
    </div>
  );
}

