import { Address } from './address.model';
import { Customer } from './customer.model';

export interface AppointmentsPayload {
  appointments: Appointment[];
  totalElements: number;
}
export interface Appointment {
  id: string;
  type: AppointmentType;
  orderId: string;
  startDateAppointment: string;
  startTimeAppointment: string;
  endDateAppointment: string;
  endTimeAppointment: string;
  startDateTimeAppointment: string | null;
  endDateTimeAppointment: string | null;
  customer: Customer;
  appointmentAddress: Address;
  createDate: string;
  createUserType: string | null;
  createUserId: string;
  updateDate: string | null;
  updateUserType: string | null;
  updateUserId: string | null;
  cancelUserType: string | null;
  cancelUserId: string | null;
  cancelDate: string | null;
  timeZoneAddressAppointment: string;
  note: string | null;
  country: string;
  organizationId: string;
  marketPlaceId: string | null;
  status: Status;
  amount: number;
  serviceTime: string;
  evaluation: number;
  cartId: string;
  cartDetail: CartDetail | null;
}

export interface AppointmentType {
  id: string;
  name: string;
  country: string;
}

export interface Status {
  id: string;
  name: string;
  languageId: string;
  enumerated: string;
  statusType: StatusType;
}

export interface StatusType {
  id: string;
  name: string;
  languageId: string;
  enumerated: string;
}

export interface CartDetail {
  organizationId: string;
  staffId: string;
  customerId: string;
  recipientId: string;
  recipientName: string;
  recipientDocument: string;
  entityShopping: string;
  entityShoppingId: string;
  entityShoppingName: string;
  discount: number;
  amount: number;
  time: string;
  tax: number;
  appointmentId: string | null;
  orderId: string | null;
}

export interface ShoppingService {
  service: Service;
  quantity: number;
  price: number;
  totalPrice: number;
  tax: number;
  time: string;
}

export interface Service {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  country: string;
  time: string;
  unitPrice: number;
  active: boolean;
  serviceTypeId: string;
  tax: number;
  staffId: string;
  specialtyId: string;
  atHome: boolean;
  onSite: boolean;
  online: boolean;
}
