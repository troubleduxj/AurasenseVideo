import { useState } from 'react';
import { Volume2, Mic, Play, Plus, Trash2, Settings, Download } from 'lucide-react';

export default function VoiceManager() {
  const [activeTab, setActiveTab] = useState<'system' | 'custom'>('system');

  return (
    <div className="flex-1 overflow-auto p-6 custom-scrollbar text-white">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
           <div>
             <h1 className="text-2xl font-bold mb-2 flex items-center gap-2"><Volume2 className="w-6 h-6 text-purple-400" /> 声音管理</h1>
             <p className="text-gray-400 text-sm">管理和配置系统预设发音人，或克隆您自己的专属音色。</p>
           </div>
           <button className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg text-sm font-medium hover:from-purple-500 hover:to-indigo-500 shadow-[0_0_15px_rgba(147,51,234,0.3)] transition-all flex items-center gap-2">
             <Mic className="w-4 h-4" /> 新增声音克隆
           </button>
        </div>

        <div className="flex gap-4 border-b border-white/5 mb-6">
           <button 
             className={`pb-3 px-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'system' ? 'border-purple-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
             onClick={() => setActiveTab('system')}
           >
             系统预设声音
           </button>
           <button 
             className={`pb-3 px-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'custom' ? 'border-purple-500 text-white' : 'border-transparent text-gray-500 hover:text-gray-300'}`}
             onClick={() => setActiveTab('custom')}
           >
             我的克隆声音
           </button>
        </div>

        {activeTab === 'system' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             {[
               { name: "晓晓", tags: ["温柔", "通用"], desc: "非常适合情感类、叙事类文案的温暖女声。" },
               { name: "云希", tags: ["沉稳", "专业"], desc: "浑厚有力的男声，适合解说、新闻、干货分享。" },
               { name: "喵喵", tags: ["活泼", "动漫"], desc: "充满元气的二次元女声，适合快节奏趣味视频。" },
               { name: "老铁", tags: ["接地气", "东北口音"], desc: "幽默风趣，适合搞笑、生活段子类口播。" }
             ].map((voice, idx) => (
                <div key={idx} className="bg-[#1c1c22] border border-white/5 rounded-xl p-5 hover:border-purple-500/30 transition-colors group">
                   <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-gray-200">{voice.name}</h3>
                        <div className="flex gap-2 mt-2">
                           {voice.tags.map(tag => (
                             <span key={tag} className="px-2 py-0.5 bg-white/5 text-xs text-gray-400 rounded">{tag}</span>
                           ))}
                        </div>
                      </div>
                      <button className="w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center hover:bg-indigo-500/20 transition-colors">
                        <Play className="w-4 h-4 ml-1" />
                      </button>
                   </div>
                   <p className="text-sm text-gray-500 leading-relaxed mb-4">{voice.desc}</p>
                   <div className="flex items-center justify-between border-t border-white/5 pt-4">
                     <span className="text-xs text-gray-500">云端高保真引擎</span>
                     <button className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"><Settings className="w-3 h-3"/> 设为默认</button>
                   </div>
                </div>
             ))}
          </div>
        ) : (
          <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-12 flex flex-col items-center justify-center text-center">
             <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 text-purple-400">
               <Mic className="w-8 h-8" />
             </div>
             <h3 className="text-lg font-bold text-white mb-2">还没有克隆过声音</h3>
             <p className="text-gray-400 text-sm max-w-md mb-6">只需上传一段 3-5 分钟的纯净人声音频，或直接使用麦克风朗读指定文案，AI 即刻为您生成1:1专属高拟真数字分身音色。</p>
             <button className="px-6 py-2.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
               <Plus className="w-4 h-4" /> 开始克隆我的声音
             </button>
          </div>
        )}
      </div>
    </div>
  );
}
