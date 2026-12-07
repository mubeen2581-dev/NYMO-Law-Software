'use client'
import { useState, useRef, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { isLiveData } from '@/lib/dataMode'
import { mockCases } from '@/lib/mockData'
import { Bot, Send, FileText, Scale, Briefcase, Sparkles, User, Copy, ThumbsUp, ThumbsDown, ChevronRight, AlertTriangle, RefreshCw } from 'lucide-react'

type Message = { role: 'user' | 'assistant'; content: string; time: string }

const quickActions = [
  { icon: FileText, label: 'Draft client care letter', prompt: 'Draft a client care letter for a new criminal law matter for client James Robertson.' },
  { icon: Scale, label: 'Suggest legal aid fee codes', prompt: 'What is the correct legal aid fee code for a standard crime lower matter in the magistrates court?' },
  { icon: Briefcase, label: 'Summarise case history', prompt: 'Summarise the case history and key dates for case NYM/2024/CR/001 – R v Robertson.' },
  { icon: FileText, label: 'Draft correspondence', prompt: 'Draft a letter to the Crown Prosecution Service requesting disclosure of evidence in a criminal matter.' },
  { icon: FileText, label: 'Immigration checklist', prompt: 'What documents are required for a standard family visa application to the UK Home Office?' },
  { icon: Sparkles, label: 'Review document', prompt: 'Review the uploaded tenancy agreement and identify any unusual or potentially unfavourable clauses.' },
]

const sampleResponses: Record<string, string> = {
  default: `I'm here to assist you with legal drafting, case research, and document generation.\n\n**What I can help with:**\n- Draft legal correspondence and documents\n- Summarise case documents and history\n- Suggest appropriate legal aid fee codes\n- Identify missing case information\n- Research legal questions\n\n*Please note: All AI-generated content requires review and approval by a qualified solicitor before use.*`,
  care: `Here is a draft client care letter for James Robertson:\n\n---\n\n**[FIRM LETTERHEAD]**\n\nDate: 25 November 2024\n\nDear Mr Robertson,\n\n**Re: Criminal Matter – Client Care Letter**\n\nThank you for instructing Blackstone Solicitors in connection with the above matter. We are pleased to act on your behalf.\n\n**Your Solicitor**\nSarah Johnson will have day-to-day conduct of your matter. If she is unavailable, another member of the team will assist.\n\n**Our Charges**\nThis matter is funded by way of Legal Aid. You have been assessed as financially eligible. There may be circumstances in which a contribution is required from you – we will advise you if this applies.\n\n**What We Will Do**\nWe will advise and represent you in connection with the criminal proceedings against you, keeping you informed of progress and ensuring you understand the charges you face.\n\n*[This is an AI-generated draft. Please review, complete all details, and obtain partner approval before sending.]*`,
  feecode: `For an undesignated-area magistrates’ court matter, the SaBC fee code is the field that prices the claim.\n\n| Code | Stage reached | Use |\n|------|---------------|-----|\n| **PROE1** | PROE | Category 1A lower standard fee. Standard fee category **1EW**. |\n| **PROE2** | PROE | Category 1B lower standard fee. Standard fee category **1SO**. |\n| **PROE3** | PROE | Category 2 lower standard fee. Standard fee category **2**. |\n| **INVC** | INVC | Police station attendance. SaBC pays the scheme fee for the police station. |\n\n**Recommendation:** Use **PROE1** with stage reached **PROE** and standard fee category **1EW** for a category 1A lower standard fee. Report the costs incurred. SaBC calculates the fee from the fee code.\n\n*Codes are taken from the October 2026 Guidance for Reporting Crime Lower Work. Confirm the category before the monthly file is exported.*`,
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: sampleResponses.default,
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [linkedCase, setLinkedCase] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text?: string) => {
    const userText = text || input.trim()
    if (!userText) return

    setMessages(prev => [...prev, { role: 'user', content: userText, time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }])
    setInput('')
    setLoading(true)

    await new Promise(r => setTimeout(r, 1800))

    let response = sampleResponses.default
    if (userText.toLowerCase().includes('client care') || userText.toLowerCase().includes('care letter')) response = sampleResponses.care
    else if (userText.toLowerCase().includes('fee code') || userText.toLowerCase().includes('legal aid code')) response = sampleResponses.feecode
    else if (userText.toLowerCase().includes('summary') || userText.toLowerCase().includes('summarise')) {
      response = `**Case Summary: NYM/2024/CR/001 – R v Robertson**\n\n**Client:** James Robertson\n**Solicitor:** Sarah Johnson\n**Court:** Magistrates Court\n**Next Hearing:** 15 December 2024\n\n**Key Events:**\n- 20 Jan 2024: Matter opened, Legal Aid granted (Ref: LAA/2024/00123)\n- 15 Mar 2024: Initial attendance at police station – interview under caution\n- 02 May 2024: First appearance at Magistrates Court\n- 14 Nov 2024: Last attendance – pre-trial review\n\n**Outstanding Actions:**\n- Obtain CPS disclosure\n- Take further witness statement from character witness\n- Prepare defence case statement\n\n*This summary was generated from case notes stored in NYMO Law. All information requires verification.*`
    }

    setMessages(prev => [...prev, {
      role: 'assistant',
      content: response,
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
    }])
    setLoading(false)
  }

  return (
    <DashboardLayout>
      <div className="flex gap-5 h-[calc(100vh-9rem)] animate-fade-in">
        {/* Sidebar */}
        <div className="w-72 flex-shrink-0 flex flex-col gap-4">
          {/* Quick Actions */}
          <Card className="flex-shrink-0">
            <CardHeader>
              <CardTitle className="text-sm">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-3 space-y-1">
              {quickActions.map((action, i) => (
                <button key={i} onClick={() => sendMessage(action.prompt)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm text-gray-700 hover:bg-gray-50 hover:text-navy-900 transition-colors group">
                  <action.icon size={14} className="text-gray-400 group-hover:text-navy-700 flex-shrink-0" />
                  {action.label}
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Link to Case */}
          <Card className="flex-shrink-0">
            <CardHeader>
              <CardTitle className="text-sm">Link to Case</CardTitle>
            </CardHeader>
            <CardContent className="p-3 space-y-2">
              <select value={linkedCase} onChange={e => setLinkedCase(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-500">
                <option value="">Select case...</option>
                {(isLiveData() ? [] : mockCases).map(c => <option key={c.id} value={c.ref}>{c.ref}</option>)}
              </select>
              {linkedCase && (
                <div className="bg-navy-50 rounded-lg p-2 text-xs text-navy-700">
                  AI has access to case information for {linkedCase}
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Notice */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle size={13} className="text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-amber-800">
                AI-generated content must be reviewed by a qualified solicitor before use. NYMO Law AI does not independently approve legal advice or regulatory submissions.
              </div>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <Card className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#0F172A' }}>
              <Bot size={18} className="text-white" />
            </div>
            <div>
              <div className="font-semibold text-gray-900 text-sm">NYMO AI Legal Assistant</div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span className="text-xs text-gray-400">Online · Restricted to authorised case data</span>
              </div>
            </div>
            <div className="ml-auto">
              <Button variant="ghost" size="sm" onClick={() => setMessages([{ role: 'assistant', content: sampleResponses.default, time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }])}>
                <RefreshCw size={13} /> New Chat
              </Button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-white ${msg.role === 'user' ? 'bg-gold-500' : 'bg-navy-900'}`}>
                  {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div className={`flex-1 max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-navy-900 text-white rounded-tr-sm' : 'bg-gray-50 text-gray-800 border border-gray-100 rounded-tl-sm'}`}>
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-300">{msg.time}</span>
                    {msg.role === 'assistant' && (
                      <div className="flex gap-1">
                        <button className="p-1 rounded text-gray-300 hover:text-gray-500"><Copy size={11} /></button>
                        <button className="p-1 rounded text-gray-300 hover:text-green-500"><ThumbsUp size={11} /></button>
                        <button className="p-1 rounded text-gray-300 hover:text-red-400"><ThumbsDown size={11} /></button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-navy-900">
                  <Bot size={14} className="text-white" />
                </div>
                <div className="bg-gray-50 border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex gap-1 items-center h-5">
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-100 flex-shrink-0">
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
                  placeholder="Ask the AI assistant… (Shift+Enter for new line)"
                  rows={2}
                  className="w-full px-4 py-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-navy-500 resize-none"
                />
              </div>
              <Button onClick={() => sendMessage()} disabled={!input.trim() || loading} className="self-end">
                <Send size={15} /> Send
              </Button>
            </div>
            <div className="flex gap-2 mt-2 flex-wrap">
              {['Draft a letter', 'Suggest fee codes', 'Summarise case'].map(s => (
                <button key={s} onClick={() => setInput(s)} className="text-xs text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 px-2 py-1 rounded-md transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}
