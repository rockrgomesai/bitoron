/**
 * TypeScript types for OrgUnit and OfficerProfile
 */

export type OrgUnitType = 'HQ' | 'Division' | 'Office' | 'Section';

export interface OrgUnit {
  _id: string;
  name: string;
  code?: string;
  type: OrgUnitType;
  parentUnit?: {
    _id: string;
    name: string;
    code?: string;
    type: OrgUnitType;
  };
  level: number;
  address?: {
    street?: string;
    city?: string;
    district?: string;
    province?: string;
    country?: string;
    postalCode?: string;
  };
  contactInfo?: {
    phone?: string;
    email?: string;
    fax?: string;
  };
  headOfficer?: {
    _id: string;
    name: string;
  };
  isActive: boolean;
  establishedDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type OfficerRole = 'officer' | 'store_keeper' | 'admin';

export interface OfficerProfile {
  _id: string;
  name: string;
  orgUnit: {
    _id: string;
    name: string;
  };
  office: {
    _id: string;
    name: string;
  };
  designation: {
    _id: string;
    name: string;
  };
  email: string;
  role: OfficerRole;
  phoneOffice?: string;
  intercom?: string;
  roomNo?: string;
  mobile?: string;
  fax?: string;
  photo?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrgUnitTree extends OrgUnit {
  children: OrgUnitTree[];
}
