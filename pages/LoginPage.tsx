
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      setError('请输入账号和密码');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await authService.signIn(email, password);
      // Navigation will be handled by App.tsx listener, but we can also navigate directly
      navigate('/');
    } catch (err: any) {
      setError(err.message || '登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col p-6 bg-background-dark justify-center items-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />

      <div className="w-full max-w-sm z-10">
        <header className="text-center mb-10">
          <div className="inline-flex size-20 rounded-[1.5rem] bg-primary/20 backdrop-blur-xl items-center justify-center mb-6 shadow-xl border border-white/5">
            <span className="material-symbols-outlined text-4xl text-primary filled-icon">graphic_eq</span>
          </div>
          <h1 className="text-3xl font-black mb-2">欢迎回来</h1>
          <p className="text-text-secondary">登录账户，开始分享你的心情</p>
        </header>

        <div className="space-y-4">
          {error && <div className="text-red-500 text-sm text-center bg-red-500/10 p-2 rounded-lg">{error}</div>}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">邮箱或手机号</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="请输入账号"
              className="w-full h-14 bg-surface-dark border-white/5 rounded-xl px-4 text-white focus:ring-primary focus:border-primary placeholder:text-white/20"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-text-secondary uppercase tracking-widest ml-1">密码</label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入密码"
                className="w-full h-14 bg-surface-dark border-white/5 rounded-xl px-4 text-white focus:ring-primary focus:border-primary placeholder:text-white/20"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-white/30 cursor-pointer">visibility</span>
            </div>
          </div>
          <div className="flex justify-end pt-1">
            <button className="text-primary text-sm font-bold">忘记密码？</button>
          </div>
        </div>

        <button
          onClick={handleLogin}
          disabled={loading}
          className={`w-full h-14 bg-primary text-white rounded-xl font-bold text-lg mt-8 shadow-lg shadow-primary/20 active:scale-[0.98] transition-all flex items-center justify-center ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
        >
          {loading ? '登录中...' : '立即登录'}
        </button>

        <div className="mt-6 text-center">
          <p className="text-text-secondary text-sm">
            还没有账号？
            <button onClick={() => navigate('/register')} className="text-primary font-bold ml-1">立即注册</button>
          </p>
        </div>

        <div className="mt-12 flex items-center gap-4">
          <div className="h-[1px] flex-1 bg-white/5" />
          <span className="text-xs text-text-secondary font-bold uppercase tracking-widest">第三方登录</span>
          <div className="h-[1px] flex-1 bg-white/5" />
        </div>

        <div className="mt-6">
          <button className="w-full h-14 bg-white text-black rounded-xl font-bold flex items-center justify-center gap-3 active:scale-[0.98] transition-all">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.05 20.28c-.96.95-2.12 2.22-3.41 2.22-1.27 0-1.7-.8-3.23-.8-1.53 0-2.01.78-3.23.82-1.29.03-2.61-1.37-3.58-2.33C1.63 18.23.47 15.02.47 12.01c0-4.66 3.01-7.13 5.88-7.13 1.54 0 2.87 1.04 3.72 1.04.85 0 2.45-1.23 4.31-1.04 1.15.05 4.37.47 5.7 2.42-2.79 1.63-2.33 5.37.41 6.5-1.15 2.72-2.6 5.25-3.44 6.48zm-3.08-16.14c-.81.98-2.16 1.71-3.38 1.61-.17-1.18.36-2.38 1.14-3.32.84-1.01 2.23-1.78 3.33-1.68.21 1.25-.28 2.41-1.09 3.39z" /></svg>
            Apple 登录
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
