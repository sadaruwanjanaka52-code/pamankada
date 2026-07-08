import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { 
  FileSpreadsheet, 
  FolderOpen, 
  CloudUpload, 
  Plus, 
  Loader2, 
  LogOut, 
  RefreshCw, 
  ExternalLink,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { listRosterSheets, createRosterSheet, saveRosterData, loadRosterData } from '../lib/googleApi';
import { Roster, SheetFile } from '../types';

interface SheetsIntegrationProps {
  user: User | null;
  accessToken: string | null;
  needsAuth: boolean;
  isLoggingIn: boolean;
  onLogin: () => void;
  onLogout: () => void;
  currentRoster: Roster;
  onLoadRoster: (roster: Roster, spreadsheetId: string, name: string) => void;
}

export default function SheetsIntegration({
  user,
  accessToken,
  needsAuth,
  isLoggingIn,
  onLogin,
  onLogout,
  currentRoster,
  onLoadRoster,
}: SheetsIntegrationProps) {
  const [sheets, setSheets] = useState<SheetFile[]>([]);
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);
  const [activeSpreadsheetId, setActiveSpreadsheetId] = useState<string | null>(null);
  const [activeSpreadsheetName, setActiveSpreadsheetName] = useState<string | null>(null);
  
  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'info' | null; msg: string }>({
    type: null,
    msg: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [showConfirmOverwrite, setShowConfirmOverwrite] = useState(false);
  const [showNewSheetModal, setShowNewSheetModal] = useState(false);
  const [newSheetTitle, setNewSheetTitle] = useState('');

  // Fetch roster spreadsheets on mount or token change
  useEffect(() => {
    if (accessToken) {
      fetchRosterFiles();
    } else {
      setSheets([]);
      setActiveSpreadsheetId(null);
      setActiveSpreadsheetName(null);
    }
  }, [accessToken]);

  const fetchRosterFiles = async () => {
    if (!accessToken) return;
    setIsLoadingSheets(true);
    try {
      const files = await listRosterSheets(accessToken);
      setSheets(files);
    } catch (err: any) {
      console.error(err);
      showStatus('error', `ගොනු ලැයිස්තුව ලබා ගැනීමට නොහැකි විය: ${err.message || 'Error listing files'}`);
    } finally {
      setIsLoadingSheets(false);
    }
  };

  const showStatus = (type: 'success' | 'error' | 'info', msg: string) => {
    setStatus({ type, msg });
    setTimeout(() => {
      setStatus({ type: null, msg: '' });
    }, 6000);
  };

  const handleCreateNewSheet = async () => {
    if (!accessToken) return;
    const title = newSheetTitle.trim() || `Weekly Duty Roster - ${currentRoster.metadata.section || 'General'} - ${currentRoster.metadata.startDate || 'Roster'}`;
    
    setIsCreating(true);
    try {
      const id = await createRosterSheet(accessToken, title);
      setActiveSpreadsheetId(id);
      setActiveSpreadsheetName(title);
      showStatus('success', `නව ගොනුව සාර්ථකව නිර්මාණය කරන ලදී: "${title}"`);
      setShowNewSheetModal(false);
      setNewSheetTitle('');
      
      // Auto-save the current roster to this newly created sheet
      await saveRosterData(accessToken, id, currentRoster);
      showStatus('success', `දත්ත නව ගොනුවට සාර්ථකව සුරකින ලදී!`);
      fetchRosterFiles();
    } catch (err: any) {
      console.error(err);
      showStatus('error', `ගොනුව නිර්මාණය කිරීමට නොහැකි විය: ${err.message}`);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSaveToActiveSheet = async () => {
    if (!accessToken || !activeSpreadsheetId) return;
    
    // Explicit confirmation dialog for saving (updating existing sheet) as mandated
    const confirmed = window.confirm(
      `"${activeSpreadsheetName}" ගොනුවේ පවතින දත්ත මකා දමා වත්මන් රාජකාරි ලේඛනය සුරැකීමට ඔබට ස්ථිරද?\n\nAre you sure you want to overwrite and save current roster to "${activeSpreadsheetName}"?`
    );
    if (!confirmed) return;

    setIsSaving(true);
    try {
      await saveRosterData(accessToken, activeSpreadsheetId, currentRoster);
      showStatus('success', 'වත්මන් රාජකාරි ලේඛනය සාර්ථකව Google Sheet වෙත සුරකින ලදී!');
      fetchRosterFiles();
    } catch (err: any) {
      console.error(err);
      showStatus('error', `සුරැකීමට නොහැකි විය: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadSheet = async (id: string, name: string) => {
    if (!accessToken) return;
    setIsLoadingFile(true);
    try {
      const loaded = await loadRosterData(accessToken, id);
      onLoadRoster(loaded, id, name);
      setActiveSpreadsheetId(id);
      setActiveSpreadsheetName(name);
      showStatus('success', `"${name}" සාර්ථකව පූරණය කරන ලදී!`);
    } catch (err: any) {
      console.error(err);
      showStatus('error', `ගොනුව කියවීමට නොහැකි විය: ${err.message}`);
    } finally {
      setIsLoadingFile(false);
    }
  };

  return (
    <div className="bg-[#161618] rounded-3xl border border-slate-800 p-6 shadow-xs mb-6" id="google-sheets-integration-panel">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800/80 pb-4 mb-4 gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <FileSpreadsheet className="text-indigo-400 w-5 h-5" />
            Google Sheets සහ Drive සම්බන්ධතාවය
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            රාජකාරි ලේඛනය Google Sheets සමඟ සෘජුව සමමුහුර්ත කරන්න (Sync dynamic weekly rosters)
          </p>
        </div>

        {/* Authenticated User Status */}
        {user ? (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-200">{user.displayName}</p>
              <p className="text-xs text-slate-500 font-mono">{user.email}</p>
            </div>
            {user.photoURL && (
              <img 
                src={user.photoURL} 
                alt={user.displayName || 'Profile'} 
                className="w-8 h-8 rounded-full border border-slate-800"
                referrerPolicy="no-referrer"
              />
            )}
            <button
              onClick={onLogout}
              title="ඉවත් වන්න (Logout)"
              className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div>
            <button
              onClick={onLogin}
              disabled={isLoggingIn}
              className="gsi-material-button text-xs flex items-center justify-center border border-slate-800 rounded-xl py-2 px-4 shadow-sm hover:bg-slate-800 transition-colors bg-slate-900 font-medium text-slate-200"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="animate-spin w-4 h-4 mr-2 text-slate-500" />
                  සම්බන්ධ වෙමින්...
                </>
              ) : (
                <div className="gsi-material-button-content-wrapper flex items-center gap-3">
                  <div className="gsi-material-button-icon w-4 h-4">
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                  </div>
                  <span>Google ගිණුමෙන් ඇතුළු වන්න (Sign in)</span>
                </div>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Notification Status Alert */}
      {status.type && (
        <div 
          className={`flex items-center gap-3 p-3 rounded-xl mb-4 text-sm ${
            status.type === 'success' 
              ? 'bg-emerald-950/30 border border-emerald-900/50 text-emerald-300' 
              : status.type === 'error'
              ? 'bg-rose-950/30 border border-rose-900/50 text-rose-300'
              : 'bg-indigo-950/30 border border-indigo-900/50 text-indigo-300'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span className="font-medium">{status.msg}</span>
        </div>
      )}

      {user ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Section 1: Active Document Controls */}
          <div className="md:col-span-2 border border-slate-800/80 bg-slate-900/40 rounded-2xl p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              ක්‍රියාකාරී ලේඛනය (Active Spreadsheet)
            </h3>

            {activeSpreadsheetId ? (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-2xs mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">සම්බන්ධිත ගොනුව</p>
                    <p className="font-medium text-white text-sm mt-0.5">{activeSpreadsheetName}</p>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">ID: {activeSpreadsheetId.slice(0, 12)}...</p>
                  </div>
                  <a 
                    href={`https://docs.google.com/spreadsheets/d/${activeSpreadsheetId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-indigo-400 hover:text-indigo-300 p-1.5 hover:bg-indigo-950/30 rounded-lg transition-colors"
                    title="Google Sheets හි විවෘත කරන්න"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 bg-slate-900/20 border border-dashed border-slate-800 rounded-xl mb-4 text-slate-400">
                <FileSpreadsheet className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-xs">කිසිදු Google Sheet එකක් තවම සම්බන්ධ කර නැත.</p>
                <p className="text-[10px] text-slate-500 mt-1">නව ගොනුවක් සාදන්න හෝ පහත ලැයිස්තුවෙන් තෝරන්න.</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {activeSpreadsheetId ? (
                <button
                  onClick={handleSaveToActiveSheet}
                  disabled={isSaving}
                  className="flex items-center gap-2 px-3.5 py-2 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-colors shadow-xs disabled:bg-indigo-400 cursor-pointer"
                >
                  {isSaving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CloudUpload className="w-3.5 h-3.5" />
                  )}
                  Sheets වෙත සුරකින්න (Save / Update)
                </button>
              ) : null}

              <button
                onClick={() => {
                  setNewSheetTitle(`Weekly Duty Roster - ${currentRoster.metadata.section || 'General'} - ${currentRoster.metadata.startDate || 'Roster'}`);
                  setShowNewSheetModal(true);
                }}
                disabled={isCreating}
                className="flex items-center gap-2 px-3.5 py-2 text-xs bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl font-medium transition-colors shadow-xs disabled:bg-slate-400 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                නව Sheet එකක් සාදන්න (Create New Sheet)
              </button>
            </div>
          </div>

          {/* Section 2: Recent Sheets List */}
          <div className="border border-slate-800/80 bg-slate-900/40 rounded-2xl p-4 flex flex-col h-[200px]">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-1.5">
                <FolderOpen className="w-4 h-4 text-slate-500" />
                මෑත කාලීන ලේඛන (Recent Sheets)
              </h3>
              <button
                onClick={fetchRosterFiles}
                disabled={isLoadingSheets}
                className="p-1 text-slate-500 hover:text-indigo-400 rounded-lg transition-colors"
                title="යාවත්කාලීන කරන්න"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSheets ? 'animate-spin text-indigo-400' : ''}`} />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 pr-1 text-xs space-y-1.5 custom-scrollbar">
              {isLoadingSheets ? (
                <div className="flex flex-col items-center justify-center py-8 text-slate-500">
                  <Loader2 className="w-5 h-5 animate-spin mb-1 text-indigo-400" />
                  <p className="text-[10px]">ගොනු සොයමින්...</p>
                </div>
              ) : sheets.length > 0 ? (
                sheets.map((sheet) => (
                  <div
                    key={sheet.id}
                    className={`p-2 border rounded-lg transition-all flex justify-between items-center ${
                      activeSpreadsheetId === sheet.id
                        ? 'bg-indigo-950/20 border-indigo-900/50 shadow-3xs'
                        : 'bg-slate-900 border-slate-800/60 hover:border-slate-700'
                    }`}
                  >
                    <button
                      onClick={() => handleLoadSheet(sheet.id, sheet.name)}
                      disabled={isLoadingFile}
                      className="text-left flex-1 min-w-0 mr-2"
                    >
                      <p className="font-medium text-slate-200 truncate">{sheet.name}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {sheet.modifiedTime ? new Date(sheet.modifiedTime).toLocaleDateString() : 'N/A'}
                      </p>
                    </button>
                    <a
                      href={sheet.webViewLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-500 hover:text-indigo-400 p-1 rounded"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-500 bg-slate-900 border border-slate-800/60 rounded-xl">
                  <p className="text-[10px]">කිසිදු ගොනුවක් හමු නොවීය.</p>
                  <p className="text-[9px] text-slate-500 mt-0.5">"Roster" නම සහිත ගොනු පමණක් පෙන්වයි.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/20 border border-slate-800/80 rounded-2xl p-6 text-center text-slate-400">
          <FileSpreadsheet className="w-10 h-10 text-indigo-500/20 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-white mb-1">Google Sheets සමඟ සමමුහුර්ත කිරීම අක්‍රියයි</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
            ඔබගේ රාජකාරි ලේඛන සුරැකීමට, විවෘත කිරීමට සහ Google Sheets සමඟ සෘජුව සම්බන්ධ වීමට කරුණාකර ඔබගේ Google ගිණුමෙන් ඇතුළු වන්න.
          </p>
          <button
            onClick={onLogin}
            disabled={isLoggingIn}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            {isLoggingIn ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileSpreadsheet className="w-4 h-4" />
            )}
            Google Sheets සම්බන්ධ කරන්න (Connect)
          </button>
        </div>
      )}

      {/* Create New Sheet Modal */}
      {showNewSheetModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-[#161618] rounded-3xl shadow-xl max-w-md w-full border border-slate-800 p-6">
            <h3 className="text-base font-semibold text-white mb-1">නව Google Sheet ගොනුවක් නිර්මාණය කිරීම</h3>
            <p className="text-xs text-slate-500 mb-4">ගොනුව සඳහා සුදුසු නමක් ඇතුළත් කරන්න. (Enter sheet name)</p>
            
            <input
              type="text"
              value={newSheetTitle}
              onChange={(e) => setNewSheetTitle(e.target.value)}
              placeholder="Roster File Name"
              className="w-full px-3 py-2 border border-slate-800 rounded-xl text-sm focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 mb-4 bg-slate-900 text-slate-200 placeholder:text-slate-600"
            />

            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setShowNewSheetModal(false)}
                className="px-3.5 py-2 border border-slate-800 text-slate-400 rounded-xl hover:bg-slate-900 transition-colors"
              >
                අවලංගු කරන්න (Cancel)
              </button>
              <button
                onClick={handleCreateNewSheet}
                disabled={isCreating || !newSheetTitle.trim()}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors flex items-center gap-1.5"
              >
                {isCreating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                නිර්මාණය කරන්න (Create)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
