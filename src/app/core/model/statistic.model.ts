export interface StatisticsProfessionalDataPayload {
  id: string | null;
  totalActiveDependent: number;
  percentageGrowthComparedLastMonthDependents: string;
  totalAppointments: number;
  percentageGrowthComparedLastMonthAppointments: string;
  schedulesFuture: number;
  percentageGrowthComparedLastMonthSchedulesFuture: string;
  date: string;
  averageServiceRating: string;
  totalRevenueMonth: string;
  percentageGrowthComparedLastMonthTotalRevenue: string;
  totalRevenueDay: string;
  totalAppointmentsMonth: number;
  percentageGrowthComparedLastMonthAppointmentsMonth: string;
  totalAppointmentsDay: number;
  newCustomersMonth: number;
  percentageGrowthComparedLastMonthNewCustomers: string;
  newCustomersDay: number;
  workedHoursMonth: string;
  percentageGrowthComparedLastMonthNewWorkedHours: string;
  workedHoursDay: string;
  staffId: string;
  organizationId: string;
}

export interface StatisticsAdminDataPayload {
  id: string | null;
  totalActiveStaffs: number;
  totalActiveDependent: number;
  percentageGrowthComparedLastMonthDependents: string;
  totalAppointments: number;
  percentageGrowthComparedLastMonthAppointments: string;
  schedulesFuture: number;
  percentageGrowthComparedLastMonthSchedulesFuture: string;
  date: string;
  averageServiceRating: string;
  totalRevenueMonth: string;
  percentageGrowthComparedLastMonthTotalRevenue: string;
  totalRevenueDay: string;
  totalAppointmentsMonth: number;
  percentageGrowthComparedLastMonthAppointmentsMonth: string;
  totalAppointmentsDay: number;
  newCustomersMonth: number;
  percentageGrowthComparedLastMonthNewCustomers: string;
  newCustomersDay: number;
  workedHoursMonth: string;
  percentageGrowthComparedLastMonthNewWorkedHours: string;
  workedHoursDay: string;
  organizationId: string;
}
