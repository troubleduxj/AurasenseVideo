import { useState } from 'react';
import { HelpCircle, BookOpen, MessageSquare, Video as VideoIcon, ExternalLink } from 'lucide-react';

export default function HelpCenter() {
  return (
    <div className="flex-1 overflow-auto p-6 custom-scrollbar text-white">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
           <div>
             <h1 className="text-2xl font-bold mb-2 flex items-center gap-2"><HelpCircle className="w-6 h-6 text-orange-400" /> 帮助中心</h1>
             <p className="text-gray-400 text-sm">学习如何最大化利用超级IP短视频全链路生成系统。</p>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
           <div className="bg-[#1c1c22] border border-white/5 hover:border-orange-500/30 transition-colors rounded-xl p-6 cursor-pointer group">
              <div className="w-12 h-12 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-400 mb-4 group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">使用手册与最佳实践</h3>
              <p className="text-sm text-gray-500">了解如何配置提示词、优化模型输出，以及打通全链路工作流的官方图文教程。</p>
           </div>

           <div className="bg-[#1c1c22] border border-white/5 hover:border-blue-500/30 transition-colors rounded-xl p-6 cursor-pointer group">
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                <VideoIcon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">视频教程分享</h3>
              <p className="text-sm text-gray-500">从入门到精通，观看由官方制作的视频实操演示，快速从小白到高阶玩家。</p>
           </div>
        </div>

        <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-6">
           <h2 className="text-lg font-bold text-white mb-6">常见问题答疑 (FAQ)</h2>
           <div className="space-y-4">
              {[
                {q: "提取视频文案失败或者提示空白？", a: "部分平台（如小红书、抖音）的分享链接可能会对未登录状态的数据进行阻断，或者遇到验证码风控。请尽量复制视频底部的“原文案”或使用我们的“截图识别”、“音频解析”功能进行备用提取。"},
                {q: "生成视频分镜预览图为何有时候不对？", a: "当前的预览图由免费开放的 Pollinations API 实时生成推断，只代表分镜头文本的“意象预测”。如果需要高质量视频生成，请在后台系统接入具体的商用 I2V 模型服务（如 Runway Gen-3、可灵）。"},
                {q: "我的本地声音无法播放？", a: "请检查浏览器设置是否允许本网站自动播放声音。第一次播放 TTS 时需要用户手动交互。另外在设置中确保选择了一个有效的发音人接口。"}
              ].map((faq, i) => (
                 <div key={i} className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
                    <h4 className="text-sm font-bold text-gray-200 mb-2 flex items-start gap-2">
                       <span className="text-orange-400">Q.</span>
                       {faq.q}
                    </h4>
                    <p className="text-sm text-gray-500 leading-relaxed pl-5">
                       <span className="text-gray-400 font-bold mr-1">A.</span>
                       {faq.a}
                    </p>
                 </div>
              ))}
           </div>
        </div>

        <div className="mt-8 flex justify-center">
           <button className="flex items-center gap-2 px-6 py-3 bg-white/5 hover:bg-white/10 rounded-full text-sm text-gray-300 transition-colors">
              <MessageSquare className="w-4 h-4" /> 加入官方交流社群 <ExternalLink className="w-3 h-3 text-gray-500" />
           </button>
        </div>
      </div>
    </div>
  );
}
