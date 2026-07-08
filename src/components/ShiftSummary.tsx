import React from 'react';
import { RosterRow } from '../types';
import { BarChart3, Users, Sun, Moon } from 'lucide-react';

interface ShiftSummaryProps {
  rows: RosterRow[];
}

export default function ShiftSummary({ rows }: ShiftSummaryProps) {
  // Filter rows that have names/ranks/officer numbers or active shifts to avoid rendering summaries for empty rows
  const activeRows = rows.filter((row) => row.name.trim() !== '' || (row.rank && row.rank.trim() !== '') || (row.officerNo && row.officerNo.trim() !== ''));

  // Calculate shift stats for each officer
  const stats = activeRows.map((row) => {
    let amCount = 0;
    let pmCount = 0;

    for (let day = 0; day < 7; day++) {
      const dayShifts = row.shifts[day];
      if (dayShifts) {
        // Any non-empty mark/abbreviation in day shift counts as AM
        if (dayShifts.day && dayShifts.day.trim() !== '') {
          amCount++;
        }
        // Any non-empty mark/abbreviation in night shift counts as PM
        if (dayShifts.night && dayShifts.night.trim() !== '') {
          pmCount++;
        }
      }
    }

    return {
      id: row.id,
      rank: row.rank || '',
      officerNo: row.officerNo || '',
      name: row.name,
      amCount,
      pmCount,
      totalCount: amCount + pmCount,
    };
  });

  return (
    <div className="bg-[#161618] border border-slate-800 rounded-3xl p-6 shadow-xs mb-6" id="shift-summary-panel">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
        <div>
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <BarChart3 className="text-indigo-400 w-5 h-5" />
            සේවා වාර සාරාංශය (Shift Summary)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">එක් එක් නිලධාරියාගේ මුළු රාජකාරි වාර ගණන පිළිබඳ විශ්ලේෂණය</p>
        </div>
        <span className="text-[10px] bg-slate-800 text-indigo-400 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider font-mono">
          Distribution
        </span>
      </div>

      {stats.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((officer) => (
            <div 
              key={officer.id} 
              className="bg-[#0F0F10] border border-slate-800/60 rounded-2xl p-4 flex flex-col justify-between hover:border-indigo-500/30 transition-all group"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="min-w-0 flex-1 pr-2">
                  <h3 className="font-semibold text-sm text-white truncate group-hover:text-indigo-400 transition-colors">
                    {`${officer.rank ? officer.rank + ' ' : ''}${officer.officerNo ? officer.officerNo + ' ' : ''}${officer.name}`}
                  </h3>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-sans">නියමිත මුළු වාර ගණන (Total Shifts)</p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-white font-mono">{officer.totalCount}</span>
                </div>
              </div>

              {/* Progress Bar Distribution Indicator */}
              <div className="space-y-2 text-[11px]">
                {/* Horizontal Bar Breakdown */}
                <div className="w-full h-2 bg-slate-900 rounded-full flex overflow-hidden">
                  {officer.totalCount > 0 ? (
                    <>
                      <div 
                        style={{ width: `${(officer.amCount / officer.totalCount) * 100}%` }} 
                        className="bg-[#00a2e8] h-full transition-all duration-500"
                        title={`දිවා (AM): ${officer.amCount}`}
                      />
                      <div 
                        style={{ width: `${(officer.pmCount / officer.totalCount) * 100}%` }} 
                        className="bg-[#ff1a1a] h-full transition-all duration-500"
                        title={`රාත්‍රී (PM): ${officer.pmCount}`}
                      />
                    </>
                  ) : (
                    <div className="w-full bg-slate-800/50 h-full" />
                  )}
                </div>

                {/* Legend & Details */}
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mt-1">
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00a2e8]" />
                    දිවා (AM): <strong className="text-white font-bold">{officer.amCount}</strong>
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff1a1a]" />
                    රාත්‍රී (PM): <strong className="text-white font-bold">{officer.pmCount}</strong>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-slate-500 bg-slate-900/20 border border-dashed border-slate-800 rounded-2xl">
          <Users className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-xs">සාරාංශය බැලීමට මුලින්ම නිලධාරීන්ගේ නම් වගුවට ඇතුළත් කරන්න.</p>
          <p className="text-[10px] text-slate-600 mt-1">Enter officer names in the grid above to populate shift counts.</p>
        </div>
      )}
    </div>
  );
}
