import React from 'react';
import { Sparkles, HelpCircle } from 'lucide-react';

interface SinhalaKeyboardProps {
  onSelectPreset: (value: string) => void;
  focusedCellInfo: { rowName: string; dayName: string; type: 'day' | 'night' } | null;
}

export default function SinhalaKeyboard({ onSelectPreset, focusedCellInfo }: SinhalaKeyboardProps) {
  // Common duty shift abbreviations / states in Sinhala
  const presets = [
    { label: '✓ (සේවයේ)', value: '✓', desc: 'Active duty status mark' },
    { label: 'දිවා (දි)', value: 'දිවා', desc: 'Day shift duty' },
    { label: 'රාත්‍රී (රා)', value: 'රාත්‍රී', desc: 'Night shift duty' },
    { label: 'නිවාඩු (නි)', value: 'නිවාඩු', desc: 'Off duty rest day' },
    { label: 'නි_ලෙ (ලෙ)', value: 'නි_ලෙ', desc: 'Sick/Medical leave' },
    { label: 'අර්ධ (අ)', value: 'අර්ධ', desc: 'Half day shift duty' },
    { label: 'විශේෂ (වි)', value: 'විශේෂ', desc: 'Special assignment' },
    { label: 'Clear', value: '', desc: 'Empty cell value' },
  ];

  // Useful Sinhala characters for custom typing
  const characters = [
    'ක', 'ග', 'ච', 'ජ', 'ට', 'ඩ', 'ත', 'ද', 'න', 'ප', 'බ', 'ම', 'ය', 'ර', 'ල', 'ව', 'ස', 'හ',
    '්', 'ා', 'ැ', 'ෑ', 'ි', 'ී', 'ු', 'ූ', 'ෘ', 'ෙ', 'ේ', 'ෛ', 'ො', 'ෝ', 'ෞ',
  ];

  return (
    <div className="bg-[#161618] border border-slate-800 rounded-3xl p-5 shadow-xs mb-6" id="sinhala-keyboard-container">
      <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
          සිංහල යතුරු සහ කෙටි සංකේත (Duty Code Presets)
        </h3>
        <span className="text-[10px] bg-slate-800 text-slate-400 px-2.5 py-0.5 rounded-full font-medium">
          Quick Input Helper
        </span>
      </div>

      {focusedCellInfo ? (
        <div className="bg-indigo-950/30 border border-indigo-900/50 rounded-xl p-3 mb-3 text-xs text-slate-200">
          <p className="font-semibold flex items-center gap-1 text-indigo-400">
            ක්‍රියාකාරී කොටුව (Active Cell):
          </p>
          <p className="mt-1">
            <span className="font-medium text-white">{focusedCellInfo.rowName}</span> ➔{' '}
            <span className="font-medium text-white">{focusedCellInfo.dayName}</span>{' '}
            <span className="px-1.5 py-0.5 rounded-sm font-bold text-[10px] uppercase ml-1" style={{
              backgroundColor: focusedCellInfo.type === 'day' ? '#00a2e8' : '#ff1a1a',
              color: 'white'
            }}>
              {focusedCellInfo.type === 'day' ? 'දිවා' : 'රාත්‍රී'}
            </span>
          </p>
          <p className="text-[10px] text-slate-500 mt-1.5">පහතින් presets එකක් ක්ලික් කර මෙම කොටුවට ඇතුළත් කරන්න.</p>
        </div>
      ) : (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-3 mb-3 text-xs text-slate-500 text-center">
          <HelpCircle className="w-4 h-4 mx-auto mb-1.5 text-slate-600" />
          <p>සංකේතයක් ඇතුළත් කිරීමට වගුවේ ඕනෑම කොටුවක් (Cell) මත ක්ලික් කරන්න.</p>
        </div>
      )}

      {/* Roster Presets Row */}
      <div className="mb-4">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">කෙටි රාජකාරි Preset සංකේත</p>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.value}
              onClick={() => onSelectPreset(preset.value)}
              disabled={!focusedCellInfo}
              title={preset.desc}
              className={`py-1.5 px-1 text-xs font-semibold rounded-lg border text-center transition-all ${
                !focusedCellInfo
                  ? 'bg-slate-900/20 border-slate-900/60 text-slate-700 cursor-not-allowed'
                  : preset.value === ''
                  ? 'bg-rose-950/40 border-rose-900/50 hover:bg-rose-900/40 text-rose-300 cursor-pointer'
                  : 'bg-slate-900 border-slate-800 hover:border-indigo-500 hover:bg-indigo-950/30 text-slate-200 cursor-pointer shadow-3xs'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sinhala Typing Keys */}
      <div>
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">සිංහල අක්ෂර සහ පිලි (Custom Typing)</p>
        <div className="flex flex-wrap gap-1.5">
          {characters.map((char) => (
            <button
              key={char}
              onClick={() => onSelectPreset(char)}
              disabled={!focusedCellInfo}
              className={`w-7 h-7 flex items-center justify-center text-xs font-medium rounded-md border transition-all ${
                !focusedCellInfo
                  ? 'bg-slate-900/20 border-slate-900/60 text-slate-700 cursor-not-allowed'
                  : 'bg-slate-900 border-slate-800 hover:border-indigo-500 hover:bg-indigo-950/30 text-slate-200 shadow-3xs cursor-pointer active:scale-95'
              }`}
            >
              {char}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
