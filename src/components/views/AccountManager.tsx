import { useState } from 'react';
import { UserCircle, Key, CreditCard, Shield, Zap, CheckCircle2 } from 'lucide-react';

export default function AccountManager() {
  return (
    <div className="flex-1 overflow-auto p-6 custom-scrollbar text-white">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
           <div>
             <h1 className="text-2xl font-bold mb-2 flex items-center gap-2"><UserCircle className="w-6 h-6 text-fuchsia-400" /> 账号管理</h1>
             <p className="text-gray-400 text-sm">管理您的个人资料、API配额和订阅状态。</p>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="md:col-span-2 space-y-6">
               <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-6">
                 <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><UserCircle className="w-5 h-5 text-gray-500" /> 个人信息</h2>
                 <div className="flex items-center gap-6 mb-6">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-2xl font-bold">
                       DX
                    </div>
                    <div>
                       <div className="text-xl font-bold mb-1">duxiaojun1983@gmail.com</div>
                       <div className="text-sm text-gray-400 mb-2">超级IP版 尊贵会员</div>
                       <div className="flex items-center gap-1 text-xs text-emerald-400"><CheckCircle2 className="w-3.5 h-3.5"/> 邮箱已通过验证</div>
                    </div>
                 </div>
                 <div className="flex justify-end gap-3 border-t border-white/5 pt-4">
                    <button className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-gray-300">修改密码</button>
                    <button className="px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/10 rounded-lg text-sm text-white">更新资料</button>
                 </div>
               </div>

               <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-6">
                 <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><Key className="w-5 h-5 text-gray-500" /> API 与外部集成配置</h2>
                 <p className="text-sm text-gray-400 mb-4">为了使用完整的 AI 功能（如 Gemini 提取或私有大模型），您可以配置自己的 API Keys，配置仅保存在本地。</p>
                 
                 <div className="space-y-4">
                    <div>
                       <label className="text-xs text-gray-500 mb-1 block">自定义大语言模型 API Base URL</label>
                       <input type="text" placeholder="https://api.openai.com/v1" className="w-full bg-[#0e0e11] border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-fuchsia-500/50" />
                    </div>
                    <div>
                       <label className="text-xs text-gray-500 mb-1 block">API Key</label>
                       <div className="relative">
                         <input type="password" placeholder="sk-..." className="w-full bg-[#0e0e11] border border-white/10 rounded-lg pl-3 pr-20 py-2.5 text-sm text-white focus:outline-none focus:border-fuchsia-500/50" />
                         <button className="absolute right-2 top-1.5 bottom-1.5 px-3 bg-white/5 hover:bg-white/10 text-xs text-gray-300 rounded">验证并保存</button>
                       </div>
                    </div>
                 </div>
               </div>
           </div>

           <div className="space-y-6">
              <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-6 relative overflow-hidden">
                 <div className="absolute -right-4 -top-4 w-24 h-24 bg-fuchsia-500/20 blur-2xl rounded-full"></div>
                 <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2 relative z-10"><Zap className="w-5 h-5 text-fuchsia-400" /> 配额使用情况</h2>
                 
                 <div className="space-y-6 mt-6 relative z-10">
                    <div>
                       <div className="flex justify-between items-center text-sm mb-2">
                         <span className="text-gray-400">视频渲染时长</span>
                         <span className="text-white">120 / 300 分钟</span>
                       </div>
                       <div className="h-1.5 bg-black rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-purple-500 to-fuchsia-500 w-[40%]"></div>
                       </div>
                    </div>
                    <div>
                       <div className="flex justify-between items-center text-sm mb-2">
                         <span className="text-gray-400">AI 音频生成时长</span>
                         <span className="text-white">450 / 1000 分钟</span>
                       </div>
                       <div className="h-1.5 bg-black rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-blue-500 to-teal-500 w-[45%]"></div>
                       </div>
                    </div>
                 </div>

                 <button className="w-full py-2.5 mt-8 bg-gradient-to-r from-fuchsia-600 to-purple-600 rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(217,70,239,0.3)]">升级计划</button>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
