
import React, { useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';

type ViewStep = 'menu' | 'report';

const UserActionPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const userInfo = location.state || { name: '用户', avatar: '' };

  const [step, setStep] = useState<ViewStep>('menu');
  const [reportReason, setReportReason] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [photos, setPhotos] = useState<string[]>([]);

  const reportReasons = [
    '发布垃圾广告',
    '辱骂/骚扰他人',
    '色情低俗内容',
    '诈骗/欺诈行为',
    '政治敏感',
    '其他原因'
  ];

  const handleBlock = () => {
    alert(`已拉黑 ${userInfo.name}`);
    navigate(-1);
  };

  const handleSubmitReport = () => {
    if (!reportReason) {
      alert('请选择举报原因');
      return;
    }
    // Simulate API call
    console.log('Reporting:', { id, reportReason, description, photos });
    alert('感谢您的反馈，我们将在24小时内处理您的举报。');
    navigate(-1);
  };

  const handleAddPhoto = () => {
    // Simulated photo addition
    if (photos.length >= 3) {
      alert('最多只能上传3张照片');
      return;
    }
    const dummyPhoto = `https://picsum.photos/300/300?random=${Date.now()}`;
    setPhotos([...photos, dummyPhoto]);
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  if (step === 'report') {
    return (
      <div className="min-h-screen bg-background-dark text-white flex flex-col animate-in slide-in-from-right duration-300">
        <header className="flex items-center justify-between p-4 border-b border-white/5 sticky top-0 bg-background-dark/80 backdrop-blur-md z-10">
          <button onClick={() => setStep('menu')} className="p-2">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="font-bold">举报该用户</h2>
          <div className="w-10"></div>
        </header>

        <div className="flex-1 p-6 space-y-8 overflow-y-auto pb-32">
          {/* Reason Selection */}
          <section>
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4">选择举报原因</h3>
            <div className="grid grid-cols-2 gap-3">
              {reportReasons.map(reason => (
                <button
                  key={reason}
                  onClick={() => setReportReason(reason)}
                  className={`h-12 rounded-xl text-xs font-bold transition-all border ${
                    reportReason === reason 
                      ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
                      : 'bg-surface-dark border-white/5 text-white/60 hover:border-white/20'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>
          </section>

          {/* Description */}
          <section>
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4">详细描述 (选填)</h3>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="请描述该用户的违规行为..."
              className="w-full h-32 bg-surface-dark border border-white/5 rounded-2xl p-4 text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none resize-none placeholder:text-white/10"
            />
          </section>

          {/* Photos */}
          <section>
            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-wider mb-4">证据截图 ({photos.length}/3)</h3>
            <div className="flex gap-4">
              {photos.map((url, idx) => (
                <div key={idx} className="relative size-20 rounded-xl overflow-hidden border border-white/10">
                  <img src={url} className="size-full object-cover" alt="evidence" />
                  <button 
                    onClick={() => removePhoto(idx)}
                    className="absolute top-1 right-1 size-5 bg-black/60 rounded-full flex items-center justify-center text-white"
                  >
                    <span className="material-symbols-outlined text-[14px]">close</span>
                  </button>
                </div>
              ))}
              {photos.length < 3 && (
                <button 
                  onClick={handleAddPhoto}
                  className="size-20 rounded-xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-white/20 hover:text-primary hover:border-primary/40 transition-all bg-white/5"
                >
                  <span className="material-symbols-outlined">add_a_photo</span>
                  <span className="text-[10px] mt-1">添加图片</span>
                </button>
              )}
            </div>
          </section>
        </div>

        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-6 bg-background-dark/90 backdrop-blur-xl border-t border-white/5 z-20">
          <button
            onClick={handleSubmitReport}
            className="w-full h-14 bg-primary text-white rounded-2xl font-black text-lg shadow-xl shadow-primary/30 active:scale-95 transition-all"
          >
            提交举报
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-dark text-white flex flex-col">
      <header className="flex items-center justify-between p-4 border-b border-white/5">
        <button onClick={() => navigate(-1)} className="p-2">
          <span className="material-symbols-outlined">close</span>
        </button>
        <h2 className="font-bold">更多选项</h2>
        <div className="w-10"></div>
      </header>

      <div className="flex-1 p-6 space-y-6">
        <div className="flex flex-col items-center py-8">
           <div className="relative group">
              <div className="absolute -inset-1 bg-primary/20 rounded-full blur-md"></div>
              <img src={userInfo.avatar} className="relative size-24 rounded-full object-cover mb-4 border-2 border-white/10" alt="avatar" />
           </div>
           <h3 className="text-xl font-bold">{userInfo.name}</h3>
           <p className="text-text-secondary text-xs mt-1 font-mono opacity-50">ID: {id}</p>
        </div>

        <div className="space-y-3">
          <button 
            onClick={() => setStep('report')}
            className="w-full h-16 bg-surface-dark rounded-2xl flex items-center justify-between px-6 hover:bg-white/5 transition-all border border-white/5 group"
          >
            <div className="flex items-center gap-4">
              <div className="size-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500">
                <span className="material-symbols-outlined filled-icon">report</span>
              </div>
              <span className="font-bold">举报该用户</span>
            </div>
            <span className="material-symbols-outlined text-white/10 group-hover:text-white/40">chevron_right</span>
          </button>
          
          <button 
            onClick={handleBlock}
            className="w-full h-16 bg-surface-dark rounded-2xl flex items-center justify-between px-6 hover:bg-white/5 transition-all border border-white/5 group"
          >
            <div className="flex items-center gap-4">
              <div className="size-10 rounded-xl bg-white/5 flex items-center justify-center text-white/40">
                <span className="material-symbols-outlined filled-icon">block</span>
              </div>
              <span className="font-bold">拉黑该用户</span>
            </div>
            <span className="material-symbols-outlined text-white/10 group-hover:text-white/40">chevron_right</span>
          </button>
        </div>
        
        <div className="mt-8 p-4 bg-primary/5 rounded-2xl border border-primary/10">
          <div className="flex items-center gap-2 text-primary mb-2">
            <span className="material-symbols-outlined text-sm">info</span>
            <span className="text-[10px] font-bold uppercase tracking-widest">隐私提醒</span>
          </div>
          <p className="text-[11px] text-text-secondary leading-relaxed">
            拉黑后您将不再收到对方的消息，且对方无法在广场看到您的动态。我们鼓励每一位居民共同维护星球的和睦。
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserActionPage;
