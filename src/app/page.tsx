'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Briefcase, Clock, FileStack, Landmark, Lock, Scale, ShieldCheck,
} from 'lucide-react'

const pillars = [
  { icon: Briefcase, title: 'Case & Matter Management', body: 'Centralized correspondence, parties, and critical dates on every file.' },
  { icon: Clock, title: 'Time Recording & Billing', body: 'Instant timers, automated invoices, and WIP tracking as you work.' },
  { icon: Landmark, title: 'Trust & Office Accounting', body: 'Compliant ledger management and real-time financial reporting.' },
  { icon: FileStack, title: 'Document Automation', body: 'Precedents, templates, and rapid matter intake from one ribbon.' },
]

const areas = ['Family Law', 'Conveyancing', 'Litigation', 'Wills & Estates', 'Commercial']

export default function HomePage() {
  const [demo, setDemo] = useState(false)
  const [sent, setSent] = useState(false)

  return (
    <div className="min-h-screen bg-white text-gray-800" style={{ fontFamily: 'Inter, Segoe UI, sans-serif' }}>
      <header className="sticky top-0 z-30 bg-white border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto h-16 px-4 flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="w-8 h-8 rounded bg-[#F69139] flex items-center justify-center">
              <Scale size={16} className="text-white" />
            </span>
            <span className="font-semibold text-[#1E365E] tracking-wide">NYMO</span>
          </Link>
          <nav className="hidden md:flex items-center gap-5 text-[13px] text-[#1E365E]">
            <a href="#features" className="hover:text-[#2B6CB0]">Features</a>
            <a href="#matters" className="hover:text-[#2B6CB0]">Matter Management</a>
            <a href="#accounting" className="hover:text-[#2B6CB0]">Legal Accounting</a>
            <a href="#security" className="hover:text-[#2B6CB0]">Security</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/login" className="h-9 px-3 inline-flex items-center rounded border border-[#1E365E] text-[#1E365E] text-[13px] font-semibold hover:bg-[#F4F6F9]">
              Log In
            </Link>
            <button onClick={() => { setDemo(true); setSent(false) }} className="h-9 px-3 rounded bg-[#F69139] hover:bg-[#e07f28] text-white text-[13px] font-semibold">
              Book a Demo
            </button>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-br from-[#1E365E] via-[#1E365E] to-[#2B6CB0] text-white">
        <div className="max-w-6xl mx-auto px-4 py-16 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="text-4xl font-semibold leading-tight">Everything you need to run a modern law firm</h1>
            <p className="mt-4 text-[15px] text-white/80 max-w-lg">
              Matter management, automated legal forms, time recording, and trust accounting in one workspace your fee earners will actually use.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/login" className="h-10 px-4 inline-flex items-center rounded bg-[#F69139] hover:bg-[#e07f28] text-white text-[13px] font-semibold">
                Access Client & Staff Portal
              </Link>
              <a href="#features" className="h-10 px-4 inline-flex items-center rounded border border-white/40 text-white text-[13px] font-semibold hover:bg-white/10">
                Explore Features
              </a>
            </div>
          </div>
          <WorkspacePreview />
        </div>
      </section>

      <section id="features" className="bg-[#F4F6F9] py-14">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-[22px] font-semibold text-[#1E365E] mb-6">The practice platform</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pillars.map(item => (
              <article key={item.title} id={item.title.startsWith('Case') ? 'matters' : item.title.startsWith('Trust') ? 'accounting' : undefined} className="bg-white border border-[#E2E8F0] rounded-md p-4">
                <item.icon size={18} className="text-[#1E365E]" />
                <h3 className="mt-3 text-[14px] font-semibold text-[#1E365E]">{item.title}</h3>
                <p className="mt-1 text-[13px] text-slate-600">{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="security" className="bg-white py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-[#1E365E] mr-2">Practice areas</span>
          {areas.map(area => (
            <span key={area} className="text-[12px] px-2.5 py-1 rounded-full border border-[#E2E8F0] text-slate-600">{area}</span>
          ))}
        </div>
      </section>

      <footer className="bg-[#1E365E] text-white">
        <div className="max-w-6xl mx-auto px-4 py-8 flex flex-wrap items-center gap-4 justify-between">
          <div>
            <div className="font-semibold">NYMO</div>
            <p className="text-[12px] text-white/70 mt-1">© {new Date().getFullYear()} NYMO Law. All rights reserved.</p>
          </div>
          <div className="flex items-center gap-4 text-[12px] text-white/80">
            <span className="inline-flex items-center gap-1"><ShieldCheck size={14} /> SRA-ready records</span>
            <span className="inline-flex items-center gap-1"><Lock size={14} /> Cloud secure</span>
            <Link href="/login" className="underline">Staff sign in</Link>
          </div>
        </div>
      </footer>

      {demo && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={() => setDemo(false)}>
          <form
            className="bg-white w-full max-w-md rounded-md border border-[#E2E8F0] shadow-xl p-5"
            onClick={e => e.stopPropagation()}
            onSubmit={e => { e.preventDefault(); setSent(true) }}
          >
            <h2 className="text-[16px] font-semibold text-[#1E365E]">Request a demo</h2>
            <p className="text-[13px] text-slate-500 mt-1">Tell us about the firm and we will open a workspace walkthrough.</p>
            {sent ? (
              <p className="mt-4 text-[13px] text-[#1E365E]">Request received. You can also sign in now with the demo attorney account.</p>
            ) : (
              <div className="mt-4 space-y-2">
                <input required aria-label="Your name" placeholder="Your name" className="w-full h-9 border border-[#E2E8F0] rounded px-2 text-[13px]" />
                <input required type="email" aria-label="Work email" placeholder="Work email" className="w-full h-9 border border-[#E2E8F0] rounded px-2 text-[13px]" />
                <input required aria-label="Firm name" placeholder="Firm name" className="w-full h-9 border border-[#E2E8F0] rounded px-2 text-[13px]" />
              </div>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setDemo(false)} className="h-9 px-3 rounded border border-[#E2E8F0] text-[13px]">Close</button>
              {!sent && <button type="submit" className="h-9 px-3 rounded bg-[#F69139] text-white text-[13px] font-semibold">Get Started</button>}
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

function WorkspacePreview() {
  return (
    <div className="relative">
      <div className="bg-white text-gray-800 rounded-md shadow-2xl border border-white/20 overflow-hidden">
        <div className="h-8 bg-[#1E365E] flex items-center px-3 gap-2">
          <span className="w-2 h-2 rounded-full bg-[#F69139]" />
          <span className="text-[11px] text-white/80">AJ/060/24 · Luca Austin · Purchase</span>
        </div>
        <div className="flex h-52">
          <div className="w-[34%] border-r border-[#E2E8F0] p-3 text-[11px]">
            <div className="text-[10px] font-semibold text-slate-400">DETAILS</div>
            <div className="mt-2 text-slate-400">Buyer</div>
            <div className="font-medium text-[#1E365E]">Mr Luca Austin</div>
            <div className="mt-2 text-slate-400">Seller</div>
            <div className="font-medium">Mrs Georgina Banks</div>
            <div className="mt-2 text-slate-400">Exchange</div>
            <div>12 Dec 2026</div>
          </div>
          <div className="flex-1 p-3 text-[11px]">
            <div className="text-[10px] font-semibold text-slate-400 mb-2">CORRESPONDENCE</div>
            {['To do list – Purchase of land', 'Completion undertakings', 'Client care letter'].map(row => (
              <div key={row} className="py-1.5 border-b border-[#E2E8F0] text-slate-700">{row}</div>
            ))}
          </div>
        </div>
      </div>
      {['Matter AI', 'Automated Billing', 'Cloud Secure'].map((label, i) => (
        <span key={label} className="absolute text-[11px] font-medium bg-white text-[#1E365E] border border-[#E2E8F0] rounded-full px-2 py-1 shadow-sm" style={{ top: i === 0 ? -12 : undefined, right: i === 0 ? 12 : undefined, bottom: i === 1 ? 16 : i === 2 ? -10 : undefined, left: i === 1 ? -8 : i === 2 ? 24 : undefined }}>
          {label}
        </span>
      ))}
    </div>
  )
}
