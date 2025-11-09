
import React from 'react';
import { VerificationResultData, RegistrationStatus } from '../types';
import { CheckCircleIcon, XCircleIcon, AlertTriangleIcon } from './icons';

interface VerificationResultProps {
  result: VerificationResultData;
  onReset: () => void;
}

const StatusDisplay: React.FC<{ status: RegistrationStatus }> = ({ status }) => {
  const statusConfig = {
    [RegistrationStatus.VALID]: {
      text: 'Registration Valid',
      icon: <CheckCircleIcon className="h-16 w-16 text-green-400" />,
      bgColor: 'bg-green-500/10',
      textColor: 'text-green-400',
    },
    [RegistrationStatus.EXPIRED]: {
      text: 'Registration Expired',
      icon: <AlertTriangleIcon className="h-16 w-16 text-yellow-400" />,
      bgColor: 'bg-yellow-500/10',
      textColor: 'text-yellow-400',
    },
    [RegistrationStatus.UNKNOWN]: {
      text: 'Vehicle Not Found',
      icon: <XCircleIcon className="h-16 w-16 text-red-400" />,
      bgColor: 'bg-red-500/10',
      textColor: 'text-red-400',
    },
    [RegistrationStatus.REVOKED]: {
      text: 'Registration Revoked',
      icon: <XCircleIcon className="h-16 w-16 text-red-400" />,
      bgColor: 'bg-red-500/10',
      textColor: 'text-red-400',
    },
  };
  
  const config = statusConfig[status];

  return (
    <div className={`p-6 rounded-lg ${config.bgColor} flex flex-col items-center text-center`}>
      {config.icon}
      <h2 className={`mt-4 text-2xl font-bold ${config.textColor}`}>{config.text}</h2>
    </div>
  );
};

const VehicleDetails: React.FC<{ record: VerificationResultData['record'] }> = ({ record }) => {
  if (!record) return null;

  return (
    <div className="w-full mt-6 bg-gray-800 p-4 rounded-lg space-y-3">
        <h3 className="text-lg font-semibold text-cyan-400 mb-3 text-center">Vehicle Information</h3>
        <div className="flex items-center gap-4">
            <img src={record.vehiclePhotoUrl} alt="Vehicle" className="w-24 h-24 object-cover rounded-md border-2 border-gray-600"/>
            <div className="text-sm">
                <p><span className="font-semibold text-gray-400">Plate:</span> {record.plateNumber}</p>
                <p><span className="font-semibold text-gray-400">Type:</span> {record.vehicleType}</p>
                <p><span className="font-semibold text-gray-400">Expires:</span> {new Date(record.expiryDate).toLocaleDateString()}</p>
            </div>
        </div>
    </div>
  );
};


const VerificationResult: React.FC<VerificationResultProps> = ({ result, onReset }) => {
  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto">
      <StatusDisplay status={result.status} />
      
      <VehicleDetails record={result.record} />

      {result.status !== RegistrationStatus.VALID && result.record === null && (
          <p className="text-center text-gray-400 mt-4">
              This QR code is not recognized by the system. The vehicle may be unregistered, or your local data may be out of sync. Advise driver to register or present manual documentation.
          </p>
      )}

      {result.status === RegistrationStatus.EXPIRED && (
           <p className="text-center text-yellow-400 mt-4">
              This vehicle's registration has expired. Deny entry and advise driver to renew their registration.
          </p>
      )}
      
      <div className="w-full mt-8 space-y-3">
        {result.status !== RegistrationStatus.VALID && (
          <>
            <button className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-4 rounded-lg">
              Flag / Report Incident
            </button>
            <button className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-4 rounded-lg">
              Request Temporary Pass
            </button>
          </>
        )}
        <button
          onClick={onReset}
          className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-4 rounded-lg"
        >
          Scan Another Vehicle
        </button>
      </div>
    </div>
  );
};

export default VerificationResult;
