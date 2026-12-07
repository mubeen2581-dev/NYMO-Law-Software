'use client'
import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { isLiveData } from '@/lib/dataMode'
import { formatDate } from '@/lib/utils'
import {
  FileText, Folder, Upload, Plus, Search, Download, Eye, Trash2,
  File, FileImage, FileSpreadsheet, ChevronRight, Bot, PenLine,
  FolderOpen, Star, Clock, Share2, Lock
} from 'lucide-react'

const templateCategories = [
  { name: 'Client Care Letters', count: 12, icon: '📋' },
  { name: 'Engagement Letters', count: 8, icon: '✉️' },
  { name: 'Court Forms', count: 45, icon: '⚖️' },
  { name: 'Legal Aid Forms', count: 18, icon: '🏛️' },
  { name: 'Criminal Law', count: 67, icon: '🔒' },
  { name: 'Family Law', count: 54, icon: '👨‍👩‍👧' },
  { name: 'Immigration', count: 38, icon: '🌍' },
  { name: 'Conveyancing', count: 83, icon: '🏠' },
  { name: 'Employment', count: 29, icon: '💼' },
  { name: 'Wills & Probate', count: 41, icon: '📜' },
]

const recentDocs = [
  { id: '1', name: 'Client Care Letter - Robertson.docx', case: 'NYM/2024/CR/001', size: '24 KB', modified: '2024-11-24', type: 'docx', category: 'Correspondence' },
  { id: '2', name: 'Police Station Attendance Notes.pdf', case: 'NYM/2024/CR/001', size: '156 KB', modified: '2024-11-20', type: 'pdf', category: 'Case Notes' },
  { id: '3', name: 'Financial Consent Order Draft.docx', case: 'NYM/2024/FAM/002', size: '45 KB', modified: '2024-11-19', type: 'docx', category: 'Court Forms' },
  { id: '4', name: 'Visa Application Form SET(O).pdf', case: 'NYM/2024/IMM/003', size: '210 KB', modified: '2024-11-19', type: 'pdf', category: 'Immigration Forms' },
  { id: '5', name: 'Search Results Report.pdf', case: 'NYM/2024/CON/004', size: '89 KB', modified: '2024-11-18', type: 'pdf', category: 'Conveyancing' },
  { id: '6', name: 'ET1 Claim Form Draft.docx', case: 'NYM/2024/EMP/005', size: '52 KB', modified: '2024-11-18', type: 'docx', category: 'Employment' },
]

function FileIcon({ type }: { type: string }) {
  if (type === 'pdf') return <div className="w-8 h-8 rounded flex items-center justify-center bg-red-50"><FileText size={16} className="text-red-500" /></div>
  if (type === 'docx') return <div className="w-8 h-8 rounded flex items-center justify-center bg-blue-50"><FileText size={16} className="text-blue-600" /></div>
  if (type === 'xlsx') return <div className="w-8 h-8 rounded flex items-center justify-center bg-green-50"><FileSpreadsheet size={16} className="text-green-600" /></div>
  return <div className="w-8 h-8 rounded flex items-center justify-center bg-gray-100"><File size={16} className="text-gray-500" /></div>
}

export default function DocumentsPage() {
  const [activeTab, setActiveTab] = useState<'recent' | 'templates' | 'cases'>('recent')
  const [showUpload, setShowUpload] = useState(false)
  const [showGenerate, setShowGenerate] = useState(false)
  const [search, setSearch] = useState('')

  const documents = isLiveData() ? [] : recentDocs
  const categories = templateCategories.map(category => (isLiveData() ? { ...category, count: 0 } : category))
  const filtered = documents.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.case.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Documents', value: isLiveData() ? '0' : '482', icon: FileText, color: '#0F172A' },
            { label: 'Templates Available', value: isLiveData() ? '0' : '395', icon: File, color: '#2563EB' },
            { label: 'Pending Signatures', value: isLiveData() ? '0' : '3', icon: PenLine, color: '#f59e0b' },
            { label: 'Shared with Clients', value: isLiveData() ? '0' : '12', icon: Share2, color: '#10b981' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: s.color + '15' }}>
                <s.icon size={16} style={{ color: s.color }} />
              </div>
              <div className="text-2xl font-bold text-gray-900">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Action Bar */}
        <div className="flex gap-3">
          <Button onClick={() => setShowUpload(true)} variant="outline">
            <Upload size={15} /> Upload Document
          </Button>
          <Button onClick={() => setShowGenerate(true)}>
            <Bot size={15} /> Generate from Template
          </Button>
          <Button variant="outline">
            <PenLine size={15} /> Request Signature
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 gap-1">
          {(['recent', 'templates', 'cases'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-navy-900 text-navy-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {tab === 'recent' ? 'Recent Documents' : tab === 'templates' ? 'Template Library' : 'Case Documents'}
            </button>
          ))}
        </div>

        {/* Recent Documents */}
        {activeTab === 'recent' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Documents</CardTitle>
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input placeholder="Search documents..." value={search} onChange={e => setSearch(e.target.value)}
                    className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 w-52" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Document', 'Case', 'Category', 'Size', 'Modified', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(doc => (
                    <tr key={doc.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <FileIcon type={doc.type} />
                          <div>
                            <div className="text-sm font-medium text-gray-900">{doc.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-500">{doc.case}</td>
                      <td className="px-4 py-3"><span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-md">{doc.category}</span></td>
                      <td className="px-4 py-3 text-xs text-gray-400">{doc.size}</td>
                      <td className="px-4 py-3 text-xs text-gray-400">{formatDate(doc.modified)}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50"><Eye size={13} /></button>
                          <button className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50"><Download size={13} /></button>
                          <button className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50"><Share2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* Template Library */}
        {activeTab === 'templates' && (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
              {categories.map((cat, i) => (
                <button key={i} className="bg-white rounded-xl border border-gray-200 p-4 text-left hover:border-navy-300 hover:shadow-sm transition-all">
                  <div className="text-2xl mb-2">{cat.icon}</div>
                  <div className="text-sm font-semibold text-gray-900 leading-tight">{cat.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{cat.count} templates</div>
                </button>
              ))}
            </div>
            <div className="text-xs text-gray-400 text-center">
              Document Library Target: 2,500+ legal forms and precedents · Templates populated automatically from case data
            </div>
          </div>
        )}

        {/* Upload Modal */}
        <Modal open={showUpload} onClose={() => setShowUpload(false)} title="Upload Document">
          <div className="p-6 space-y-4">
            <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-navy-300 transition-colors cursor-pointer">
              <Upload size={32} className="text-gray-300 mx-auto mb-3" />
              <div className="text-sm font-medium text-gray-600">Drag & drop files here, or click to browse</div>
              <div className="text-xs text-gray-400 mt-1">PDF, Word, Excel, Images up to 50MB</div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Link to Case</label>
              <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                <option>Select case reference...</option>
                {!isLiveData() && <option>NYM/2024/CR/001 – R v Robertson</option>}
                {!isLiveData() && <option>NYM/2024/FAM/002 – Mitchell v Mitchell</option>}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Document Category</label>
              <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                <option>Correspondence</option>
                <option>Court Documents</option>
                <option>Evidence</option>
                <option>ID & KYC</option>
                <option>Financial</option>
              </select>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowUpload(false)}>Cancel</Button>
              <Button onClick={() => setShowUpload(false)}>Upload</Button>
            </div>
          </div>
        </Modal>

        {/* Generate Modal */}
        <Modal open={showGenerate} onClose={() => setShowGenerate(false)} title="Generate Document from Template" size="lg">
          <div className="p-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Select Template</label>
              <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                <option>Client Care Letter (Criminal)</option>
                <option>Engagement Letter</option>
                <option>ET1 Claim Form</option>
                <option>Financial Consent Order</option>
                <option>Instructions to Counsel</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Link to Case</label>
              <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                <option>NYM/2024/CR/001 – R v Robertson</option>
                <option>NYM/2024/FAM/002 – Mitchell v Mitchell</option>
              </select>
            </div>
            <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800">
              <Bot size={14} className="inline mr-2" />
              Document will be automatically populated with: client name, address, case reference, solicitor details, court information, and relevant dates from the case file.
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="ai_assist" className="w-4 h-4" defaultChecked />
              <label htmlFor="ai_assist" className="text-sm text-gray-700">Use AI assistant to help complete the document</label>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowGenerate(false)}>Cancel</Button>
              <Button onClick={() => setShowGenerate(false)}>Generate Document</Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
