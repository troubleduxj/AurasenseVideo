import { useState } from 'react';
import { ListTodo, CheckCircle2, Clock, TerminalSquare, AlertCircle } from 'lucide-react';

export default function TaskManager() {
  return (
    <div className="flex-1 overflow-auto p-6 custom-scrollbar text-white">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
           <div>
             <h1 className="text-2xl font-bold mb-2 flex items-center gap-2"><ListTodo className="w-6 h-6 text-blue-400" /> 任务监控中心</h1>
             <p className="text-gray-400 text-sm">在这里查看所有云端视频渲染任务和异步后台处理进度。</p>
           </div>
        </div>

        <div className="bg-[#1c1c22] border border-white/5 rounded-xl overflow-hidden">
           <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-white/5 text-xs font-medium text-gray-400 bg-white/5">
              <div className="col-span-1">状态</div>
              <div className="col-span-4">任务名称摘要</div>
              <div className="col-span-2">任务类型</div>
              <div className="col-span-3">进度/详情</div>
              <div className="col-span-2 text-right">时间</div>
           </div>

           <div className="divide-y divide-white/5">
              {/* Task 1: In Progress */}
              <div className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-white/5 transition-colors">
                 <div className="col-span-1">
                    <div className="w-6 h-6 rounded-full border border-blue-500/50 flex items-center justify-center">
                       <Clock className="w-3 h-3 text-blue-400 animate-pulse" />
                    </div>
                 </div>
                 <div className="col-span-4 text-sm text-gray-200 truncate">
                    "被老板骂了教你3招反击术..."
                 </div>
                 <div className="col-span-2">
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-[10px] rounded">云端合成中</span>
                 </div>
                 <div className="col-span-3">
                    <div className="flex items-center gap-2">
                       <div className="flex-1 h-1.5 bg-black rounded-full overflow-hidden">
                         <div className="h-full bg-blue-500 w-[65%]"></div>
                       </div>
                       <span className="text-xs text-gray-400">65%</span>
                    </div>
                 </div>
                 <div className="col-span-2 text-right text-xs text-gray-500">刚刚</div>
              </div>

              {/* Task 2: Completed */}
              <div className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-white/5 transition-colors">
                 <div className="col-span-1">
                    <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                       <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                 </div>
                 <div className="col-span-4 text-sm text-gray-200 truncate">
                    "20岁别再刷手机了，坚持做这几件事..."
                 </div>
                 <div className="col-span-2">
                    <span className="px-2 py-1 bg-purple-500/20 text-purple-400 text-[10px] rounded">视频提取&分析</span>
                 </div>
                 <div className="col-span-3">
                    <span className="text-xs text-emerald-400">处理完成</span>
                 </div>
                 <div className="col-span-2 text-right text-xs text-gray-500">10分钟前</div>
              </div>

               {/* Task 3: Failed */}
              <div className="grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-white/5 transition-colors">
                 <div className="col-span-1">
                    <div className="w-6 h-6 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
                       <AlertCircle className="w-3.5 h-3.5" />
                    </div>
                 </div>
                 <div className="col-span-4 text-sm text-gray-200 truncate">
                    "声音克隆模型训练 - 晓俊"
                 </div>
                 <div className="col-span-2">
                    <span className="px-2 py-1 bg-orange-500/20 text-orange-400 text-[10px] rounded">模型训练</span>
                 </div>
                 <div className="col-span-3">
                    <span className="text-xs text-red-400 truncate w-full block" title="音频质量不足，底噪过大">音频质量不足，底噪过大</span>
                 </div>
                 <div className="col-span-2 text-right text-xs text-gray-500">昨天</div>
              </div>

           </div>
        </div>
      </div>
    </div>
  );
}
