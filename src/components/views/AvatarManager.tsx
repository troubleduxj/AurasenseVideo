import { useState } from 'react';
import { UserSquare, Plus, Video, Image as ImageIcon, Settings } from 'lucide-react';

export default function AvatarManager() {
  const [activeTab, setActiveTab] = useState<'public' | 'custom'>('public');

  return (
    <div className="flex-1 overflow-auto p-6 custom-scrollbar text-white">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
           <div>
             <h1 className="text-2xl font-bold mb-2 flex items-center gap-2"><UserSquare className="w-6 h-6 text-indigo-400" /> 数字人形象管理</h1>
             <p className="text-gray-400 text-sm">选择出镜的虚拟主播形象，或上传绿幕视频定制您的专属数字分身。</p>
           </div>
           <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg text-sm font-medium hover:from-purple-500 hover:to-indigo-500 shadow-[0_0_15px_rgba(147,51,234,0.3)] transition-all flex items-center gap-2">
             <Plus className="w-4 h-4" /> 训练专属形象
           </button>
        </div>

        <div className="flex gap-4 border-b border-white/5 mb-6">
           <button 
             className={`pb-3 px-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'public' ? 'border-indigo-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
             onClick={() => setActiveTab('public')}
           >
             公共形象库
           </button>
           <button 
             className={`pb-3 px-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'custom' ? 'border-indigo-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
             onClick={() => setActiveTab('custom')}
           >
             我的定制分身
           </button>
        </div>

        {activeTab === 'public' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
             {[
               { name: "李老师", style: "职业成熟", type: "2D真人" },
               { name: "小雅", style: "青春活力", type: "2D真人" },
               { name: "Mike", style: "外籍专家", type: "2D真人" },
               { name: "潮酷阿Ken", style: "街头潮流", type: "3D虚拟" },
               { name: "安娜", style: "新闻播报", type: "2D真人" },
               { name: "教授", style: "渊博学者", type: "3D虚拟" },
             ].map((avatar, idx) => (
                <div key={idx} className="bg-[#1c1c22] border border-white/5 rounded-xl overflow-hidden hover:border-indigo-500/30 transition-colors group cursor-pointer">
                   <div className="aspect-[3/4] bg-[#2a2a32] relative overflow-hidden flex items-center justify-center">
                      <UserSquare className="w-16 h-16 text-gray-600 group-hover:text-gray-500 transition-colors" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1c1c22] to-transparent opacity-60"></div>
                      <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/50 backdrop-blur text-[10px] rounded text-gray-300">
                        {avatar.type}
                      </div>
                   </div>
                   <div className="p-4">
                      <div className="flex items-center justify-between mb-1">
                         <h3 className="text-sm font-bold text-gray-200">{avatar.name}</h3>
                      </div>
                      <span className="text-xs text-gray-500">{avatar.style}</span>
                   </div>
                </div>
             ))}
          </div>
        ) : (
          <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-12 flex flex-col items-center justify-center text-center">
             <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 text-indigo-400">
               <Video className="w-8 h-8" />
             </div>
             <h3 className="text-lg font-bold text-white mb-2">暂无训练好的您的专属分身</h3>
             <p className="text-gray-400 text-sm max-w-md mb-6">上传一段 2-5 分钟的您本人的绿幕或纯色背景说话视频，系统将自动捕捉您的口型纹理与肢体动作，生成真假难辨的 1:1 数字分身。</p>
             <div className="flex gap-3">
                <button className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                  <Video className="w-4 h-4" /> 上传视频训练
                </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
