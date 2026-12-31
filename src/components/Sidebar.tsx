import React from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  BarChart3,
  Activity,
  FileText,
  AlertTriangle,
  Cpu,
  Settings,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const MENU_ITEMS = [
  { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
  { id: 'monitor', icon: Activity, label: 'Live Monitor' },
  { id: 'logs', icon: FileText, label: 'Audit Logs' },
  { id: 'violations', icon: AlertTriangle, label: 'Violations' },
  { id: 'agents', icon: Cpu, label: 'Agents' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  return (
    <aside className="w-64 shrink-0 bg-aegis-sidebar border-r border-aegis-border flex flex-col">
      <div className="px-6 py-5 border-b border-aegis-border">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-cyan-400/20 border border-indigo-400/30 flex items-center justify-center">
            <Shield className="h-5 w-5 text-cyan-300" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">Aegis</h1>
            <p className="text-[11px] font-medium text-slate-400 tracking-wide uppercase">
              AI Governance
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1">
        {MENU_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <motion.button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.99 }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-500/15 text-indigo-200 border border-indigo-500/30'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100 border border-transparent'
              }`}
            >
              <item.icon
                className={`h-4 w-4 ${isActive ? 'text-cyan-300' : 'text-slate-500'}`}
              />
              <span>{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-aegis-border">
        <div className="rounded-xl bg-aegis-surface border border-aegis-border p-3.5">
          <div className="flex items-center gap-2 mb-1">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span className="text-xs font-semibold text-slate-200">
              Guardrails Active
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            5 governance agents monitoring
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
