export type LocationStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "SUSPENDED"
  | "UNDER_MAINTENANCE"
  | "PENDING"
  | "CLOSED"
  | "ARCHIVED";

export type LocationType =
  | "HEADQUARTERS"
  | "REGIONAL_OFFICE"
  | "HOSPITAL"
  | "CLINIC"
  | "SPECIALIST_CENTER"
  | "DIAGNOSTIC_CENTER"
  | "LABORATORY"
  | "PHARMACY"
  | "WAREHOUSE"
  | "ADMIN_OFFICE"
  | "OTHER";

export interface GeographyRef {
  id: string;
  name: string;
}

export interface City {
  id: string;
  stateId: string;
  name: string;
  normalizedName: string;
  createdAt: string;
}

export interface State {
  id: string;
  countryId: string;
  name: string;
  normalizedName: string;
  isoCode: string;
  createdAt: string;
}

export interface Country {
  id: string;
  name: string;
  normalizedName: string;
  isoCode: string;
  createdAt: string;
}

export interface Tenant {
  id: string;
  name: string;
}

export interface LocationImage {
  id: string;
  locationId: string;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface ParentLocation {
  id: string;
  name: string;
  code: string;
}

export interface User {
  firstName: string;
  lastName: string;
  email: string;
  id: string;
}

export interface MemberCreatedBy {
  user: User;
}

export interface Location {
  id: string;
  addressLine1: string;
  name: string;
  addressLine2: string;
  city: City;
  code: string;
  isOperational: boolean;
  type: LocationType;
  phone: string;
  email: string;
  state: State;
  tenant: Tenant;
  status: string;
  country: Country;
  postalCode: string;
  timezone: string;
  locationImages: LocationImage[];
  parentLocation: ParentLocation | null;
  latitude: number | null;
  longitude: number | null;
  memberCreatedBy: MemberCreatedBy;
  _count: {
    departments: number;
    staffProfiles: number;
  };
}

// Each geography level accepts EITHER an existing id OR a new name —
// never both meaningfully at once. The backend prefers id when both
// are present, so the form only ever sends one per level.
export interface CreateLocationInput {
  name: string;
  type: LocationType;
  isOperational?: boolean;
  parentLocationId?: string;

  countryId?: string;
  countryName?: string;
  stateId?: string;
  stateName?: string;
  cityId?: string;
  cityName?: string;

  addressLine1?: string;
  addressLine2?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
}

export interface UpdateLocationInput extends Partial<CreateLocationInput> {
  status?: LocationStatus;
}
