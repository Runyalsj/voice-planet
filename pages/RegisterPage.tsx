
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../services/auth';

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleRegister = async () => {
    if (!email || !password || !name) {
      setError('请填写所有必填项');
      return;
    }
    if (password !== confirmPassword) {
      setError('两次输入的密码不一致');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await authService.signUp(email, password, name);
      // Depending on Supabase settings, email confirmation might be required.
      // If auto-confirm is off, tell user to check email.
      // Assuming auto-login or redirect:
      navigate('/');
    } catch (err: any) {
      setError(err.message || '注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col p-6 bg-background-dark overflow-y-auto relative">
      <header className="flex items-center mb-10">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2">
          <span className="material-symbols-outlined text-white">arrow_back_ios</span>
        </button>
        <h2 className="flex-1 text-center font-bold">注册账号</h2>
        <div className="w-10" />
      </header>

      <div className="mb-8">
        <h1 className="text-4xl font-black mb-3">加入 Voice Planet</h1>
        <p className="text-text-secondary leading-relaxed">通过音频分享你的心情。今天就开始你的旅程吧。</p>
      </div>

      <div className="space-y-6">
        {error && <div className="text-red-500 text-sm text-center bg-red-500/10 p-2 rounded-lg">{error}</div>}
        <div className="space-y-1.5">
          <label className="text-sm font-bold ml-1">昵称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="你希望大家怎么称呼你？"
            className="w-full h-14 bg-surface-dark border-white/5 rounded-xl px-4 text-white focus:ring-primary focus:border-primary placeholder:text-white/20"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-bold ml-1">邮箱或手机号</label>
          <input
            type="text"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="请输入邮箱或手机号"
            className="w-full h-14 bg-surface-dark border-white/5 rounded-xl px-4 text-white focus:ring-primary focus:border-primary placeholder:text-white/20"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-bold ml-1">密码</label>
          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少8位"
              className="w-full h-14 bg-surface-dark border-white/5 rounded-xl px-4 text-white focus:ring-primary focus:border-primary placeholder:text-white/20"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-white/30 cursor-pointer">visibility</span>
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-bold ml-1">确认密码</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="请再次输入密码"
            className="w-full h-14 bg-surface-dark border-white/5 rounded-xl px-4 text-white focus:ring-primary focus:border-primary placeholder:text-white/20"
          />
        </div>
      </div>

      <button
        onClick={handleRegister}
        disabled={loading}
        className={`w-full h-14 bg-primary text-white rounded-xl font-bold text-lg mt-10 shadow-lg active:scale-[0.98] transition-all flex items-center justify-center ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
      >
        {loading ? '注册中...' : '立即注册'}
      </button>

      <div className="mt-8 text-center pb-10">
        <p className="text-text-secondary">
          已有账号？
          <button onClick={() => navigate('/login')} className="text-primary font-bold ml-1">立即登录</button>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
