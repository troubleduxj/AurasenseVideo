import { useState, useRef, useEffect } from 'react';
import { Play, Pause, RotateCcw, Sparkles, Copy, Check, X, Smartphone, Type, Settings, FlipHorizontal, Search, Loader2, Video, Home, Volume2, UserSquare, FolderOpen, ListTodo, UserCircle, HelpCircle, Link as LinkIcon, PenTool, CheckCircle2, LayoutTemplate, Share2, ShieldAlert, FileAudio, FileImage } from 'lucide-react';
import { optimizeScript, extractScriptFromUrl, generateVideoScenes, VideoScene, generateVideoTitle, checkForbiddenWords, extractScriptFromImage, extractScriptFromAudio } from './services/gemini';
import { motion, AnimatePresence } from 'motion/react';
import VoiceManager from './components/views/VoiceManager';
import AvatarManager from './components/views/AvatarManager';
import AssetManager from './components/views/AssetManager';
import TaskManager from './components/views/TaskManager';
import AccountManager from './components/views/AccountManager';
import HelpCenter from './components/views/HelpCenter';

export default function App() {
  const [urlInput, setUrlInput] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  
  const [originalScript, setOriginalScript] = useState("不要在20多岁的年纪，每天抱着个手机看别人的人生。每天下班后做这三件事，让你的人生开始开挂。第一件事，坚持读书半小时。哪怕每天只读几页，日积月累拉开的认知差距是你想象不到的。第二件事，每天复盘。做对的总结经验，做错的找出原因，不要在同一个坑里跌倒两次。第三件事，每天运动二十分钟。好的身体是你奋斗的本钱。坚持三个月，你会发现一个全新的自己。");
  const [generatedScript, setGeneratedScript] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  
  // Settings
  const [tone, setTone] = useState("接地气、幽默真诚");
  const [length, setLength] = useState("中等 (约60秒)");
  
  // App State
  const [view, setView] = useState<'dashboard' | 'teleprompter' | 'video'>('dashboard');
  const [videoScenes, setVideoScenes] = useState<VideoScene[]>([]);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  
  // Video settings
  const [videoStyle, setVideoStyle] = useState("cinematic realistic photography, 8k, highly detailed");
  const [videoAspectRatio, setVideoAspectRatio] = useState("9:16");
  
  // Audio & Post-production
  const [bgmTrack, setBgmTrack] = useState("none");
  const [enableSubtitle, setEnableSubtitle] = useState(true);
  const [voiceVolume, setVoiceVolume] = useState(100);
  const [bgmVolume, setBgmVolume] = useState(30);
  const [videoTitle, setVideoTitle] = useState("点击下方按钮自动提取高质量视频标题标签与文案 👉");
  const [isGeneratingTitle, setIsGeneratingTitle] = useState(false);
  
  // Post Check Features
  const [isCheckingForbidden, setIsCheckingForbidden] = useState(false);
  const [forbiddenReport, setForbiddenReport] = useState<string>('');
  const [extractMode, setExtractMode] = useState<'link' | 'audio' | 'image'>('link');

  // Global Settings State
  const [currentMenu, setCurrentMenu] = useState('home');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [llmModel, setLlmModel] = useState(() => localStorage.getItem('llmModel') || 'gemini-3.1-pro-preview');
  const [ttsVoiceURI, setTtsVoiceURI] = useState(() => localStorage.getItem('ttsVoiceURI') || '');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    localStorage.setItem('llmModel', llmModel);
  }, [llmModel]);

  useEffect(() => {
    localStorage.setItem('ttsVoiceURI', ttsVoiceURI);
  }, [ttsVoiceURI]);

  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
      if (!ttsVoiceURI && voices.length > 0) {
        // Try to find a Chinese voice by default
        const defaultZH = voices.find(v => v.lang.includes('zh') || v.lang.includes('cmn')) || voices[0];
        if (defaultZH) setTtsVoiceURI(defaultZH.voiceURI);
      }
    };
    
    // Chrome loads voices asynchronously
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, [ttsVoiceURI]);

  const handleGenerateVideo = async () => {
    if (!generatedScript.trim()) return;
    setIsGeneratingVideo(true);
    try {
      const scenes = await generateVideoScenes(generatedScript, llmModel);
      setVideoScenes(scenes);
      setView('video');
    } catch (err) {
      console.error(err);
      alert("生成视频预览失败，请重试。");
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleGenerateTitle = async () => {
    if (!generatedScript.trim()) return;
    setIsGeneratingTitle(true);
    try {
      const title = await generateVideoTitle(generatedScript, llmModel);
      setVideoTitle(title);
    } catch (err) {
      console.error(err);
      alert("生成标题失败，请重试。");
    } finally {
      setIsGeneratingTitle(false);
    }
  };

  const handleCheckForbidden = async () => {
    if (!generatedScript.trim()) return;
    setIsCheckingForbidden(true);
    try {
      const report = await checkForbiddenWords(generatedScript, llmModel);
      setForbiddenReport(report);
    } catch (err) {
      console.error(err);
      alert("违禁词检测失败，请重试。");
    } finally {
      setIsCheckingForbidden(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScraping(true);
    try {
      let script = "";
      if (extractMode === 'audio' && file.type.startsWith('audio/')) {
        script = await extractScriptFromAudio(file, llmModel);
      } else if (extractMode === 'image' && file.type.startsWith('image/')) {
        script = await extractScriptFromImage(file, llmModel);
      } else {
        alert("文件格式不正确，请上传符合当前模式的文件。");
        return;
      }
      setOriginalScript(script);
    } catch (error) {
      console.error(error);
      alert("提取失败，请检查文件并重试。");
    } finally {
      setIsScraping(false);
      // Reset file input target value if possible
      e.target.value = '';
    }
  };

  const handleScrape = async () => {
    if (!urlInput.trim()) return;
    setIsScraping(true);
    try {
      const script = await extractScriptFromUrl(urlInput, llmModel);
      setOriginalScript(script);
      setUrlInput(""); // clear input after success
    } catch (error) {
      console.error(error);
      alert("抓取失败，这可能是由于由于视频被删除或平台反爬机制导致。请尝试手动复制。");
    } finally {
      setIsScraping(false);
    }
  };

  const handleGenerate = async () => {
    if (!originalScript.trim()) return;
    setIsGenerating(true);
    try {
      const result = await optimizeScript(originalScript, tone, length, llmModel);
      setGeneratedScript(result);
    } catch (error) {
      console.error(error);
      alert("生成失败，请重试或检查 API 配置。");
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(generatedScript);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  if (view === 'teleprompter') {
    return <Teleprompter text={generatedScript} onClose={() => setView('dashboard')} />;
  }

  if (view === 'video') {
    return <VideoPreview scenes={videoScenes} videoStyle={videoStyle} aspectRatio={videoAspectRatio} voiceURI={ttsVoiceURI} onClose={() => setView('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-[#0e0e11] text-gray-300 font-sans flex overflow-hidden selection:bg-purple-500/30">
      
      {/* Sidebar */}
      <aside className="w-56 bg-[#16161a] border-r border-white/5 flex flex-col shrink-0 z-20">
         <div className="h-16 flex items-center px-6 border-b border-white/5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-white font-bold mr-3 shadow-[0_0_15px_rgba(147,51,234,0.4)]">
              <Play className="w-4 h-4 fill-current"/>
            </div>
            <span className="text-white font-bold tracking-wider text-base">超级IP</span>
         </div>
         <nav className="flex-1 py-4 space-y-1 px-3">
            <div onClick={() => setCurrentMenu('home')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors cursor-pointer ${currentMenu === 'home' ? 'bg-gradient-to-r from-purple-600/20 to-transparent text-purple-400 border-l-2 border-purple-500 mb-2' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'}`}>
               <Home className="w-4 h-4" /> 首页
            </div>
            <div onClick={() => setCurrentMenu('voice')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors cursor-pointer ${currentMenu === 'voice' ? 'bg-gradient-to-r from-purple-600/20 to-transparent text-purple-400 border-l-2 border-purple-500 mb-2' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'}`}><Volume2 className="w-4 h-4" /> 声音管理</div>
            <div onClick={() => setCurrentMenu('avatar')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors cursor-pointer ${currentMenu === 'avatar' ? 'bg-gradient-to-r from-purple-600/20 to-transparent text-purple-400 border-l-2 border-purple-500 mb-2' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'}`}><UserSquare className="w-4 h-4" /> 形象管理</div>
            <div onClick={() => setCurrentMenu('asset')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors cursor-pointer ${currentMenu === 'asset' ? 'bg-gradient-to-r from-purple-600/20 to-transparent text-purple-400 border-l-2 border-purple-500 mb-2' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'}`}><FolderOpen className="w-4 h-4" /> 素材管理</div>
            <div onClick={() => setCurrentMenu('task')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors cursor-pointer ${currentMenu === 'task' ? 'bg-gradient-to-r from-purple-600/20 to-transparent text-purple-400 border-l-2 border-purple-500 mb-2' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'}`}><ListTodo className="w-4 h-4" /> 任务中心</div>
            <div onClick={() => setCurrentMenu('account')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors cursor-pointer ${currentMenu === 'account' ? 'bg-gradient-to-r from-purple-600/20 to-transparent text-purple-400 border-l-2 border-purple-500 mb-2' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'}`}><UserCircle className="w-4 h-4" /> 账号管理</div>
            <div onClick={() => setIsSettingsOpen(true)} className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 text-gray-400 hover:text-gray-200 rounded-xl transition-colors cursor-pointer"><Settings className="w-4 h-4" /> 全局设置</div>
            <div onClick={() => setCurrentMenu('help')} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors cursor-pointer ${currentMenu === 'help' ? 'bg-gradient-to-r from-purple-600/20 to-transparent text-purple-400 border-l-2 border-purple-500 mb-2' : 'hover:bg-white/5 text-gray-400 hover:text-gray-200'}`}><HelpCircle className="w-4 h-4" /> 帮助</div>
         </nav>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {currentMenu === 'home' && (
          <>
            {/* Top Navigation */}
            <header className="h-16 flex items-center justify-between px-6 shrink-0 bg-[#16161a] border-b border-white/5">
               <div className="flex items-center gap-1 bg-[#0e0e11] p-1 rounded-full border border-white/5">
                  <button className="px-6 py-1.5 text-sm font-medium rounded-full bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 shadow-[0_0_10px_rgba(79,70,229,0.2)] flex items-center gap-2">
                     <Sparkles className="w-3.5 h-3.5" /> 手动
                  </button>
                  <button className="px-6 py-1.5 text-sm font-medium rounded-full text-gray-400 hover:text-gray-200 hover:bg-white/5 transition-colors">自动</button>
                  <button className="px-6 py-1.5 text-sm font-medium rounded-full text-gray-400 hover:text-gray-200 hover:bg-white/5 transition-colors">后台</button>
               </div>
               
               <div className="flex items-center gap-4">
                  <button className="px-4 py-1.5 text-sm font-medium rounded-full bg-[#1e1e24] text-gray-300 border border-white/10 hover:bg-white/10 transition-colors">
                    清空数据
                  </button>
               </div>
            </header>

            {/* Studio Grid */}
            <div className="flex-1 overflow-auto p-4 custom-scrollbar">
               <div className="flex gap-4 h-full min-w-[1300px]">
               
               {/* Column 1: Scrape & Optimize */}
               <div className="w-[360px] flex flex-col gap-4 shrink-0">
                  {/* Step 1 */}
                  <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-4 flex flex-col h-[400px]">
                     <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                           <div className="w-6 h-6 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center"><LinkIcon className="w-3 h-3" /></div>
                           <h2 className="text-sm font-bold text-white">1. 学习对标</h2>
                        </div>
                     </div>
                     <div className="flex gap-4 border-b border-white/5 pb-2 mb-4 text-xs">
                        <span className="text-white border-b-2 border-indigo-500 pb-2 cursor-pointer">提取文案</span>
                        <span className="text-gray-500 hover:text-gray-300 cursor-pointer">IP大脑</span>
                        <span className="text-gray-500 hover:text-gray-300 cursor-pointer">营销文案</span>
                     </div>

                     <div className="flex gap-2 mb-3">
                        <button onClick={() => setExtractMode('link')} className={`flex-1 py-1.5 rounded text-xs flex items-center justify-center gap-1 transition-colors ${extractMode === 'link' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}><LinkIcon className="w-3 h-3"/> 链接提取</button>
                        <button onClick={() => setExtractMode('audio')} className={`flex-1 py-1.5 rounded text-xs flex items-center justify-center gap-1 transition-colors ${extractMode === 'audio' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}><FileAudio className="w-3 h-3"/> 音频转文</button>
                        <button onClick={() => setExtractMode('image')} className={`flex-1 py-1.5 rounded text-xs flex items-center justify-center gap-1 transition-colors ${extractMode === 'image' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}><FileImage className="w-3 h-3"/> 截图识别</button>
                     </div>
                     
                     <div className="mb-3 relative">
                        {extractMode === 'link' ? (
                           <>
                              <input 
                                 type="text" 
                                 placeholder="请输入视频链接或分享文本自动提取..." 
                                 className="w-full bg-[#0e0e11] border border-white/10 rounded-lg pl-3 pr-24 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500/50"
                                 value={urlInput}
                                 onChange={(e) => setUrlInput(e.target.value)}
                                 onKeyDown={(e) => { if(e.key === 'Enter') handleScrape(); }}
                              />
                              <button 
                                 onClick={handleScrape} 
                                 disabled={isScraping || !urlInput.trim()}
                                 className="absolute right-1 top-1 bottom-1 px-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-md text-xs font-medium hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50"
                              >
                                 {isScraping ? <Loader2 className="w-3 h-3 animate-spin"/> : "提取文案"}
                              </button>
                           </>
                        ) : extractMode === 'audio' ? (
                           <div className="relative w-full">
                              <input 
                                 type="file" 
                                 accept="audio/*"
                                 onChange={handleFileUpload}
                                 className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                                 disabled={isScraping}
                              />
                              <div className="w-full bg-[#0e0e11] border border-white/10 border-dashed rounded-lg py-3 flex flex-col items-center justify-center gap-2 text-xs text-gray-400 group hover:border-indigo-500/50 transition-colors">
                                 {isScraping ? <Loader2 className="w-4 h-4 animate-spin text-indigo-400"/> : <FileAudio className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />}
                                 <span>{isScraping ? "音频解析中，请稍候..." : "点击上传音频文件 (.mp3, .wav)"}</span>
                              </div>
                           </div>
                        ) : (
                           <div className="relative w-full">
                              <input 
                                 type="file" 
                                 accept="image/*"
                                 onChange={handleFileUpload}
                                 className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                                 disabled={isScraping}
                              />
                              <div className="w-full bg-[#0e0e11] border border-white/10 border-dashed rounded-lg py-3 flex flex-col items-center justify-center gap-2 text-xs text-gray-400 group hover:border-indigo-500/50 transition-colors">
                                 {isScraping ? <Loader2 className="w-4 h-4 animate-spin text-indigo-400"/> : <FileImage className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />}
                                 <span>{isScraping ? "图片识别中，请稍候..." : "点击上传单张或多张截图"}</span>
                              </div>
                           </div>
                        )}
                     </div>
                     
                     <div className="text-xs text-gray-500 mb-2">原文案</div>
                     <textarea 
                        className="flex-1 w-full bg-[#0e0e11] border border-white/10 rounded-lg p-3 text-xs text-gray-300 resize-none focus:outline-none focus:border-white/20 custom-scrollbar"
                        placeholder="提取的文案将显示在这里..."
                        value={originalScript}
                        onChange={e => setOriginalScript(e.target.value)}
                     />
                  </div>

                  {/* Step 2 */}
                  <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-4 flex flex-col flex-1 min-h-[300px]">
                     <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                           <div className="w-6 h-6 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center"><PenTool className="w-3 h-3" /></div>
                           <h2 className="text-sm font-bold text-white">2. 改写文案</h2>
                        </div>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-3 mb-4">
                        <div>
                           <label className="text-[10px] text-gray-500 mb-1 block">写作提示词模板</label>
                           <select className="w-full bg-[#0e0e11] border border-white/10 rounded-lg px-2 py-2 text-xs focus:outline-none custom-select" value={tone} onChange={e => setTone(e.target.value)}>
                              <option value="接地气、幽默真诚">默认文案写作风格</option>
                              <option value="专业权威、干货满满">专业权威干货分享</option>
                              <option value="悬念反转、引人入胜">悬念反转引人入胜</option>
                           </select>
                        </div>
                        <div>
                           <label className="text-[10px] text-gray-500 mb-1 block">字数限制</label>
                           <select className="w-full bg-[#0e0e11] border border-white/10 rounded-lg px-2 py-2 text-xs focus:outline-none custom-select" value={length} onChange={e => setLength(e.target.value)}>
                              <option value="超短平快 (约30秒以内)">短平快 (30秒内)</option>
                              <option value="中等篇幅 (约1分钟左右)">中等篇幅 (约60秒)</option>
                              <option value="知识长播 (1分半以上)">长视频 (1.5分钟+)</option>
                           </select>
                        </div>
                     </div>

                     <div className="flex gap-2 mb-4">
                        <button 
                           onClick={handleGenerate}
                           disabled={isGenerating || !originalScript.trim()}
                           className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg py-2.5 text-xs font-bold hover:shadow-[0_0_15px_rgba(147,51,234,0.4)] disabled:opacity-50 transition-all flex items-center justify-center gap-1"
                        >
                           {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <PenTool className="w-3 h-3" />}
                           改写文案
                        </button>
                        <button 
                           onClick={handleCheckForbidden}
                           disabled={isCheckingForbidden || !generatedScript.trim()}
                           className="flex-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg py-2.5 text-xs font-bold hover:bg-red-500/20 disabled:opacity-50 transition-colors flex items-center justify-center gap-1"
                        >
                           {isCheckingForbidden ? <Loader2 className="w-3 h-3 animate-spin" /> : <ShieldAlert className="w-3 h-3" />} 
                           违禁词检测
                        </button>
                     </div>

                     <div className="text-xs text-gray-500 mb-2 flex justify-between">
                        <span>改写内容</span>
                        {generatedScript && (
                           <button onClick={copyToClipboard} className="text-purple-400 hover:text-purple-300 flex items-center gap-1">
                              {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} {isCopied ? '已复制' : '复制'}
                           </button>
                        )}
                     </div>
                     <textarea 
                        className="flex-1 w-full bg-[#0e0e11] border border-purple-500/20 rounded-lg p-3 text-xs text-gray-200 resize-none focus:outline-none focus:border-purple-500/50 custom-scrollbar shadow-[inset_0_0_10px_rgba(147,51,234,0.05)]"
                        placeholder="改写后的专属文案将显示在这里..."
                        value={generatedScript}
                        onChange={e => setGeneratedScript(e.target.value)}
                     />
                  </div>
               </div>

               {/* Column 2: Voice & Avatar */}
               <div className="w-[340px] flex flex-col gap-4 shrink-0">
                  {/* Step 3 */}
                  <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-4 flex flex-col h-[320px]">
                     <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                           <div className="w-6 h-6 rounded bg-indigo-500/20 text-indigo-400 flex items-center justify-center"><Volume2 className="w-3 h-3" /></div>
                           <h2 className="text-sm font-bold text-white">3. 声音生成</h2>
                        </div>
                        <span className="text-[10px] text-purple-400 cursor-pointer">上传声音</span>
                     </div>
                     
                     <div className="mb-4">
                        <label className="text-[10px] text-gray-500 mb-1 block">选择声音</label>
                        <div className="flex gap-2">
                           <select className="flex-1 bg-[#0e0e11] border border-white/10 rounded-lg px-2 py-2 text-xs focus:outline-none custom-select" value={ttsVoiceURI} onChange={e => setTtsVoiceURI(e.target.value)}>
                              {availableVoices.length === 0 && <option>载入中...</option>}
                              {availableVoices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
                           </select>
                           <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-white/10 bg-[#0e0e11] hover:bg-white/5"><Play className="w-3 h-3" /></button>
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                           <label className="text-[10px] text-gray-500 mb-1 block">语速</label>
                           <input type="range" className="w-full accent-indigo-500" />
                        </div>
                        <div>
                           <label className="text-[10px] text-gray-500 mb-1 block">情绪类型</label>
                           <select className="w-full bg-[#0e0e11] border border-white/10 rounded-lg px-2 py-1.5 text-xs focus:outline-none custom-select">
                              <option>自然平稳 (默认)</option>
                           </select>
                        </div>
                     </div>

                     <button className="w-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/20 rounded-lg py-2.5 text-xs font-bold transition-all mb-4 flex items-center justify-center gap-1">
                        <Volume2 className="w-3 h-3" /> 合成预览音频
                     </button>

                     <div className="text-[10px] text-gray-500 mb-1">合成结果</div>
                     <div className="flex-1 bg-[#0e0e11] border border-dashed border-white/10 rounded-lg flex flex-col items-center justify-center text-gray-500 gap-2">
                        <Volume2 className="w-6 h-6 opacity-40" />
                        <span className="text-xs">合成的音频将在这里显示</span>
                     </div>
                  </div>

                  {/* Step 4 */}
                  <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-4 flex flex-col flex-1 min-h-[380px]">
                     <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                           <div className="w-6 h-6 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center"><UserSquare className="w-3 h-3" /></div>
                           <h2 className="text-sm font-bold text-white">4. 视频视觉</h2>
                        </div>
                        <span className="text-[10px] text-purple-400 cursor-pointer">配置资源</span>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-3 mb-4">
                        <div>
                           <label className="text-[10px] text-gray-500 mb-1 block">生成模型风格 (<span className="text-purple-400">实验</span>)</label>
                           <select className="w-full bg-[#0e0e11] border border-white/10 rounded-lg px-2 py-2 text-xs focus:outline-none custom-select" value={videoStyle} onChange={e => setVideoStyle(e.target.value)}>
                              <option value="cinematic realistic photography, 8k, highly detailed">电影实拍镜头</option>
                              <option value="high quality anime style, Studio Ghibli, masterpiece">二次元动画</option>
                              <option value="3D Pixar style, cute, octane render, vivid colors">3D IP模型</option>
                           </select>
                        </div>
                        <div>
                           <label className="text-[10px] text-gray-500 mb-1 block">视频画幅比例</label>
                           <select className="w-full bg-[#0e0e11] border border-white/10 rounded-lg px-2 py-2 text-xs focus:outline-none custom-select" value={videoAspectRatio} onChange={e => setVideoAspectRatio(e.target.value)}>
                              <option value="9:16">9:16 (竖屏)</option>
                              <option value="16:9">16:9 (横屏)</option>
                           </select>
                        </div>
                     </div>
                     
                     <button 
                        onClick={handleGenerateVideo}
                        disabled={isGeneratingVideo || !generatedScript}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-lg py-2.5 text-xs font-bold transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)] disabled:opacity-50 flex items-center justify-center gap-2 mb-4"
                     >
                        {isGeneratingVideo ? <Loader2 className="w-3 h-3 animate-spin"/> : <Sparkles className="w-3 h-3"/>}
                        {isGeneratingVideo ? "AI 分镜解析并生成中..." : "生成配套分镜视频"}
                     </button>

                     <div className="text-[10px] text-gray-500 mb-1">分镜结果日志</div>
                     <div className="flex-1 bg-[#0e0e11] border border-dashed border-white/10 rounded-lg p-3 text-gray-500 custom-scrollbar overflow-y-auto relative">
                        {videoScenes.length > 0 ? (
                           <div className="space-y-3 text-xs">
                              {videoScenes.map((scene, i) => (
                                 <div key={i} className="flex gap-2 text-left">
                                    <span className="text-purple-400 font-mono">[{i+1}]</span>
                                    <span className="text-gray-300">{scene.text.substring(0, 30)}...</span>
                                 </div>
                              ))}
                           </div>
                        ) : (
                           <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                              <Video className="w-6 h-6 opacity-40" />
                              <span className="text-xs">点击上方按钮通过 AI 配置并生成场景</span>
                           </div>
                        )}
                     </div>
                  </div>
               </div>

               {/* Column 3: Assembly & Output */}
               <div className="flex-1 flex flex-col gap-4 min-w-[500px]">
                  
                  {/* Step 5 */}
                  <div className="bg-[#1c1c22] border border-white/5 rounded-xl flex flex-row overflow-hidden flex-1 h-[450px]">
                     {/* Settings Panel */}
                     <div className="w-[320px] p-4 flex flex-col border-r border-white/5">
                        <div className="flex items-center gap-2 mb-6">
                           <div className="w-6 h-6 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold">A</div>
                           <h2 className="text-sm font-bold text-white">5. 最终成片预览</h2>
                        </div>
                        
                        <div className="mb-4">
                           <div className="flex items-center justify-between mb-2">
                              <label className="text-[10px] text-gray-500">自动智能字幕</label>
                              <button onClick={() => setEnableSubtitle(!enableSubtitle)} className={`w-8 h-4 rounded-full transition-colors relative ${enableSubtitle ? 'bg-indigo-600' : 'bg-gray-600'}`}>
                                 <div className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-all ${enableSubtitle ? 'left-4.5' : 'left-0.5'}`} style={{left: enableSubtitle ? '18px' : '2px'}}></div>
                              </button>
                           </div>
                           <label className="text-[10px] text-gray-500 mb-1 block mt-3">BGM 音乐选择</label>
                           <select className="w-full bg-[#0e0e11] border border-white/10 rounded-lg px-2 py-2 text-xs text-gray-300 focus:outline-none custom-select" value={bgmTrack} onChange={e => setBgmTrack(e.target.value)}>
                              <option value="none">无背景乐</option>
                              <option value="inspiring">🚀 激昂励志 (Inspiring)</option>
                              <option value="lofi">☕ 轻松舒缓 (Lo-Fi)</option>
                              <option value="epic">⚔️ 史诗大气 (Epic)</option>
                              <option value="funny">🤪 搞怪幽默 (Funny)</option>
                           </select>
                        </div>

                        <div className="mb-6 space-y-4">
                           <div>
                              <div className="flex justify-between text-[10px] text-gray-500 mb-1.5">
                                 <span>人声音量</span>
                                 <span className="text-white">{voiceVolume}%</span>
                              </div>
                              <input type="range" className="w-full accent-purple-500" value={voiceVolume} onChange={e => setVoiceVolume(parseInt(e.target.value))} />
                           </div>
                           <div>
                              <div className="flex justify-between text-[10px] text-gray-500 mb-1.5">
                                 <span>BGM音量</span>
                                 <span className="text-white">{bgmVolume}%</span>
                              </div>
                              <input type="range" className="w-full accent-purple-500" value={bgmVolume} onChange={e => setBgmVolume(parseInt(e.target.value))} />
                           </div>
                        </div>
                        
                        <div className="mt-auto space-y-3">
                           <button 
                              onClick={() => setView('teleprompter')}
                              className="w-full bg-[#0e0e11] border border-white/10 hover:bg-white/5 text-gray-300 rounded-lg py-2.5 text-xs font-bold transition-all flex items-center justify-center gap-2"
                           >
                              <Type className="w-3 h-3" /> 使用大屏提词器录制
                           </button>

                           <button 
                              onClick={() => {
                                 if(videoScenes.length > 0) setView('video');
                                 else alert("请先在步骤4中生成视频分镜！");
                              }}
                              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg py-3 text-xs font-bold hover:shadow-[0_0_15px_rgba(147,51,234,0.4)] transition-all flex items-center justify-center gap-2"
                           >
                              <Play className="w-4 h-4 fill-current" /> 全屏播放合成视频
                           </button>
                        </div>
                     </div>
                     
                     {/* Video Player Placeholder */}
                     <div className="flex-1 bg-[#0a0a0c] p-6 flex flex-col relative overflow-hidden group">
                        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, rgba(147,51,234,0.05) 0%, transparent 60%)' }}></div>
                        <div className="flex justify-between mb-2">
                           <span className="text-xs text-gray-500 font-medium tracking-wide">视频预览窗口</span>
                           <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded border border-purple-500/30">1080P PRO</span>
                        </div>
                        <div className="flex-1 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center gap-4 relative overflow-hidden group-hover:border-purple-500/30 transition-colors">
                           {videoScenes.length > 0 ? (
                              <>
                                 <img src={`https://image.pollinations.ai/prompt/${encodeURIComponent(videoScenes[0].imagePrompt)}?width=720&height=1280&nologo=true&seed=42`} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="" />
                                 <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div>
                                 <button onClick={() => setView('video')} className="w-16 h-16 bg-white/10 backdrop-blur border border-white/20 rounded-full flex items-center justify-center hover:bg-white/20 hover:scale-105 transition-all z-10 shadow-[0_0_30px_rgba(147,51,234,0.3)]">
                                    <Play className="w-6 h-6 text-white pl-1 fill-current" />
                                 </button>
                                 <p className="z-10 text-white/70 text-xs font-medium">点击播放器预览AI序列集</p>
                              </>
                           ) : (
                              <>
                                 <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center">
                                    <Video className="w-5 h-5 text-gray-600" />
                                 </div>
                                 <p className="text-xs text-gray-500">暂无预览视频<br/>生成视频后将在此处显示预览</p>
                              </>
                           )}
                        </div>
                     </div>
                  </div>

                  {/* Steps 6 & 7 */}
                  <div className="flex gap-4 h-[200px]">
                     {/* Step 6 */}
                     <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-4 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-4">
                           <div className="w-6 h-6 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center"><LayoutTemplate className="w-3 h-3" /></div>
                           <h2 className="text-sm font-bold text-white">6. 营销内容包装</h2>
                        </div>
                        <div className="space-y-3 flex-1 text-xs">
                           <div>
                              <label className="text-[10px] text-gray-500 mb-1 block">自动生成的吸睛标题</label>
                              <div className="flex border border-white/10 rounded-lg overflow-hidden bg-[#0e0e11]">
                                 <input type="text" value={videoTitle} onChange={e => setVideoTitle(e.target.value)} className="flex-1 bg-transparent px-3 py-2 outline-none text-gray-300" />
                                 <button onClick={handleGenerateTitle} disabled={isGeneratingTitle || !generatedScript} className="px-3 bg-white/5 hover:bg-white/10 text-purple-400 font-medium whitespace-nowrap min-w-[60px] flex items-center justify-center disabled:opacity-50">
                                    {isGeneratingTitle ? <Loader2 className="w-3 h-3 animate-spin" /> : "换一个"}
                                 </button>
                              </div>
                           </div>
                           <div>
                              <label className="text-[10px] text-gray-500 mb-1 block">封面样式</label>
                              <select className="w-full bg-[#0e0e11] border border-white/10 rounded-lg px-2 py-2 focus:outline-none custom-select text-gray-300">
                                 <option>高赞大字版 (默认)</option>
                              </select>
                           </div>
                        </div>
                     </div>

                     {/* Step 7 */}
                     <div className="bg-[#1c1c22] border border-white/5 rounded-xl p-4 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-4">
                           <div className="w-6 h-6 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center"><Share2 className="w-3 h-3" /></div>
                           <h2 className="text-sm font-bold text-white">7. 矩阵分发</h2>
                        </div>
                        <div className="space-y-3 flex-1 text-xs">
                           <div>
                              <label className="text-[10px] text-gray-500 mb-1 block">分发平台账号</label>
                              <div className="flex gap-2">
                                 <div className="w-8 h-8 rounded-full bg-white/10"></div>
                                 <div className="w-8 h-8 rounded-full bg-white/10"></div>
                                 <div className="w-8 h-8 rounded-full border border-dashed border-white/30 flex items-center justify-center pr-0.5 text-gray-400 font-bold">+</div>
                              </div>
                           </div>
                           <button className="w-full bg-[#0e0e11] border border-purple-500/30 text-purple-400 hover:bg-purple-500/10 rounded-lg py-3 font-bold transition-all mt-2">
                              一键发布到所有平台
                           </button>
                        </div>
                     </div>
                  </div>
               </div>

           </div>
        </div>
        </>
        )}
        
        {currentMenu === 'voice' && <VoiceManager />}
        {currentMenu === 'avatar' && <AvatarManager />}
        {currentMenu === 'asset' && <AssetManager />}
        {currentMenu === 'task' && <TaskManager />}
        {currentMenu === 'account' && <AccountManager />}
        {currentMenu === 'help' && <HelpCenter />}
        
      </main>

      {/* Settings Modal Extracted ... */}
      <AnimatePresence>
        {isSettingsOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#1c1c22] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="flex items-center justify-between p-5 border-b border-white/5">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Settings className="w-4 h-4 text-purple-400" />
                  系统级模型配置
                </h3>
                <button onClick={() => setIsSettingsOpen(false)} className="text-gray-500 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                <div>
                   <label className="text-xs font-bold text-gray-400 mb-2 block">生成大模型 (LLM Core)</label>
                   <select 
                     value={llmModel} 
                     onChange={e => setLlmModel(e.target.value)} 
                     className="w-full bg-[#0e0e11] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500/50"
                   >
                     <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro Preview (推荐，能力最强)</option>
                     <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                     <option value="gemini-2.5-flash">Gemini 2.5 Flash (速度极速)</option>
                   </select>
                </div>
                <div>
                   <label className="text-xs font-bold text-gray-400 mb-2 block">本地配音引擎 (TTS Engine)</label>
                   <select 
                     value={ttsVoiceURI} 
                     onChange={e => setTtsVoiceURI(e.target.value)} 
                     className="w-full bg-[#0e0e11] border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500/50"
                   >
                     {availableVoices.length === 0 && <option value="">载入中...</option>}
                     {availableVoices.map((voice) => (
                       <option key={voice.voiceURI} value={voice.voiceURI}>
                         {voice.name} ({voice.lang})
                       </option>
                     ))}
                   </select>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Forbidden Words Report Modal */}
      <AnimatePresence>
        {forbiddenReport && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#1c1c22] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col p-6"
            >
               <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
                 <ShieldAlert className="w-5 h-5 text-red-500"/>
                 违禁词检测报告
               </h3>
               <div className="text-sm text-gray-300 leading-relaxed max-h-96 overflow-y-auto custom-scrollbar mb-6 p-4 bg-[#0e0e11] rounded-xl border border-white/5 markdown-body">
                  {forbiddenReport.split('\n').map((line, i) => (
                    <p key={i} className="mb-2 min-h-[1em]">{line}</p>
                  ))}
               </div>
               <button 
                  onClick={() => setForbiddenReport('')} 
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-sm font-bold shadow-[0_0_15px_rgba(147,51,234,0.4)]"
               >
                  我已知晓，关闭检测报告
               </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
        .custom-select { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23666' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 8px center; background-size: 14px; padding-right: 28px; }
      `}</style>
    </div>
  );
}

// Sub-component for Teleprompter feature
function Teleprompter({ text, onClose }: { text: string; onClose: () => void }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(2); // pixels per frame, roughly
  const [fontSize, setFontSize] = useState(72);
  const [isMirrored, setIsMirrored] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const playStateRef = useRef({ isPlaying: false, speed: 2, offset: 0 });

  // Sync refs so requestAnimationFrame has latest values
  useEffect(() => {
    playStateRef.current.isPlaying = isPlaying;
    playStateRef.current.speed = speed;
  }, [isPlaying, speed]);

  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (time: number) => {
      const dt = time - lastTime;
      lastTime = time;

      if (playStateRef.current.isPlaying && contentRef.current) {
        // dt based smooth scrolling
        const currentOffset = playStateRef.current.offset;
        // speed setting: e.g. speed=2 means 20 pixels per second ~ or tuned.
        // let's say base speed is 50px/sec at speed=1
        const deltaScroll = (dt / 1000) * (30 * playStateRef.current.speed); 
        playStateRef.current.offset = currentOffset + deltaScroll;
        
        contentRef.current.scrollTop = playStateRef.current.offset;
      }
      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  const handleScroll = () => {
    if (contentRef.current && !playStateRef.current.isPlaying) {
      // Manual scroll updates offset so resuming starts from new position
      playStateRef.current.offset = contentRef.current.scrollTop;
    }
  };

  const reset = () => {
    setIsPlaying(false);
    playStateRef.current.offset = 0;
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;
    }
  };

  return (
    <div className="fixed inset-0 bg-[#0A0A0A] text-white z-50 flex flex-col font-sans">
      {/* Top Header - Controls */}
      <header className="flex-none p-4 md:p-6 flex items-center justify-between border-b border-white/10 glass-ui">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <div className="text-sm font-medium tracking-widest text-white/50 uppercase">提词器模式</div>
        </div>

        <div className="flex items-center gap-3 bg-white/5  rounded-full px-4 py-2 border border-white/10">
          <div className="flex items-center gap-3">
             <Type className="w-4 h-4 text-white/50" />
             <input 
               type="range" 
               min="40" 
               max="120" 
               value={fontSize} 
               onChange={(e) => setFontSize(Number(e.target.value))}
               className="w-24 accent-indigo-500"
             />
          </div>
          <div className="w-px h-6 bg-white/10 mx-2"></div>
          <div className="flex items-center gap-3">
             <Settings className="w-4 h-4 text-white/50" />
             <span className="text-xs text-white/70 w-8">速度 x{speed}</span>
             <input 
               type="range" 
               min="0.5" 
               max="5"
               step="0.5" 
               value={speed} 
               onChange={(e) => setSpeed(Number(e.target.value))}
               className="w-24 accent-indigo-500"
             />
          </div>
          <div className="w-px h-6 bg-white/10 mx-2"></div>
          <button 
             onClick={() => setIsMirrored(!isMirrored)}
             className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${isMirrored ? 'bg-indigo-500 text-white' : 'text-white/70 hover:bg-white/10'}`}
          >
            <FlipHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">镜像</span>
          </button>
        </div>
      </header>

      {/* Main scrolling area */}
      <main 
        ref={contentRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-8 md:px-24 focus:outline-none relative scroll-smooth scrollbar-hide"
      >
        {/* Padding to allow text to start lower */}
        <div className="h-[40vh]"></div>
        
        <div 
          className="mx-auto max-w-4xl text-center font-bold tracking-tight leading-relaxed whitespace-pre-wrap transition-all transform origin-top"
          style={{ 
            fontSize: `${fontSize}px`,
            transform: isMirrored ? 'scaleX(-1)' : 'none'
          }}
        >
          {text}
        </div>

        {/* Padding to allow text to scroll completely off screen */}
        <div className="h-[80vh]"></div>
        
        {/* Reading Centerline */}
        <div className="absolute top-[40vh] left-0 right-0 h-32 pointer-events-none flex items-center">
             <div className="w-16 h-1 bg-gradient-to-r from-red-500 to-transparent"></div>
             <div className="flex-1"></div>
             <div className="w-16 h-1 bg-gradient-to-l from-red-500 to-transparent"></div>
        </div>
      </main>

      {/* Bottom Transport Controls */}
      <footer className="flex-none p-8 flex items-center justify-center gap-6 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-4 bg-white/10 backdrop-blur-xl border border-white/10 p-3 rounded-full shadow-2xl">
          <button 
            onClick={reset}
            className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-white/10 text-white/80 transition-colors"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
          
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-16 h-16 flex items-center justify-center rounded-full bg-white text-black hover:scale-105 active:scale-95 transition-all"
          >
            {isPlaying ? <Pause className="w-8 h-8" fill="currentColor" /> : <Play className="w-8 h-8 pl-1" fill="currentColor" />}
          </button>
        </div>
      </footer>
      
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
        .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}

// Sub-component for AI Video Preview feature
function VideoPreview({ scenes, videoStyle, aspectRatio, voiceURI, onClose }: { scenes: VideoScene[]; videoStyle: string; aspectRatio: string; voiceURI: string; onClose: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  let imgWidth = 720;
  let imgHeight = 1280;
  let containerClasses = "md:w-[400px] md:h-[800px]";
  
  if (aspectRatio === "16:9") {
    imgWidth = 1280;
    imgHeight = 720;
    containerClasses = "md:w-[800px] md:h-[450px]";
  } else if (aspectRatio === "1:1") {
    imgWidth = 1024;
    imgHeight = 1024;
    containerClasses = "md:w-[600px] md:h-[600px]";
  }

  const playSequence = async (startIndex: number) => {
    if (!window.speechSynthesis) {
      alert("您的浏览器不支持语音合成功能");
      return;
    }
    window.speechSynthesis.cancel();

    let current = startIndex;
    setCurrentIndex(current);
    setIsPlaying(true);
    setHasStarted(true);

    const speakNext = () => {
      if (current >= scenes.length) {
        setIsPlaying(false);
        return;
      }
      
      setCurrentIndex(current);
      const utterance = new SpeechSynthesisUtterance(scenes[current].text);
      utterance.lang = "zh-CN";
      utterance.rate = 1.1;
      
      if (voiceURI) {
        const voices = window.speechSynthesis.getVoices();
        const selectedVoice = voices.find(v => v.voiceURI === voiceURI);
        if (selectedVoice) {
          utterance.voice = selectedVoice;
        }
      }
      
      utterance.onend = () => {
        current++;
        speakNext();
      };
      
      utterance.onerror = (e) => {
         console.error('Speech synthesis errored', e);
         setIsPlaying(false);
      }

      window.speechSynthesis.speak(utterance);
    };

    speakNext();
  };

  const togglePlay = () => {
    if (isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
    } else {
      if (!hasStarted) {
        playSequence(0);
      } else {
        window.speechSynthesis.resume();
        setIsPlaying(true);
      }
    }
  };

  if (!scenes || scenes.length === 0) {
    return (
       <div className="fixed inset-0 bg-[#0A0A0A] z-50 flex items-center justify-center p-4">
         <div className="text-white">未找到场景数据，请重试。</div>
         <button onClick={onClose} className="absolute top-6 right-6 p-3 bg-white/10 rounded-full text-white hover:bg-white/20">
           <X className="w-6 h-6" />
         </button>
       </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#0A0A0A] z-50 flex items-center justify-center p-0 md:p-4">
      {/* Container simulating a screen */}
      <div className={`w-full h-full ${containerClasses} bg-black md:rounded-[40px] overflow-hidden relative md:border-[8px] border-slate-800 shadow-2xl flex flex-col transition-all duration-300`}>
         
         {/* Background Image Layer */}
         <div className="absolute inset-0 bg-slate-900">
           {scenes.map((scene, idx) => {
              if (idx > currentIndex + 1) return null;
              const fullPrompt = `${scene.imagePrompt}, ${videoStyle}`;
              return (
                 <img 
                    key={idx}
                    src={`https://image.pollinations.ai/prompt/${encodeURIComponent(fullPrompt)}?width=${imgWidth}&height=${imgHeight}&nologo=true&seed=42`}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${idx === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
                    alt="Scene visual"
                 />
              )
           })}
         </div>

         {/* Gradient Overlay for Text */}
         <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent z-20 pointer-events-none"></div>

         <div className="relative z-30 flex-1 flex flex-col">
           {/* Progress bar */}
           <div className="pt-12 md:pt-6 px-4 flex gap-1">
               {scenes.map((_, idx) => (
                  <div key={idx} className={`h-1 flex-1 rounded-full ${idx === currentIndex ? 'bg-white' : idx < currentIndex ? 'bg-white/50' : 'bg-white/20'}`}></div>
               ))}
           </div>
  
           {/* ControlsOverlay */}
           {(!isPlaying) && (
              <div className="flex-1 flex items-center justify-center backdrop-blur-sm bg-black/20" onClick={togglePlay}>
                  <button className="w-20 h-20 bg-white/20 backdrop-blur rounded-full flex items-center justify-center hover:bg-white/30 transition-all text-white">
                     <Play className="w-10 h-10 pl-2" fill="currentColor"/>
                  </button>
              </div>
           )}
           {(isPlaying) && (
              <div className="flex-1" onClick={togglePlay}></div>
           )}

           {/* Script Text */}
           <div className="pb-12 px-6 text-center shrink-0 min-h-[120px] flex items-end justify-center">
              <p className="text-white text-xl md:text-2xl font-bold tracking-wide drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-500" key={currentIndex}>
                {scenes[currentIndex].text}
              </p>
           </div>
         </div>
      </div>

      <button onClick={() => { window.speechSynthesis.cancel(); onClose(); }} className="absolute top-6 right-6 p-3 bg-white/10 rounded-full text-white hover:bg-white/20 z-50">
         <X className="w-6 h-6" />
      </button>
    </div>
  );
}
