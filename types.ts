export enum RegistrationStatus {
  VALID = 'VALID',
  EXPIRED = 'EXPIRED',
  REVOKED = 'REVOKED',
  UNKNOWN = 'UNKNOWN',
}

export interface VehicleRecord {
  tokenId: string;
  plateNumber: string;
  vehicleType: string;
  ownerName: string;
  ownerPhone: string;
  issueDate: string;
  expiryDate: string;
  vehiclePhotoUrl: string; // Data URL for simulation
  driverPhotoUrl: string;  // Data URL for simulation
  signature: string;
  status: RegistrationStatus;
}

export interface QrData {
  tokenId: string;
  expiryDate: string;
}

export enum AppView {
  ENROLL = 'ENROLL',
  VERIFY = 'VERIFY',
  RECORDS = 'RECORDS',
}

export interface VerificationResultData {
  status: RegistrationStatus;
  record: VehicleRecord | null;
}