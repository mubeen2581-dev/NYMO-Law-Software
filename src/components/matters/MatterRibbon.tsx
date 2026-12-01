'use client'

import {
  FilePlus, Mail, Library, FolderPlus, Timer, Receipt, FileText, Sparkles, Share2,
} from 'lucide-react'

const groups = [
  {
    name: 'Create',
    items: [
      { id: 'doc', label: 'New Document', icon: FilePlus },
      { id: 'email', label: 'New Email', icon: Mail },
      { id: 'precedent', label: 'New Precedent', icon: Library },
      { id: 'folder', label: 'New Folder', icon: FolderPlus },
    ],
  },
  {
    name: 'Billing',
    items: [
      { id: 'time', label: 'Time Entry', icon: Timer },
      { id: 'fee', label: 'Fee', icon: Receipt },
      { id: 'invoice', label: 'Invoice', icon: FileText },
    ],
  },
  {
    name: 'Tools',
    items: [
      { id: 'ai', label: 'Matter AI', icon: Sparkles },
      { id: 'share', label: 'Share', icon: Share2 },
    ],
  },
] as const

export function MatterRibbon({ onAction }: { onAction: (id: string) => void }) {
  return (
    <div className="shrink-0 bg-white border-b border-[#E2E8F0] px-2 py-1.5 flex items-stretch gap-1 overflow-x-auto">
      {groups.map((group, gi) => (
        <div key={group.name} className={`flex items-stretch gap-0.5 ${gi > 0 ? 'pl-2 ml-1 border-l border-[#E2E8F0]' : ''}`}>
          {group.items.map(item => (
            <button
              key={item.id}
              onClick={() => onAction(item.id)}
              className={`w-[76px] flex flex-col items-center justify-center gap-1 py-1.5 rounded text-[11px] leading-tight text-[#1E365E] hover:bg-[#F4F6F9] ${item.id === 'ai' ? 'bg-[#FFF6EC] text-[#C56A12]' : ''}`}
            >
              <item.icon size={16} strokeWidth={1.75} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
