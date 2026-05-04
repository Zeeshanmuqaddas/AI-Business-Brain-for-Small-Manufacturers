import React, { useState, useEffect, useRef } from 'react';
import { analyzeCustomerMessage } from './services/aiService';
import { HistoricalLead, LeadAnalysis } from './types';
import { Card, CardContent, CardHeader, CardTitle, Badge, Button } from './components/ui';
import { 
  BrainCircuit, Factory, Flame, Zap, Snowflake, 
  Copy, Inbox, Activity, Check, Target, Loader2, AlertCircle, TrendingUp, Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const SAMPLES = {
  bulk: "Hi there, I represent a security firm in Dubai. We are looking to order 500 sets of security uniforms (shirts and trousers). We need them within 3 weeks. Can you send a quote and fabric options?",
  small: "do u make custom caps? need 5 pieces. how much?",
  spam: "Dear Sir/Madam, we offer SEO services to boost your website ranking. Please reply if interested."
};

export default function App() {
  const [messageInput, setMessageInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] = useState<LeadAnalysis | null>(null);
  const [history, setHistory] = useState<HistoricalLead[]>([]);
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'alert'} | null>(null);
  const [copied, setCopied] = useState(false);
  
  const resultsRef = useRef<HTMLDivElement>(null);

  const showNotification = (message: string, type: 'success' | 'alert' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleCopy = () => {
    if (currentAnalysis?.reply) {
      navigator.clipboard.writeText(currentAnalysis.reply);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      showNotification("Reply copied to clipboard!");
    }
  };

  const handleAnalyze = async () => {
    if (!messageInput.trim()) return;
    
    setIsAnalyzing(true);
    setCurrentAnalysis(null);
    try {
      const result = await analyzeCustomerMessage(messageInput);
      setCurrentAnalysis(result);
      
      const newHistoryItem: HistoricalLead = {
        ...result,
        id: Math.random().toString(36).substring(7),
        originalMessage: messageInput,
        timestamp: new Date().toISOString()
      };
      
      setHistory(prev => [newHistoryItem, ...prev]);

      if (result.priority === 'High Value Lead') {
        showNotification("🔥 High Value Lead Detected", 'alert');
      }
      
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);

    } catch (error) {
      console.error(error);
      showNotification("Failed to analyze message. Ensure API key is set.", 'alert');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const loadSample = (type: keyof typeof SAMPLES) => {
    setMessageInput(SAMPLES[type]);
  };

  const totalLeads = history.length;
  const highValueLeads = history.filter(h => h.priority === 'High Value Lead').length;
  const avgScore = totalLeads > 0 ? Math.round(history.reduce((acc, curr) => acc + curr.lead_score, 0) / totalLeads) : 0;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col">
      {/* Toast Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-50 flex items-center gap-2 rounded-full px-6 py-3 font-semibold shadow-xl border ${
              notification.type === 'alert' 
                ? 'bg-amber-500 text-white border-amber-600' 
                : 'bg-slate-900 text-white border-slate-800'
            }`}
          >
            {notification.type === 'alert' ? <AlertCircle className="h-5 w-5" /> : <Check className="h-5 w-5" />}
            {notification.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Factory className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-none tracking-tight text-slate-900">AI Business Brain</h1>
            <p className="text-xs font-medium text-slate-500 mt-1">For Small Manufacturers</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
            <Activity className="h-4 w-4 text-indigo-600" /> System Active
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column - Input */}
        <div className="lg:col-span-5 space-y-6">
          {/* Dashboard Stats */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="bg-white border-slate-200">
              <CardContent className="p-4 flex flex-col items-center text-center justify-center h-full">
                <div className="text-slate-500 mb-1"><Inbox className="h-5 w-5 mx-auto" /></div>
                <div className="text-2xl font-bold">{totalLeads}</div>
                <div className="text-xs font-medium text-slate-500">Total Analyzed</div>
              </CardContent>
            </Card>
            <Card className="bg-indigo-50 border-indigo-100">
              <CardContent className="p-4 flex flex-col items-center text-center justify-center h-full">
                <div className="text-indigo-500 mb-1"><Target className="h-5 w-5 mx-auto" /></div>
                <div className="text-2xl font-bold text-indigo-900">{avgScore}</div>
                <div className="text-xs font-medium text-indigo-600">Avg Lead Score</div>
              </CardContent>
            </Card>
            <Card className="bg-amber-50 border-amber-100">
              <CardContent className="p-4 flex flex-col items-center text-center justify-center h-full">
                <div className="text-amber-500 mb-1"><Flame className="h-5 w-5 mx-auto" /></div>
                <div className="text-2xl font-bold text-amber-900">{highValueLeads}</div>
                <div className="text-xs font-medium text-amber-600">High Value</div>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-sm border-slate-200 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex justify-between items-center">
              <h2 className="font-semibold flex items-center gap-2">
                <MessageSquare className="h-4 w-4" /> Message Input
              </h2>
            </div>
            <CardContent className="p-6">
              <div className="mb-4">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 block">Test with Demo Data</label>
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => loadSample('bulk')} className="text-indigo-600 border-indigo-200 hover:bg-indigo-50">
                    Bulk Order
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => loadSample('small')} className="text-slate-600">
                    Small Inquiry
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => loadSample('spam')} className="text-rose-600 border-rose-200 hover:bg-rose-50">
                    Spam
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <textarea
                    className="w-full h-48 p-4 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-sans text-sm resize-none"
                    placeholder="Paste email or WhatsApp message here..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={handleAnalyze} 
                  disabled={!messageInput.trim() || isAnalyzing}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-12 text-base font-semibold"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Analyzing...
                    </>
                  ) : (
                    <>
                      <BrainCircuit className="mr-2 h-5 w-5" /> Analyze with AI
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Results */}
        <div className="lg:col-span-7" ref={resultsRef}>
          <AnimatePresence mode="wait">
            {!currentAnalysis ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full min-h-[500px] border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 p-8 text-center"
              >
                <Search className="h-12 w-12 mb-4 text-slate-300" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">Waiting for Input</h3>
                <p className="max-w-xs">Paste a customer message on the left and click "Analyze with AI" to generate insights.</p>
              </motion.div>
            ) : (
              <motion.div 
                key="results"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                {/* Score & Main Badges */}
                <Card className={`overflow-hidden border-t-4 ${
                  currentAnalysis.priority === 'High Value Lead' ? 'border-t-amber-500' :
                  currentAnalysis.priority === 'Medium Lead' ? 'border-t-indigo-500' : 'border-t-slate-400'
                }`}>
                  <CardContent className="p-6 sm:p-8">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                      <div className="flex-1 text-center sm:text-left">
                        <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                          {currentAnalysis.is_lead ? (
                            <Badge variant="success" className="text-sm px-3 py-1 bg-emerald-100 text-emerald-800">
                              Verified Lead ({currentAnalysis.confidence}%)
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-sm px-3 py-1">Not a lead</Badge>
                          )}
                          <Badge variant={
                            currentAnalysis.urgency === 'High' ? 'destructive' : 
                            currentAnalysis.urgency === 'Medium' ? 'warning' : 'secondary'
                          } className="text-sm px-3 py-1 flex items-center gap-1">
                            {currentAnalysis.urgency === 'High' && <Flame className="h-3 w-3" />}
                            {currentAnalysis.urgency === 'Medium' && <Zap className="h-3 w-3" />}
                            {currentAnalysis.urgency === 'Low' && <Snowflake className="h-3 w-3" />}
                            {currentAnalysis.urgency} Urgency
                          </Badge>
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight text-slate-900 mt-4 mb-2">
                          {currentAnalysis.intent}
                        </h2>
                        <div className="inline-flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-lg">
                          <TrendingUp className="h-5 w-5 text-slate-500" />
                          <span className="text-slate-600 font-medium">Est. Value:</span>
                          <span className="font-semibold text-slate-900">{currentAnalysis.estimated_value}</span>
                        </div>
                      </div>
                      
                      {/* Score Circle */}
                      <div className="relative flex items-center justify-center h-32 w-32 shrink-0">
                        <svg className="h-full w-full transform -rotate-90" viewBox="0 0 100 100">
                          <circle className="text-slate-100 stroke-current" strokeWidth="8" cx="50" cy="50" r="40" fill="transparent"></circle>
                          <circle 
                            className={`${
                              currentAnalysis.lead_score >= 80 ? 'text-amber-500' :
                              currentAnalysis.lead_score >= 50 ? 'text-indigo-500' : 'text-slate-400'
                            } stroke-current drop-shadow-sm transition-all duration-1000 ease-out`} 
                            strokeWidth="8" strokeLinecap="round" cx="50" cy="50" r="40" fill="transparent" 
                            strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * currentAnalysis.lead_score) / 100}
                          ></circle>
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center text-center">
                          <span className="text-3xl font-bold tracking-tighter text-slate-900">{currentAnalysis.lead_score}</span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Score</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Extracted Entities */}
                  <Card>
                    <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
                      <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                        <Target className="h-4 w-4 text-indigo-600" /> Extracted Entities
                      </h3>
                    </div>
                    <CardContent className="p-0">
                      <div className="divide-y divide-slate-100">
                        {Object.entries(currentAnalysis.entities).map(([key, value]) => (
                          <div key={key} className="p-4 flex items-start sm:items-center justify-between flex-col sm:flex-row gap-2">
                            <span className="text-sm font-medium text-slate-500 capitalize">{key}</span>
                            <span className="text-sm font-semibold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md text-right min-w-[50%]">
                              {value || 'Not specified'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Generated Reply */}
                  <Card className="flex flex-col h-full">
                     <div className="bg-indigo-50 border-b border-indigo-100 px-6 py-4 flex justify-between items-center">
                      <h3 className="font-semibold text-indigo-900 text-sm flex items-center gap-2">
                        <BrainCircuit className="h-4 w-4" /> AI Suggested Reply
                      </h3>
                      <Button variant="ghost" size="sm" className="h-8 text-indigo-700 hover:text-indigo-900 hover:bg-indigo-100" onClick={handleCopy}>
                        {copied ? <Check className="h-4 w-4 mr-1.5" /> : <Copy className="h-4 w-4 mr-1.5" />}
                        {copied ? 'Copied' : 'Copy'}
                      </Button>
                    </div>
                    <CardContent className="p-0 flex-1 flex flex-col">
                      <textarea
                        className="w-full h-full min-h-[200px] p-6 bg-white text-sm font-medium text-slate-700 resize-none outline-none focus:ring-inset focus:ring-2 focus:ring-indigo-500/20"
                        value={currentAnalysis.reply}
                        readOnly
                      />
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
