import React, { useState } from 'react';
import { RosterRow, DayShifts, ShiftValue } from '../types';
import { UserPlus, Trash2, HelpCircle, Search, X } from 'lucide-react';

interface RosterTableProps {
  rows: RosterRow[];
  onUpdateRowName: (id: string, name: string) => void;
  onUpdateRowRank: (id: string, rank: string) => void;
  onUpdateRowOfficerNo: (id: string, officerNo: string) => void;
  onUpdateCell: (id: string, dayIndex: number, type: 'day' | 'night', value: ShiftValue) => void;
  onAddRow: () => void;
  onDeleteRow: (id: string) => void;
  focusedCell: { rowId: string; dayIndex: number; type: 'day' | 'night' } | null;
  setFocusedCell: (cell: { rowId: string; dayIndex: number; type: 'day' | 'night' } | null) => void;
}

export default function RosterTable({
  rows,
  onUpdateRowName,
  onUpdateRowRank,
  onUpdateRowOfficerNo,
  onUpdateCell,
  onAddRow,
  onDeleteRow,
  focusedCell,
  setFocusedCell,
}: RosterTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [focusedRowId, setFocusedRowId] = useState<string | null>(null);

  const handleRowBlur = (e: React.FocusEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setFocusedRowId(null);
    }
  };

  const filteredRows = rows.filter((row) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      (row.name || '').toLowerCase().includes(term) ||
      (row.rank || '').toLowerCase().includes(term) ||
      (row.officerNo || '').toLowerCase().includes(term)
    );
  });
  
  const daysOfWeek = [
    { name: 'ඉරිදා', eng: 'Sunday' },
    { name: 'සඳුදා', eng: 'Monday' },
    { name: 'අඟහරුවාදා', eng: 'Tuesday' },
    { name: 'බදාදා', eng: 'Wednesday' },
    { name: 'බ්‍රහස්පතින්දා', eng: 'Thursday' },
    { name: 'සිකුරාදා', eng: 'Friday' },
    { name: 'සෙනසුරාදා', eng: 'Saturday' },
  ];

  const handleCellFocus = (rowId: string, dayIndex: number, type: 'day' | 'night') => {
    setFocusedCell({ rowId, dayIndex, type });
  };

  return (
    <div className="bg-[#161618] border border-slate-800 rounded-3xl p-6 shadow-xs mb-6" id="roster-table-panel">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-3 border-b border-slate-800/80">
        <div>
          <h2 className="text-sm font-semibold text-white">රාජකාරි වගුව (Roster Grid Editor)</h2>
          <p className="text-xs text-slate-500 mt-0.5">නිලයන්, නම් සහ එක් එක් දිනවල සේවා මුර ඇතුළත් කරන්න (Edit ranks, names & shifts)</p>
        </div>
        <button
          onClick={onAddRow}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors cursor-pointer shadow-xs"
        >
          <UserPlus className="w-3.5 h-3.5" />
          නිලධාරියෙකු එක් කරන්න (Add Row)
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 bg-[#0F0F10]/40 border border-slate-800/60 p-3 rounded-2xl">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="සොයන්න (Filter by Rank or Name)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-8 py-2 bg-[#0F0F10] border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs text-white placeholder:text-slate-500 outline-hidden transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300 p-0.5 hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        {searchTerm && (
          <span className="text-[11px] text-slate-400 font-medium px-3 py-1 bg-indigo-950/40 border border-indigo-900/30 rounded-lg shrink-0">
            ගැළපීම් {filteredRows.length} ක් සොයාගන්නා ලදී (Found {filteredRows.length} matches)
          </span>
        )}
      </div>

      {/* Roster Grid with Horizontal Scroll */}
      <div className="overflow-x-auto border border-slate-800 rounded-xl custom-scrollbar">
        <table className="w-full text-xs border-collapse min-w-[1000px] text-center" id="duty-roster-main-table">
          <thead>
            {/* Row 1: Day Headers */}
            <tr className="bg-[#0F0F10] border-b border-slate-800">
              <th className="border-r border-slate-800 p-2 font-bold text-slate-200 text-left w-14" rowSpan={2}>
                අනු අංකය
                <span className="block text-[9px] text-slate-500 font-normal">No.</span>
              </th>
              <th className="border-r border-slate-800 p-2 font-bold text-slate-200 text-left w-24" rowSpan={2}>
                නිලය
                <span className="block text-[9px] text-slate-500 font-normal">Rank</span>
              </th>
              <th className="border-r border-slate-800 p-2 font-bold text-slate-200 text-left w-24" rowSpan={2}>
                නිල අංකය
                <span className="block text-[9px] text-slate-500 font-normal">Officer No.</span>
              </th>
              <th className="border-r border-slate-800 p-2 font-bold text-slate-200 text-left w-48" rowSpan={2}>
                නම
                <span className="block text-[9px] text-slate-500 font-normal">Name</span>
              </th>
              
              {daysOfWeek.map((day, idx) => (
                <th
                  key={idx}
                  colSpan={2}
                  className="border-r border-slate-800 p-1.5 font-bold text-slate-200 text-center"
                >
                  {day.name}
                  <span className="block text-[9px] text-slate-500 font-normal">{day.eng}</span>
                </th>
              ))}
              <th className="border-r border-slate-800 p-1.5 font-bold text-slate-200 text-center" colSpan={2}>
                මුළු එකතුව
                <span className="block text-[9px] text-slate-500 font-normal">Total Shifts</span>
              </th>
              <th className="p-2 font-bold text-slate-200 text-center w-14" rowSpan={2}>
                මකන්න
                <span className="block text-[9px] text-slate-500 font-normal">Action</span>
              </th>
            </tr>

            {/* Row 2: Shift subheaders (Day/Night) */}
            <tr className="bg-[#0F0F10] border-b border-slate-800 text-[10px]">
              {daysOfWeek.map((_, idx) => (
                <React.Fragment key={idx}>
                  <th className="border-r border-slate-800 p-1 text-white bg-[#00a2e8] font-bold w-12">
                    දිවා
                  </th>
                  <th className="border-r border-slate-800 p-1 text-white bg-[#ff1a1a] font-bold w-12">
                    රාත්‍රී
                  </th>
                </React.Fragment>
              ))}
              <th className="border-r border-slate-800 p-1 text-white bg-[#00a2e8] font-bold w-12">
                දිවා
              </th>
              <th className="border-r border-slate-800 p-1 text-white bg-[#ff1a1a] font-bold w-12">
                රාත්‍රී
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={21} className="p-8 text-slate-500 text-center">
                  <p className="text-xs">කිසිදු නිලධාරියෙකු තවම ලැයිස්තුවට එක් කර නැත.</p>
                  <button
                    onClick={onAddRow}
                    className="mt-3 inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-800 transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-slate-400" />
                    පළමු නිලධාරියා එක් කරන්න
                  </button>
                </td>
              </tr>
            ) : filteredRows.length === 0 ? (
              <tr>
                <td colSpan={21} className="p-8 text-slate-500 text-center">
                  <p className="text-xs">සෙවුමට ගැළපෙන කිසිදු නිලධාරියෙකු හමු නොවීය. (No matching officers found.)</p>
                  <button
                    onClick={() => setSearchTerm('')}
                    className="mt-3 inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-800 transition-colors cursor-pointer"
                  >
                    සෙවුම ඉවත් කරන්න (Clear Search)
                  </button>
                </td>
              </tr>
            ) : (
              filteredRows.map((row, index) => {
                const isHighlighted = focusedRowId === row.id || focusedCell?.rowId === row.id;
                const bgClass = isHighlighted
                  ? 'bg-indigo-950/25 border-y border-indigo-500/25 shadow-[inset_0_0_12px_rgba(99,102,241,0.06)]'
                  : index % 2 === 1 ? 'bg-[#0E0E0F]/40' : '';

                return (
                  <tr 
                    key={row.id} 
                    className={`border-b border-slate-800 hover:bg-slate-800/20 transition-all duration-150 ${bgClass}`}
                    onFocus={() => setFocusedRowId(row.id)}
                    onBlur={handleRowBlur}
                  >
                  {/* Serial Number */}
                  <td className="border-r border-slate-800 p-1 font-mono font-medium text-slate-400 bg-slate-900/10">
                    {row.no}
                  </td>

                  {/* Officer Rank Input */}
                  <td className="border-r border-slate-800 p-1 text-left w-24">
                    <input
                      type="text"
                      value={row.rank || ''}
                      onChange={(e) => onUpdateRowRank(row.id, e.target.value)}
                      placeholder="නිලය (Rank)"
                      className="w-full px-2 py-1 border-0 focus:outline-hidden focus:bg-[#0F0F10] focus:ring-1 focus:ring-indigo-500 rounded text-white text-xs font-medium placeholder:text-slate-600 bg-transparent"
                    />
                  </td>

                  {/* Officer No Input */}
                  <td className="border-r border-slate-800 p-1 text-left w-24">
                    <input
                      type="text"
                      value={row.officerNo || ''}
                      onChange={(e) => onUpdateRowOfficerNo(row.id, e.target.value)}
                      placeholder="නිල අංකය"
                      className="w-full px-2 py-1 border-0 focus:outline-hidden focus:bg-[#0F0F10] focus:ring-1 focus:ring-indigo-500 rounded text-white text-xs font-medium placeholder:text-slate-600 bg-transparent"
                    />
                  </td>

                  {/* Officer Name Input */}
                  <td className="border-r border-slate-800 p-1 text-left w-48">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => onUpdateRowName(row.id, e.target.value)}
                      placeholder="නම (Name)"
                      className="w-full px-2 py-1 border-0 focus:outline-hidden focus:bg-[#0F0F10] focus:ring-1 focus:ring-indigo-500 rounded text-white text-xs font-medium placeholder:text-slate-600 bg-transparent"
                    />
                  </td>

                  {/* 7 Days Shifts inputs */}
                  {Array.from({ length: 7 }).map((_, dayIdx) => {
                    const shifts = row.shifts[dayIdx] || { day: '', night: '' };
                    
                    const isDayFocused = focusedCell?.rowId === row.id && focusedCell?.dayIndex === dayIdx && focusedCell?.type === 'day';
                    const isNightFocused = focusedCell?.rowId === row.id && focusedCell?.dayIndex === dayIdx && focusedCell?.type === 'night';

                    return (
                      <React.Fragment key={dayIdx}>
                        {/* Day Cell */}
                        <td 
                          className={`border-r border-slate-800 p-0.5 transition-all text-center relative ${
                            isDayFocused ? 'bg-indigo-950/40 ring-1 ring-indigo-500 z-10' : ''
                          }`}
                        >
                          <input
                            type="text"
                            value={shifts.day}
                            onFocus={() => handleCellFocus(row.id, dayIdx, 'day')}
                            onChange={(e) => onUpdateCell(row.id, dayIdx, 'day', e.target.value)}
                            className="w-full h-7 text-center font-semibold text-slate-100 bg-transparent border-0 focus:outline-hidden focus:ring-0 text-[11px]"
                          />
                        </td>

                        {/* Night Cell */}
                        <td 
                          className={`border-r border-slate-800 p-0.5 transition-all text-center relative ${
                            isNightFocused ? 'bg-indigo-950/40 ring-1 ring-indigo-500 z-10' : ''
                          }`}
                        >
                          <input
                            type="text"
                            value={shifts.night}
                            onFocus={() => handleCellFocus(row.id, dayIdx, 'night')}
                            onChange={(e) => onUpdateCell(row.id, dayIdx, 'night', e.target.value)}
                            className="w-full h-7 text-center font-semibold text-slate-100 bg-transparent border-0 focus:outline-hidden focus:ring-0 text-[11px]"
                          />
                        </td>
                      </React.Fragment>
                    );
                  })}

                  {/* Total Day Shifts */}
                  <td className="border-r border-slate-800 p-1 font-mono font-bold text-[#00a2e8] bg-[#0E0E0F]/50 w-12 text-center text-[12px]">
                    {Array.from({ length: 7 }).reduce((acc: number, _, dIdx) => {
                      const sh = row.shifts[dIdx];
                      return acc + (sh && sh.day && sh.day.trim() !== '' ? 1 : 0);
                    }, 0)}
                  </td>

                  {/* Total Night Shifts */}
                  <td className="border-r border-slate-800 p-1 font-mono font-bold text-[#ff1a1a] bg-[#0E0E0F]/50 w-12 text-center text-[12px]">
                    {Array.from({ length: 7 }).reduce((acc: number, _, dIdx) => {
                      const sh = row.shifts[dIdx];
                      return acc + (sh && sh.night && sh.night.trim() !== '' ? 1 : 0);
                    }, 0)}
                  </td>

                  {/* Actions column */}
                  <td className="p-1">
                    <button
                      onClick={() => onDeleteRow(row.id)}
                      title="මකන්න (Delete Row)"
                      className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors mx-auto block cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })
          )}
          </tbody>
        </table>
      </div>

      {/* Small usage note */}
      <div className="flex items-start gap-1.5 mt-3 text-[11px] text-slate-500">
        <HelpCircle className="w-3.5 h-3.5 text-slate-600 shrink-0 mt-0.5" />
        <p>
          වගුවේ කොටුවක් මත ක්ලික් කර (Focus) කෙලින්ම අකුරු ලියන්න, නැතහොත් පහතින් ඇති Presets භාවිතයෙන් පහසුවෙන් ඇතුළත් කරන්න. Tab බොත්තමෙන් ඊළඟ කොටුවට යා හැක.
        </p>
      </div>
    </div>
  );
}
