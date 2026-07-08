import { Roster, RosterRow, RosterMetadata, SheetFile } from '../types';

/**
 * Lists Google Sheet files from the user's Drive that contain "Roster" in the name
 */
export async function listRosterSheets(accessToken: string): Promise<SheetFile[]> {
  const query = encodeURIComponent("mimeType = 'application/vnd.google-apps.spreadsheet' and name contains 'Roster' and trashed = false");
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,modifiedTime,webViewLink)&orderBy=modifiedTime desc`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to list roster files from Google Drive');
  }

  const data = await res.json();
  return data.files || [];
}

/**
 * Creates a new blank Google Sheet with a specific title
 */
export async function createRosterSheet(accessToken: string, title: string): Promise<string> {
  const url = 'https://sheets.googleapis.com/v4/spreadsheets';
  
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: title,
      },
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to create Google Sheet');
  }

  const data = await res.json();
  return data.spreadsheetId;
}

/**
 * Saves roster data to a Google Sheet and formats it beautifully
 */
export async function saveRosterData(
  accessToken: string,
  spreadsheetId: string,
  roster: Roster
): Promise<void> {
  const { metadata, rows } = roster;

  // 1. Prepare values grid
  // Row 1: Section
  // Row 2: Date range
  // Row 3: Header 1 (Days)
  // Row 4: Header 2 (Shifts)
  // Row 5+: Data rows
  const values: string[][] = [
    [`අංශය - ${metadata.section || '..................'}`],
    [`${metadata.startDate || 'YYYY/MM/DD'} සිට ${metadata.endDate || 'YYYY/MM/DD'} දක්වා සතිය`],
    [
      'අනු අංකය',
      'නිලය', // Column B
      'නිල අංකය', // Column C
      'නම',   // Column D
      'ඉරිදා', '',       // Sunday (Cols E, F)
      'සඳුදා', '',       // Monday (Cols G, H)
      'අඟහරුවාදා', '',  // Tuesday (Cols I, J)
      'බදාදා', '',       // Wednesday (Cols K, L)
      'බ්‍රහස්පතින්දා', '', // Thursday (Cols M, N)
      'සිකුරාදා', '',    // Friday (Cols O, P)
      'සෙනසුරාදා', ''   // Saturday (Cols Q, R)
    ],
    [
      '',
      '',
      '',
      '',
      'දිවා', 'රාත්‍රී', // Sun
      'දිවා', 'රාත්‍රී', // Mon
      'දිවා', 'රාත්‍රී', // Tue
      'දිවා', 'රාත්‍රී', // Wed
      'දිවා', 'රාත්‍රී', // Thu
      'දිවා', 'රාත්‍රී', // Fri
      'දිවා', 'රාත්‍රී'  // Sat
    ]
  ];

  // Add rows
  rows.forEach((row, idx) => {
    const rowValues = [
      (idx + 1).toString(),
      row.rank || '',
      row.officerNo || '',
      row.name || ''
    ];

    // Days 0 to 6
    for (let day = 0; day < 7; day++) {
      const dayShifts = row.shifts[day] || { day: '', night: '' };
      rowValues.push(dayShifts.day || '');
      rowValues.push(dayShifts.night || '');
    }

    values.push(rowValues);
  });

  // Write values using Sheets values.update
  const range = `Sheet1!A1:R${values.length}`;
  const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;

  const writeRes = await fetch(writeUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      range,
      majorDimension: 'ROWS',
      values,
    }),
  });

  if (!writeRes.ok) {
    const err = await writeRes.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to save roster data to Google Sheet');
  }

  // 2. Format the spreadsheet to look professional and authentic (similar to the UI/Image)
  const formatUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`;

  // Merge requests for days of the week in row 3 (which is index 2)
  const mergeRequests = Array.from({ length: 7 }).map((_, i) => ({
    mergeCells: {
      range: {
        sheetId: 0,
        startRowIndex: 2,
        endRowIndex: 3,
        startColumnIndex: 4 + i * 2,
        endColumnIndex: 6 + i * 2,
      },
      mergeType: 'MERGE_ALL',
    },
  }));

  // Auto-fit column widths or set specific widths
  const columnWidthRequests = [
    {
      updateDimensionProperties: {
        range: {
          sheetId: 0,
          dimension: 'COLUMNS',
          startIndex: 0,
          endIndex: 1, // Column A (No.)
        },
        properties: { pixelSize: 60 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: {
          sheetId: 0,
          dimension: 'COLUMNS',
          startIndex: 1,
          endIndex: 2, // Column B (Rank)
        },
        properties: { pixelSize: 90 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: {
          sheetId: 0,
          dimension: 'COLUMNS',
          startIndex: 2,
          endIndex: 3, // Column C (Officer No.)
        },
        properties: { pixelSize: 80 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: {
          sheetId: 0,
          dimension: 'COLUMNS',
          startIndex: 3,
          endIndex: 4, // Column D (Name)
        },
        properties: { pixelSize: 180 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: {
          sheetId: 0,
          dimension: 'COLUMNS',
          startIndex: 4,
          endIndex: 18, // Columns E to R (Shifts)
        },
        properties: { pixelSize: 55 },
        fields: 'pixelSize',
      },
    },
  ];

  // Stylings request: Headers format, background colors, alignments, borders
  const repeatCellRequests = [
    // Header Row 1 formatting (Large, Bold, Centered)
    {
      repeatCell: {
        range: {
          sheetId: 0,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: 18,
        },
        cell: {
          userEnteredFormat: {
            horizontalAlignment: 'LEFT',
            textFormat: { fontSize: 13, bold: true },
          },
        },
        fields: 'userEnteredFormat(horizontalAlignment,textFormat)',
      },
    },
    // Header Row 2 formatting
    {
      repeatCell: {
        range: {
          sheetId: 0,
          startRowIndex: 1,
          endRowIndex: 2,
          startColumnIndex: 0,
          endColumnIndex: 18,
        },
        cell: {
          userEnteredFormat: {
            horizontalAlignment: 'LEFT',
            textFormat: { fontSize: 11, bold: true, italic: true },
          },
        },
        fields: 'userEnteredFormat(horizontalAlignment,textFormat)',
      },
    },
    // Row 3 (Day Headers) formatting (Merged, grey background, bold)
    {
      repeatCell: {
        range: {
          sheetId: 0,
          startRowIndex: 2,
          endRowIndex: 3,
          startColumnIndex: 0,
          endColumnIndex: 18,
        },
        cell: {
          userEnteredFormat: {
            horizontalAlignment: 'CENTER',
            verticalAlignment: 'MIDDLE',
            backgroundColor: { red: 0.95, green: 0.95, blue: 0.95 },
            textFormat: { fontSize: 10, bold: true },
          },
        },
        fields: 'userEnteredFormat(horizontalAlignment,verticalAlignment,backgroundColor,textFormat)',
      },
    },
    // Row 4 Day shift headers (Blue bg)
    ...Array.from({ length: 7 }).map((_, i) => ({
      repeatCell: {
        range: {
          sheetId: 0,
          startRowIndex: 3,
          endRowIndex: 4,
          startColumnIndex: 4 + i * 2,
          endColumnIndex: 5 + i * 2,
        },
        cell: {
          userEnteredFormat: {
            horizontalAlignment: 'CENTER',
            backgroundColor: { red: 0.0, green: 0.63, blue: 0.91 }, // #00a2e8
            textFormat: { fontSize: 9, bold: true, textColor: { red: 1, green: 1, blue: 1 } },
          },
        },
        fields: 'userEnteredFormat(horizontalAlignment,backgroundColor,textFormat)',
      },
    })),
    // Row 4 Night shift headers (Red bg)
    ...Array.from({ length: 7 }).map((_, i) => ({
      repeatCell: {
        range: {
          sheetId: 0,
          startRowIndex: 3,
          endRowIndex: 4,
          startColumnIndex: 5 + i * 2,
          endColumnIndex: 6 + i * 2,
        },
        cell: {
          userEnteredFormat: {
            horizontalAlignment: 'CENTER',
            backgroundColor: { red: 1.0, green: 0.1, blue: 0.1 }, // #ff1a1a
            textFormat: { fontSize: 9, bold: true, textColor: { red: 1, green: 1, blue: 1 } },
          },
        },
        fields: 'userEnteredFormat(horizontalAlignment,backgroundColor,textFormat)',
      },
    })),
    // Data rows cells centering & borders
    {
      repeatCell: {
        range: {
          sheetId: 0,
          startRowIndex: 4,
          endRowIndex: 4 + rows.length,
          startColumnIndex: 0,
          endColumnIndex: 18,
        },
        cell: {
          userEnteredFormat: {
            horizontalAlignment: 'CENTER',
            verticalAlignment: 'MIDDLE',
            borders: {
              top: { style: 'SOLID', color: { red: 0.8, green: 0.8, blue: 0.8 } },
              bottom: { style: 'SOLID', color: { red: 0.8, green: 0.8, blue: 0.8 } },
              left: { style: 'SOLID', color: { red: 0.8, green: 0.8, blue: 0.8 } },
              right: { style: 'SOLID', color: { red: 0.8, green: 0.8, blue: 0.8 } },
            },
          },
        },
        fields: 'userEnteredFormat(horizontalAlignment,verticalAlignment,borders)',
      },
    },
    // Left-align rank, officerNo, & name column cells in data rows
    {
      repeatCell: {
        range: {
          sheetId: 0,
          startRowIndex: 4,
          endRowIndex: 4 + rows.length,
          startColumnIndex: 1,
          endColumnIndex: 4,
        },
        cell: {
          userEnteredFormat: {
            horizontalAlignment: 'LEFT',
          },
        },
        fields: 'userEnteredFormat(horizontalAlignment)',
      },
    },
  ];

  const body = {
    requests: [
      ...mergeRequests,
      ...columnWidthRequests,
      ...repeatCellRequests,
    ],
  };

  const formatRes = await fetch(formatUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!formatRes.ok) {
    console.warn('Formatting failed, but data was saved.', await formatRes.text().catch(() => ''));
  }
}

/**
 * Loads and parses roster data from a Google Sheet
 */
export async function loadRosterData(
  accessToken: string,
  spreadsheetId: string
): Promise<Roster> {
  const range = 'Sheet1!A1:R200'; // Fetch up to 200 rows of roster including Column R
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to read spreadsheet values');
  }

  const data = await res.json();
  const values: string[][] = data.values || [];

  if (values.length < 4) {
    throw new Error('Spreadsheet has invalid format. Please choose a sheet created by this app.');
  }

  // 1. Parse Section
  let section = '';
  const sectionRow = values[0][0] || '';
  if (sectionRow.includes('අංශය - ')) {
    section = sectionRow.replace('අංශය - ', '').trim();
  } else {
    section = sectionRow.trim();
  }

  // 2. Parse Date Range
  let startDate = '';
  let endDate = '';
  const dateRow = values[1][0] || '';
  // Format is "YYYY-MM-DD සිට YYYY-MM-DD දක්වා සතිය" or similar
  const match = dateRow.match(/(\d{4}[-/]\d{2}[-/]\d{2})\s+සිට\s+(\d{4}[-/]\d{2}[-/]\d{2})/);
  if (match) {
    startDate = match[1].replace(/\//g, '-');
    endDate = match[2].replace(/\//g, '-');
  } else {
    // Attempt standard ISO or direct dates
    const parts = dateRow.split(' සිට ');
    if (parts.length === 2) {
      startDate = parts[0].trim();
      endDate = parts[1].replace(' දක්වා සතිය', '').trim();
    }
  }

  // 3. Parse Rows (from Row 5, index 4)
  const rows: RosterRow[] = [];
  const hasRank = values[2] && values[2][1] === 'නිලය';
  const hasOfficerNo = values[2] && values[2][2] === 'නිල අංකය';

  for (let idx = 4; idx < values.length; idx++) {
    const rValues = values[idx];
    if (!rValues || rValues.length < 2) continue; // Skip empty rows

    const serialStr = rValues[0] || '';
    let rank = '';
    let officerNo = '';
    let name = '';
    let shiftStartCol = 2;

    if (hasRank && hasOfficerNo) {
      rank = rValues[1] || '';
      officerNo = rValues[2] || '';
      name = rValues[3] || '';
      shiftStartCol = 4;
    } else if (hasRank) {
      rank = rValues[1] || '';
      name = rValues[2] || '';
      shiftStartCol = 3;
    } else {
      name = rValues[1] || '';
      shiftStartCol = 2;
    }

    if (!name && !rank && !officerNo && !serialStr) continue; // Skip completely empty row lines

    const shifts: { [dayIndex: number]: { day: string; night: string } } = {};
    for (let day = 0; day < 7; day++) {
      const colIdx = shiftStartCol + day * 2;
      const dayVal = rValues[colIdx] || '';
      const nightVal = rValues[colIdx + 1] || '';
      shifts[day] = {
        day: dayVal,
        night: nightVal,
      };
    }

    rows.push({
      id: `loaded-${idx}-${Date.now()}-${Math.random()}`,
      no: parseInt(serialStr, 10) || (idx - 3),
      rank: rank,
      officerNo: officerNo,
      name: name,
      shifts,
    });
  }

  return {
    metadata: {
      section,
      startDate: startDate || new Date().toISOString().split('T')[0],
      endDate: endDate || new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    },
    rows,
  };
}
