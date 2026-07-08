export type ShiftValue = string;

export interface DayShifts {
  day: ShiftValue;
  night: ShiftValue;
}

export interface RosterRow {
  id: string;
  no: number;
  rank: string;
  officerNo: string;
  name: string;
  shifts: {
    [dayIndex: number]: DayShifts; // dayIndex 0 to 6 (Sunday to Saturday)
  };
}

export interface RosterMetadata {
  section: string;
  startDate: string;
  endDate: string;
}

export interface Roster {
  metadata: RosterMetadata;
  rows: RosterRow[];
}

export interface SheetFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}
