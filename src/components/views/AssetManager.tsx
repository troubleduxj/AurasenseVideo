import { useState } from 'react';
import { FolderOpen, Search, Filter, Image as ImageIcon, Video, Music, MoreVertical } from 'lucide-react';

export default function AssetManager() {
  const [filter, setFilter] = useState<'all' | 'video' | 'image' | 'audio'>('all');

  return (
    <div className="flex-1 overflow-auto p-6 custom-scrollbar text-white">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
           <div>
             <h1 className="text-2xl font-bold mb-2 flex items-center gap-2"><FolderOpen className="w-6 h-6 text-emerald-400" /> 个人素材库</h1>
             <p className="text-gray-400 text-sm">统一化管理您的图片、B-Roll 视频、音乐以及生成的工程文件。</p>
           </div>
           
           <div className="flex items-center gap-3">
             <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type="text" placeholder="搜索素材..." className="pl-9 pr-4 py-2 bg-[#1c1c22] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500/50 w-64" />
             </div>
             <button className="px-4 py-2 bg-[#1c1c22] border border-white/10 rounded-lg text-sm font-medium hover:bg-white/5 transition-all flex items-center gap-2">
               <Filter className="w-4 h-4" /> 筛选
             </button>
           </div>
        </div>

        <div className="flex gap-2 mb-6">
           <button onClick={() => setFilter('all')} className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === 'all' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[#1c1c22] text-gray-400 border border-white/5 hover:text-gray-200'}`}>全部</button>
           <button onClick={() => setFilter('video')} className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === 'video' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[#1c1c22] text-gray-400 border border-white/5 hover:text-gray-200'}`}>视频空镜</button>
           <button onClick={() => setFilter('image')} className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === 'image' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[#1c1c22] text-gray-400 border border-white/5 hover:text-gray-200'}`}>AI 生成图</button>
           <button onClick={() => setFilter('audio')} className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === 'audio' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[#1c1c22] text-gray-400 border border-white/5 hover:text-gray-200'}`}>背景音乐</button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
           {/* Mock Data Loop */}
           {Array.from({ length: 15 }).map((_, idx) => (
             <div key={idx} className="bg-[#1c1c22] border border-white/5 rounded-xl overflow-hidden hover:border-white/20 transition-colors group">
                <div className="aspect-square bg-[#2a2a32] relative flex items-center justify-center p-4">
                   {idx % 3 === 0 ? <Video className="w-12 h-12 text-gray-600" /> : idx % 3 === 1 ? <ImageIcon className="w-12 h-12 text-gray-600" /> : <Music className="w-12 h-12 text-gray-600" />}
                   <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button className="px-3 py-1.5 bg-white text-black text-xs font-bold rounded hover:bg-gray-200">预览</button>
                   </div>
                   <div className="absolute top-2 right-2 px-1.5 py-0.5 bg-black/60 rounded text-[10px] text-gray-300">
                     {idx % 3 === 0 ? 'MP4' : idx % 3 === 1 ? 'JPG' : 'MP3'}
                   </div>
                </div>
                <div className="p-3 flex justify-between items-start">
                   <div className="w-full">
                     <h4 className="text-xs font-medium text-gray-300 truncate w-full pr-4">{idx % 3 === 0 ? '城市夜景空镜.mp4' : idx % 3 === 1 ? '赛博朋克背景图.jpg' : '激昂卡点配乐.mp3'}</h4>
                     <span className="text-[10px] text-gray-500">{idx % 3 === 0 ? '15 MB' : idx % 3 === 1 ? '2.4 MB' : '4.1 MB'} · 2026-04-27</span>
                   </div>
                   <button className="text-gray-500 hover:text-white shrink-0"><MoreVertical className="w-3 h-3" /></button>
                </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}
