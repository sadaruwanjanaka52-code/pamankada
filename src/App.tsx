import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn, logout } from './lib/firebase';
import { Roster, RosterRow, RosterMetadata, ShiftValue } from './types';
import RosterHeader from './components/RosterHeader';
import RosterTable from './components/RosterTable';
import SheetsIntegration from './components/SheetsIntegration';
import ShiftSummary from './components/ShiftSummary';
import { 
  Printer, 
  Trash2, 
  FileText, 
  HelpCircle,
  FileSpreadsheet,
  Info,
  Layers,
  Sparkles,
  RefreshCw,
  Check
} from 'lucide-react';

const createInitialRows = (): RosterRow[] => {
  return Array.from({ length: 15 }).map((_, i) => ({
    id: `row-${i}-${Date.now()}-${Math.random()}`,
    no: i + 1,
    rank: '',
    officerNo: '',
    name: '',
    shifts: {
      0: { day: '', night: '' },
      1: { day: '', night: '' },
      2: { day: '', night: '' },
      3: { day: '', night: '' },
      4: { day: '', night: '' },
      5: { day: '', night: '' },
      6: { day: '', night: '' },
    }
  }));
};

const LOCAL_STORAGE_KEY = 'duty_roster_saved_state';

export default function App() {
  // Roster state with lazy initialization from LocalStorage
  const [roster, setRoster] = useState<Roster>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.metadata && Array.isArray(parsed.rows)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load roster from localStorage:', e);
    }
    return {
      metadata: {
        section: '',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      },
      rows: createInitialRows(),
    };
  });

  // State to track auto-save status (idle, saving, saved)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Focused cell state (for Sinhala key input)
  const [focusedCell, setFocusedCell] = useState<{
    rowId: string;
    dayIndex: number;
    type: 'day' | 'night';
  } | null>(null);

  // Authentication State
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Initialize Auth state listener
  useEffect(() => {
    initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
  }, []);

  // Auto-save mechanism: Periodically saves the roster state to LocalStorage
  useEffect(() => {
    setSaveStatus('saving');
    
    const saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(roster));
        setSaveStatus('saved');
        
        // Return to idle state after a short display delay
        const idleTimer = setTimeout(() => {
          setSaveStatus('idle');
        }, 1500);
        
        return () => clearTimeout(idleTimer);
      } catch (err) {
        console.error('Failed to auto-save roster to LocalStorage:', err);
        setSaveStatus('idle');
      }
    }, 1000); // 1 second debounce to prevent excessive disk I/O while typing

    return () => clearTimeout(saveTimer);
  }, [roster]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setAccessToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Login failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setAccessToken(null);
      setNeedsAuth(true);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // State handlers
  const handleUpdateMetadata = (newMetadata: RosterMetadata) => {
    setRoster((prev) => ({
      ...prev,
      metadata: newMetadata,
    }));
  };

  const handleUpdateRowName = (rowId: string, name: string) => {
    setRoster((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === rowId ? { ...r, name } : r)),
    }));
  };

  const handleUpdateRowRank = (rowId: string, rank: string) => {
    setRoster((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === rowId ? { ...r, rank } : r)),
    }));
  };

  const handleUpdateRowOfficerNo = (rowId: string, officerNo: string) => {
    setRoster((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === rowId ? { ...r, officerNo } : r)),
    }));
  };

  const handleUpdateCell = (
    rowId: string,
    dayIndex: number,
    type: 'day' | 'night',
    value: ShiftValue
  ) => {
    setRoster((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => {
        if (r.id === rowId) {
          const currentShifts = r.shifts[dayIndex] || { day: '', night: '' };
          return {
            ...r,
            shifts: {
              ...r.shifts,
              [dayIndex]: {
                ...currentShifts,
                [type]: value,
              },
            },
          };
        }
        return r;
      }),
    }));
  };

  const handleAddRow = () => {
    setRoster((prev) => {
      const nextNo = prev.rows.length + 1;
      const newRow: RosterRow = {
        id: `row-new-${Date.now()}-${Math.random()}`,
        no: nextNo,
        rank: '',
        officerNo: '',
        name: '',
        shifts: {
          0: { day: '', night: '' },
          1: { day: '', night: '' },
          2: { day: '', night: '' },
          3: { day: '', night: '' },
          4: { day: '', night: '' },
          5: { day: '', night: '' },
          6: { day: '', night: '' },
        },
      };
      return {
        ...prev,
        rows: [...prev.rows, newRow],
      };
    });
  };

  const handleDeleteRow = (id: string) => {
    setRoster((prev) => {
      const filtered = prev.rows.filter((r) => r.id !== id);
      // Re-index remaining rows serial number
      const updated = filtered.map((row, idx) => ({
        ...row,
        no: idx + 1,
      }));
      return {
        ...prev,
        rows: updated,
      };
    });
  };

  // Preset Selection with auto-advance logical focus
  const handleSelectPreset = (value: string) => {
    if (!focusedCell) return;
    const { rowId, dayIndex, type } = focusedCell;

    // 1. Update the cell
    handleUpdateCell(rowId, dayIndex, type, value);

    // 2. Auto-advance focus to make data entry extremely fast and fluid
    const currentRowIdx = roster.rows.findIndex((r) => r.id === rowId);
    if (currentRowIdx === -1) return;

    let nextCell: { rowId: string; dayIndex: number; type: 'day' | 'night' } | null = null;

    if (type === 'day') {
      nextCell = { rowId, dayIndex, type: 'night' };
    } else {
      // type === 'night'
      if (dayIndex < 6) {
        nextCell = { rowId, dayIndex: dayIndex + 1, type: 'day' };
      } else {
        // Saturday Night -> Sunday Day of next row
        if (currentRowIdx < roster.rows.length - 1) {
          const nextRow = roster.rows[currentRowIdx + 1];
          nextCell = { rowId: nextRow.id, dayIndex: 0, type: 'day' };
        }
      }
    }

    setFocusedCell(nextCell);
  };

  const handleClearRoster = () => {
    const confirmed = window.confirm(
      'සියලුම නිලධාරීන්ගේ සේවා මුර (Shifts) සහ නම් මකා දමා වගුව හිස් කිරීමට ඔබට ස්ථිරද?\n\nAre you sure you want to clear all names and shifts in the roster?'
    );
    if (!confirmed) return;

    setRoster((prev) => ({
      ...prev,
      rows: createInitialRows(),
    }));
    setFocusedCell(null);
  };

  const handleLoadRoster = (loadedRoster: Roster) => {
    setRoster(loadedRoster);
    setFocusedCell(null);
  };

  const handlePrint = () => {
    window.print();
  };

  const focusedCellInfo = () => {
    if (!focusedCell) return null;
    const row = roster.rows.find((r) => r.id === focusedCell.rowId);
    const dayNames = ['ඉරිදා (Sun)', 'සඳුදා (Mon)', 'අඟහරුවාදා (Tue)', 'බදාදා (Wed)', 'බ්‍රහස්පතින්දා (Thu)', 'සිකුරාදා (Fri)', 'සෙනසුරාදා (Sat)'];
    return {
      rowName: row?.name || `Row ${roster.rows.findIndex((r) => r.id === focusedCell.rowId) + 1}`,
      dayName: dayNames[focusedCell.dayIndex],
      type: focusedCell.type,
    };
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-200 font-sans pb-12 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="flex flex-col sm:flex-row items-center justify-between py-6 px-6 sm:px-8 max-w-7xl w-full mx-auto gap-4 no-print border-b border-slate-900 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-white">රාජකාරි ලේඛනය</h1>
            <p className="text-indigo-400 text-[10px] uppercase font-bold tracking-widest font-mono">
              Sinhala Weekly Duty Roster Manager
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap" id="control-buttons-panel">
          {/* Auto-save Status Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#161618]/60 border border-slate-800/80 rounded-xl text-[11px] text-slate-400 select-none shadow-xs font-medium">
            {saveStatus === 'saving' && (
              <>
                <RefreshCw className="w-3 h-3 text-indigo-400 animate-spin" />
                <span>සුරකිමින්... (Saving...)</span>
              </>
            )}
            {saveStatus === 'saved' && (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">සුරකින ලදී (Saved)</span>
              </>
            )}
            {saveStatus === 'idle' && (
              <>
                <div className="w-1.5 h-1.5 bg-emerald-500/70 rounded-full" />
                <span>ස්වයංක්‍රීයව සුරැකිණි (Auto-saved)</span>
              </>
            )}
          </div>

          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-[#161618] text-white hover:bg-slate-800 font-semibold rounded-xl text-xs border border-slate-800 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Printer className="w-3.5 h-3.5 text-slate-400" />
            මුද්‍රණය (Print)
          </button>
          <button
            onClick={handleClearRoster}
            className="px-4 py-2 bg-rose-950/20 text-rose-300 hover:bg-rose-950/40 font-semibold border border-rose-950/60 rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            හිස් කරන්න (Clear Grid)
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Roster Sheet Document and Table Editor */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Editable Header inputs */}
          <div className="no-print">
            <RosterHeader 
              metadata={roster.metadata} 
              onChangeMetadata={handleUpdateMetadata} 
            />
          </div>

          {/* Core Printable Document Frame */}
          <div 
            className="bg-[#161618] rounded-3xl border border-slate-800 p-6 sm:p-8 relative shadow-xs print:bg-white print:border-none print:p-0"
            id="printable-document"
          >
            {/* Watermark/Print only branding */}
            <div className="absolute top-4 right-4 text-[10px] text-slate-500 font-bold uppercase font-mono hidden print:block">
              Sinhala Weekly Duty Roster
            </div>

            {/* Official Looking Document Header (Shown in normal app and print) */}
            <div className="text-center mb-6">
              <h1 className="text-lg sm:text-xl font-bold text-white print:text-black border-b border-slate-800/80 print:border-black pb-2 inline-block px-12 uppercase tracking-tight">
                අංශය - <span className="font-semibold text-indigo-400 print:text-black">{roster.metadata.section || '...........................................'}</span>
              </h1>
              
              <p className="text-sm sm:text-base font-semibold text-slate-300 print:text-black mt-3 font-sans">
                {roster.metadata.startDate ? roster.metadata.startDate.replace(/-/g, ' / ') : '2026 / ...... / ......'}{' '}
                සිට{' '}
                {roster.metadata.endDate ? roster.metadata.endDate.replace(/-/g, ' / ') : '2026 / ...... / ......'}{' '}
                දක්වා සතිය
              </p>
            </div>

            {/* Roster Table Grid */}
            <RosterTable
              rows={roster.rows}
              onUpdateRowName={handleUpdateRowName}
              onUpdateRowRank={handleUpdateRowRank}
              onUpdateRowOfficerNo={handleUpdateRowOfficerNo}
              onUpdateCell={handleUpdateCell}
              onAddRow={handleAddRow}
              onDeleteRow={handleDeleteRow}
              focusedCell={focusedCell}
              setFocusedCell={setFocusedCell}
            />

            {/* Printable signatures block (often present in duty rosters) */}
            <div className="mt-12 pt-6 border-t border-slate-800 print:border-black hidden print:grid grid-cols-3 text-center text-xs font-semibold">
              <div>
                <p className="h-12 border-b border-dashed border-slate-300 mx-auto w-3/4"></p>
                <p className="mt-1.5 print:text-black">සකස් කළේ</p>
                <p className="text-[10px] text-slate-400 font-normal mt-0.5 print:text-slate-600">Prepared By</p>
              </div>
              <div>
                <p className="h-12 border-b border-dashed border-slate-300 mx-auto w-3/4"></p>
                <p className="mt-1.5 print:text-black">පරීක්ෂා කළේ</p>
                <p className="text-[10px] text-slate-400 font-normal mt-0.5 print:text-slate-600">Checked By</p>
              </div>
              <div>
                <p className="h-12 border-b border-dashed border-slate-300 mx-auto w-3/4"></p>
                <p className="mt-1.5 print:text-black">අනුමත කළේ</p>
                <p className="text-[10px] text-slate-400 font-normal mt-0.5 print:text-slate-600">Approved By</p>
              </div>
            </div>
          </div>

          {/* Shift Summary Analytics Section */}
          <div className="no-print">
            <ShiftSummary rows={roster.rows} />
          </div>
        </div>

        {/* Sidebar Controls (Sheets sync, quick-presets keyboard) */}
        <div className="space-y-6 no-print">
          
          {/* Google Sheets Integration Controls */}
          <SheetsIntegration
            user={user}
            accessToken={accessToken}
            needsAuth={needsAuth}
            isLoggingIn={isLoggingIn}
            onLogin={handleLogin}
            onLogout={handleLogout}
            currentRoster={roster}
            onLoadRoster={handleLoadRoster}
          />

          {/* Guidelines / Help Card */}
          <div className="bg-gradient-to-br from-indigo-950/60 to-indigo-900/40 border border-indigo-900/30 rounded-3xl p-6 relative overflow-hidden shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5 mb-3">
              <Info className="w-4 h-4 text-indigo-400" />
              භාවිතය පිළිබඳ උපදෙස් (Quick Guide)
            </h3>
            <ul className="text-xs space-y-2 list-disc list-inside text-slate-300">
              <li>
                <span className="font-semibold text-white">පෙරදසුන</span>: වගුවේ සේවා කොටු මත ක්ලික් කර අගයන් ඇතුළත් කළ හැක.
              </li>
              <li>
                <span className="font-semibold text-white">Google Sheets</span>: Google ගිණුමෙන් ඇතුළු වී ඔබගේ වගු සෘජුවම Drive වෙත සුරකින්න (Save) හෝ පූරණය කරන්න (Load).
              </li>
              <li>
                <span className="font-semibold text-white">මුද්‍රණය (Print)</span>: ඉහළ ඇති මුද්‍රණ බොත්තමෙන් පිරිසිදු A4 පත්‍රිකාවක් ලෙස මුද්‍රණය කරගත හැක.
              </li>
            </ul>
          </div>
        </div>

      </main>

      <footer className="mt-auto py-8 text-center text-xs text-slate-500 border-t border-slate-900 bg-transparent no-print">
        <p>© 2026 රාජකාරි ලේඛන කළමනාකරණය • Built with Precision</p>
      </footer>
    </div>
  );
}
