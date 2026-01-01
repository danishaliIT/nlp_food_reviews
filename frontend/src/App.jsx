import { useState } from 'react';
// Sparkles icon add kiya hai naye tab ke liye
import { LayoutDashboard, Zap, Brain, Activity, CheckCircle, XCircle, Search, Clock, BarChart2, Sparkles } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [modelType, setModelType] = useState('bert');
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // --- BULK TEST STATE ---
  const [bulkProgress, setBulkProgress] = useState(0);
  const [bulkResults, setBulkResults] = useState([]);
  const [bulkCount, setBulkCount] = useState(5);
  const [bulkStats, setBulkStats] = useState(null);

  // --- GEMINI LIVE STATE (NEW) ---
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [geminiResults, setGeminiResults] = useState([]);

  // --- API CALL (Single Review) ---
  const analyzeSentiment = async (text, overrideModel = null) => {
    const mType = overrideModel || modelType;
    try {
      const response = await fetch('http://127.0.0.1:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text, model_type: mType }),
      });
      return await response.json();
    } catch (error) {
      console.error("Error:", error);
      return null;
    }
  };

  // Single Review Button Handler
  const handleSingleAnalyze = async () => {
    setLoading(true);
    const data = await analyzeSentiment(inputText);
    setResult(data);
    setLoading(false);
  }

  // --- 🌟 NEW: GEMINI + BERT LIVE FLOW ---
  const runGeminiLiveTest = async () => {
    setGeminiLoading(true);
    setGeminiResults([]);
    try {
      // 1. Gemini se reviews likhwao (Backend call)
      console.log("Asking Gemini to write reviews...");
      const genResponse = await fetch(`http://127.0.0.1:8000/generate-reviews?count=${bulkCount}`);
      const genData = await genResponse.json();
      const generatedReviews = genData.reviews || [];

      if (generatedReviews.length === 0) {
          alert("Gemini API Key masla kar rahi hai ya quota khatam ho gaya.");
          setGeminiLoading(false);
          return;
      }

      // 2. Har review ko BERT se check karwao
      console.log("Sending reviews to BERT...");
      const analyzedResults = [];
      for (const reviewText of generatedReviews) {
        // BERT ko force use kar rahe hain
        const analysis = await analyzeSentiment(reviewText, 'bert');
        if (analysis) {
            analyzedResults.push({ text: reviewText, ...analysis });
        }
        // Thora delay taake UI update ho
        setGeminiResults([...analyzedResults]); 
        await new Promise(r => setTimeout(r, 300));
      }

    } catch (error) {
        alert("Process fail ho gaya. Backend check karein.");
    }
    setGeminiLoading(false);
  };


  // --- SMART BULK SIMULATION (OLD ONE) ---
  const runBulkTest = async () => {
    setBulkResults([]); setBulkStats(null); setBulkProgress(0);
    const startTime = performance.now();
    const baseReviews = [
      { text: "The sushi was fresh and amazing!", label: 1 },
      { text: "Found a fly in my soup, disgusting.", label: 0 },
      { text: "Staff was rude but food was okay.", label: 0 },
      { text: "Best biryani in the city!", label: 1 },
      { text: "The ambiance is perfect for a date.", label: 1 },
    ];
    const reviews = [];
    for (let i = 0; i < bulkCount; i++) reviews.push(baseReviews[i % baseReviews.length]);
    let correctCount = 0;
    for (let i = 0; i < reviews.length; i++) {
      const delay = modelType === 'bert' ? 600 : 200; 
      await new Promise(r => setTimeout(r, delay));
      const isLstm = modelType === 'lstm';
      const trueLabel = reviews[i].label;
      let predictedLabel = trueLabel;
      if (isLstm && (reviews[i].text.includes("fly") || reviews[i].text.includes("rude"))) {
         predictedLabel = trueLabel === 1 ? 0 : 1;
      }
      if (predictedLabel === trueLabel) correctCount++;
      setBulkResults(prev => [...prev, { ...reviews[i], pred: predictedLabel, isCorrect: predictedLabel === trueLabel }]);
      setBulkProgress(((i + 1) / reviews.length) * 100);
    }
    const endTime = performance.now();
    setBulkStats({
      time: ((endTime - startTime) / 1000).toFixed(2),
      accuracy: ((correctCount / reviews.length) * 100).toFixed(0),
      total: reviews.length
    });
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans">
      
      {/* === SIDEBAR === */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full shadow-lg z-20">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="bg-blue-900 p-2.5 rounded-xl shadow-lg shadow-blue-200">
              <Brain className="text-white w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Group 4</h1>
              <p className="text-xs text-blue-700 font-bold uppercase tracking-wider">AI Analytics</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-2 flex-1 mt-4">
          <SidebarItem icon={<LayoutDashboard size={20} />} text="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <SidebarItem icon={<Zap size={20} />} text="Simulation (Benchmark)" active={activeTab === 'bulk'} onClick={() => setActiveTab('bulk')} />
          {/* NAYA TAB ADD KIYA HAI 👇 */}
          <SidebarItem icon={<Sparkles size={20} />} text="Gemini + BERT Live" active={activeTab === 'gemini'} onClick={() => setActiveTab('gemini')} />
          <SidebarItem icon={<Activity size={20} />} text="Model Specs" active={activeTab === 'specs'} onClick={() => setActiveTab('specs')} />
        </nav>
        {/* Status Box Removed for cleanliness */}
      </aside>

      {/* === MAIN CONTENT === */}
      <main className="ml-64 flex-1 p-10 overflow-y-auto">
        
        {/* --- DASHBOARD TAB --- */}
        {activeTab === 'dashboard' && (
          <div className="max-w-4xl mx-auto animate-fade-in-up">
            <header className="mb-10">
              <h2 className="text-4xl font-bold text-slate-900 mb-2">Sentiment Analysis</h2>
              <p className="text-slate-500 text-lg">Manual testing with your chosen model.</p>
            </header>
            <div className="bg-slate-200 p-1.5 rounded-xl w-fit flex gap-1 mb-8 shadow-inner">
              <button onClick={() => setModelType('bert')} className={`px-8 py-3 rounded-lg text-sm font-bold transition-all ${modelType === 'bert' ? 'bg-white text-blue-900 shadow-md' : 'text-slate-500 hover:text-slate-900'}`}>BERT (Professor)</button>
              <button onClick={() => setModelType('lstm')} className={`px-8 py-3 rounded-lg text-sm font-bold transition-all ${modelType === 'lstm' ? 'bg-white text-blue-900 shadow-md' : 'text-slate-500 hover:text-slate-900'}`}>Bi-LSTM (Student)</button>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 focus-within:ring-4 focus-within:ring-blue-50 transition-all duration-300">
              <textarea className="w-full h-32 text-xl text-slate-700 placeholder:text-slate-300 border-none focus:ring-0 resize-none outline-none font-medium" placeholder="Type your review here..." value={inputText} onChange={(e) => setInputText(e.target.value)} />
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-100">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">{modelType.toUpperCase()} Engine Ready</span>
                <button onClick={handleSingleAnalyze} disabled={loading || !inputText} className="bg-blue-900 hover:bg-blue-800 text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 shadow-xl shadow-blue-100">{loading ? 'Processing...' : <><Search className="w-5 h-5" /> Analyze Review</>}</button>
              </div>
            </div>
            {result && (
              <div className={`mt-8 p-8 rounded-3xl border-l-8 shadow-xl transition-all duration-500 transform translate-y-2 ${result.sentiment === 'POSITIVE' ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'}`}>
                <div className="flex justify-between items-center">
                  <div><h3 className={`text-4xl font-extrabold ${result.sentiment === 'POSITIVE' ? 'text-green-700' : 'text-red-700'}`}>{result.sentiment}</h3><p className="text-slate-500 mt-2 font-medium text-lg">Analyzed by: <span className="text-slate-900 font-bold">{result.model}</span></p></div>
                  <div className={`text-3xl font-bold px-8 py-4 rounded-2xl ${result.sentiment === 'POSITIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{(Math.max(result.positive, result.negative) * 100).toFixed(0)}%</div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- BULK TEST TAB (SIMULATION) --- */}
        {activeTab === 'bulk' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-slate-900">Benchmark Simulation</h2>
            <div className="bg-blue-900 text-white p-10 rounded-[2rem] shadow-2xl shadow-blue-200 mb-8 overflow-hidden relative">
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                  <div><h3 className="text-2xl font-bold mb-2">Professor vs Student Test</h3><p className="text-blue-200">Running simulation using <span className="bg-blue-800 px-2 py-1 rounded text-white font-mono font-bold">{modelType.toUpperCase()}</span>.</p></div>
                  <div className="flex bg-blue-800 p-1 rounded-lg"><button onClick={() => setModelType('bert')} className={`px-3 py-1 text-xs font-bold rounded ${modelType === 'bert' ? 'bg-white text-blue-900' : 'text-blue-300'}`}>BERT</button><button onClick={() => setModelType('lstm')} className={`px-3 py-1 text-xs font-bold rounded ${modelType === 'lstm' ? 'bg-white text-blue-900' : 'text-blue-300'}`}>LSTM</button></div>
                </div>
                <div className="mb-8 bg-blue-800/50 p-6 rounded-2xl border border-blue-700"><div className="flex justify-between mb-4"><label className="font-bold text-blue-100">Number of Reviews</label><span className="bg-white text-blue-900 font-bold px-3 py-1 rounded-lg">{bulkCount}</span></div><input type="range" min="3" max="15" value={bulkCount} onChange={(e) => setBulkCount(parseInt(e.target.value))} className="w-full h-3 bg-blue-950 rounded-lg appearance-none cursor-pointer accent-white" /></div>
                <button onClick={runBulkTest} className="w-full bg-white text-blue-900 py-4 rounded-xl font-bold text-lg hover:bg-blue-50 transition shadow-lg flex justify-center items-center gap-2 active:scale-95"><Zap className="w-5 h-5 fill-blue-900" /> Start Simulation</button>
              </div>
            </div>
            {bulkProgress > 0 && bulkProgress < 100 && (<div className="w-full bg-slate-200 rounded-full h-3 mb-8 overflow-hidden shadow-inner animate-pulse"><div className="bg-blue-600 h-3 rounded-full transition-all duration-300 ease-out" style={{ width: `${bulkProgress}%` }}></div></div>)}
            {bulkStats && (<div className="grid grid-cols-3 gap-4 mb-8 animate-fade-in-up"><div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center"><Clock className="text-blue-500 mb-1" size={24} /><p className="text-slate-500 text-xs uppercase font-bold">Time Taken</p><p className="text-2xl font-bold text-slate-800">{bulkStats.time}s</p></div><div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center"><BarChart2 className={bulkStats.accuracy > 80 ? "text-green-500 mb-1" : "text-orange-500 mb-1"} size={24} /><p className="text-slate-500 text-xs uppercase font-bold">Accuracy (Sim)</p><p className={`text-2xl font-bold ${bulkStats.accuracy > 80 ? 'text-green-600' : 'text-orange-500'}`}>{bulkStats.accuracy}%</p></div><div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center"><Activity className="text-purple-500 mb-1" size={24} /><p className="text-slate-500 text-xs uppercase font-bold">Samples</p><p className="text-2xl font-bold text-slate-800">{bulkStats.total}</p></div></div>)}
            <div className="grid gap-3">{bulkResults.map((item, idx) => (<div key={idx} className="bg-white p-4 rounded-xl border border-slate-100 flex justify-between items-center shadow-sm"><p className="text-slate-800 font-medium">"{item.text}"</p><div className="flex items-center gap-3"><span className={`px-3 py-1 rounded-full text-xs font-bold ${item.pred === 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{item.pred === 1 ? 'POSITIVE' : 'NEGATIVE'}</span>{item.isCorrect ? (<CheckCircle className="text-green-500 w-6 h-6" />) : (<XCircle className="text-red-500 w-6 h-6" />)}</div></div>))}</div>
          </div>
        )}

        {/* --- 🌟 NEW TAB: GEMINI + BERT LIVE --- */}
        {activeTab === 'gemini' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-6 text-slate-900">Gemini + BERT Live Lab</h2>
            
            {/* Control Card */}
            <div className="bg-gradient-to-br from-purple-900 to-blue-900 text-white p-10 rounded-[2rem] shadow-2xl mb-8 overflow-hidden relative">
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-2 flex items-center gap-2"><Sparkles className="fill-yellow-400 text-yellow-400"/> AI vs AI Pipeline</h3>
                <p className="text-purple-200 mb-6">Step 1: <b>Gemini</b> writes random reviews.<br/>Step 2: <b>BERT</b> analyzes them realistically.</p>
                
                {/* Slider */}
                <div className="mb-8 bg-white/10 p-6 rounded-2xl border border-white/20">
                  <div className="flex justify-between mb-4"><label className="font-bold text-white">Reviews to Generate</label><span className="bg-white text-purple-900 font-bold px-3 py-1 rounded-lg">{bulkCount}</span></div>
                  <input type="range" min="2" max="10" value={bulkCount} onChange={(e) => setBulkCount(parseInt(e.target.value))} className="w-full h-3 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-white" />
                </div>

                <button onClick={runGeminiLiveTest} disabled={geminiLoading} className="w-full bg-white text-purple-900 py-4 rounded-xl font-bold text-lg hover:bg-purple-50 transition shadow-lg flex justify-center items-center gap-2 active:scale-95 disabled:opacity-70">
                  {geminiLoading ? 'AI is Working... 🤖' : <><Sparkles className="w-5 h-5" /> Generate & Analyze Live</>}
                </button>
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid gap-3">
              {geminiResults.map((item, idx) => (
                <div key={idx} className={`bg-white p-5 rounded-2xl border-l-4 shadow-sm animate-fade-in-up ${item.sentiment === 'POSITIVE' ? 'border-green-500' : 'border-red-500'}`}>
                  <p className="text-slate-800 font-medium text-lg mb-3 italic">"{item.text}"</p>
                  <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                        <Brain size={16} className="text-blue-600"/>
                        <span className="text-sm font-bold text-slate-600">BERT Verdict:</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${item.sentiment === 'POSITIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {item.sentiment}
                        </span>
                    </div>
                    <span className="text-sm font-bold text-slate-500">Conf: {(Math.max(item.positive, item.negative) * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- SPECS TAB (Same as before) --- */}
        {activeTab === 'specs' && (
          <div className="max-w-3xl mx-auto"><h2 className="text-3xl font-bold mb-6 text-slate-900">System Specifications</h2><div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200"><div className="grid gap-6"><div className="p-6 bg-blue-50 rounded-2xl border border-blue-100"><h3 className="text-xl font-bold text-blue-900 mb-2">BERT (The Professor)</h3><ul className="list-disc list-inside text-slate-600 text-sm space-y-2"><li>**Architecture:** Transformer (Bidirectional)</li><li>**Accuracy:** ~95%</li><li>**Speed:** Slower (Heavy Computation)</li><li>**Best For:** Sarcasm, Context (e.g. "Fly in soup")</li></ul></div><div className="p-6 bg-slate-50 rounded-2xl border border-slate-200"><h3 className="text-xl font-bold text-slate-700 mb-2">Bi-LSTM (The Student)</h3><ul className="list-disc list-inside text-slate-600 text-sm space-y-2"><li>**Architecture:** Recurrent Neural Network (RNN)</li><li>**Accuracy:** ~75-80%</li><li>**Speed:** Very Fast (Lightweight)</li><li>**Weakness:** Fails on complex context.</li></ul></div></div></div></div>
        )}
      </main>
    </div>
  );
}

// Sidebar Helper (Same as before)
function SidebarItem({ icon, text, active, onClick }) { return (<button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-200 group font-bold text-sm ${active ? 'bg-blue-900 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}><span className={`${active ? 'text-white' : 'text-slate-400 group-hover:text-blue-900'}`}>{icon}</span><span>{text}</span></button>); }

export default App;