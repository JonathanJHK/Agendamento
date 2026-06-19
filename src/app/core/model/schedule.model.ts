export interface Schedule {
  id: string;
  dayOfWeek: number;
  staffId: string;
  workPeriods: WorkPeriod[];
  dayOff: boolean;
  createUserId: string;
  updateUserId?: string;
  active: boolean;
}

export interface WorkPeriod {
  startTime: string;
  endTime: string;
}
