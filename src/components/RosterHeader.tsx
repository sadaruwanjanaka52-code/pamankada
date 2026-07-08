import React from 'react';
import { RosterMetadata } from '../types';
import { Calendar, Building, HelpCircle } from 'lucide-react';

interface RosterHeaderProps {
  metadata: RosterMetadata;
  onChangeMetadata: (meta: RosterMetadata) => void;
}

export default function RosterHeader({ metadata, onChangeMetadata }: RosterHeaderProps) {
  const handleStartDateChange = (val: string) => {
    // If start date changes, automatically calculate end date as 6 days later to complete the full week
    if (!val) return;
    const start = new Date(val);
    const end = new Date(start.getTime() + 6 * 24 * 60 * 60 * 1000);
    const endStr = end.toISOString().split('T')[0];
    
    onChangeMetadata({
      ...metadata,
      startDate: val,
      endDate: endStr,
    });
  };

  return (
    <div className="bg-[#161618] border border-slate-800 rounded-3xl p-6 shadow-xs mb-6" id="roster-header-editor">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-800/80 pb-3">
        <Building className="text-indigo-400 w-5 h-5" />
        <h2 className="text-sm font-semibold text-white">රාජකාරි ලේඛන ප්‍රධාන තොරතුරු (Roster Headers)</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Section/Office input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1">
            අංශය / කාර්යාලය (Section / Office Name)
          </label>
          <div className="relative">
            <input
              type="text"
              value={metadata.section}
              onChange={(e) => onChangeMetadata({ ...metadata, section: e.target.value })}
              placeholder="උදා: රථවාහන අංශය / Traffic Division"
              className="w-full pl-3 pr-3 py-2 border border-slate-800 rounded-xl text-sm focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-900/60 hover:bg-slate-900 text-slate-200 placeholder:text-slate-600"
            />
          </div>
        </div>

        {/* Date From input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1">
            සතිය ආරම්භක දිනය (Week Start Date - Sunday)
          </label>
          <div className="relative">
            <input
              type="date"
              value={metadata.startDate}
              onChange={(e) => handleStartDateChange(e.target.value)}
              className="w-full pl-3 pr-3 py-2 border border-slate-800 rounded-xl text-sm focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-900/60 hover:bg-slate-900 text-slate-200 scheme-dark"
            />
          </div>
        </div>

        {/* Date To input */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 flex items-center gap-1">
            සතිය අවසාන දිනය (Week End Date - Saturday)
          </label>
          <div className="relative">
            <input
              type="date"
              value={metadata.endDate}
              onChange={(e) => onChangeMetadata({ ...metadata, endDate: e.target.value })}
              className="w-full pl-3 pr-3 py-2 border border-slate-800 rounded-xl text-sm focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-slate-900/60 hover:bg-slate-900 text-slate-200 scheme-dark"
            />
          </div>
        </div>
      </div>

      {/* Aesthetic live preview representation of document headers */}
      <div className="mt-5 pt-4 border-t border-dashed border-slate-800">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
          ලිපි ශීර්ෂය පෙරදසුන (Document Header Preview)
        </p>
        <div className="border border-slate-800 bg-[#0F0F10] rounded-2xl p-4 font-sans text-center">
          <h3 className="text-base font-bold text-white tracking-tight" id="preview-section-title">
            අංශය - <span className="text-indigo-400 underline decoration-dotted underline-offset-4">{metadata.section || '...........................................'}</span>
          </h3>
          <p className="text-sm font-semibold text-slate-300 mt-2" id="preview-date-range">
            {metadata.startDate ? metadata.startDate.replace(/-/g, ' / ') : '2026 / ...... / ......'}{' '}
            සිට{' '}
            {metadata.endDate ? metadata.endDate.replace(/-/g, ' / ') : '2026 / ...... / ......'}{' '}
            දක්වා සතිය
          </p>
        </div>
      </div>
    </div>
  );
}
