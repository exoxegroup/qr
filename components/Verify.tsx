import React, { useState, useCallback } from 'react';
import Scanner from './Scanner';
import VerificationResult from './VerificationResult';
import { VerificationResultData, RegistrationStatus, QrData, VehicleRecord } from '../types';
import { CameraIcon } from './icons';

const Verify: React.FC = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<VerificationResultData | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  const handleScanSuccess = useCallback(async (decodedText: string) => {
    setIsScanning(false);
    setScanError(null);

    try {
      const qrData = JSON.parse(decodedText) as QrData;
      if (!qrData.tokenId || !qrData.expiryDate) {
        throw new Error("Invalid QR code format.");
      }

      const response = await fetch(`/api/vehicles/${qrData.tokenId}`);

      if (response.ok) {
        const record = await response.json() as VehicleRecord;
        const isExpired = new Date() > new Date(record.expiryDate);

        let status = RegistrationStatus.VALID;
        if (record.status === RegistrationStatus.REVOKED) {
          status = RegistrationStatus.REVOKED;
        } else if (isExpired) {
          status = RegistrationStatus.EXPIRED;
        }

        setResult({
          status: status,
          record: record,
        });

      } else if (response.status === 404) {
         setResult({
          status: RegistrationStatus.UNKNOWN,
          record: null,
        });
      } else {
          throw new Error("Failed to verify vehicle.");
      }

    } catch (error) {
      console.error("Scan processing error:", error);
      setResult({ status: RegistrationStatus.UNKNOWN, record: null });
    }
  }, []);
  
  const handleScanError = useCallback((errorMessage: string) => {
      // This callback is often called for non-errors too, like "QR code not found".
      // We can choose to ignore these messages to avoid spamming the user.
      console.log(`QR Scanner Error: ${errorMessage}`);
      // Only set an error for persistent failures if needed.
  }, []);

  const reset = () => {
    setIsScanning(false);
    setResult(null);
    setScanError(null);
  };
  
  if (result) {
    return <VerificationResult result={result} onReset={reset} />;
  }

  if (isScanning) {
    return (
      <div className="flex flex-col items-center">
        <Scanner onSuccess={handleScanSuccess} onError={handleScanError} />
        <button
          onClick={() => setIsScanning(false)}
          className="mt-4 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg w-full max-w-sm"
        >
          Cancel Scan
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
        <h2 className="text-2xl font-bold mb-4 text-cyan-400">Verify Vehicle Registration</h2>
        <p className="text-gray-400 mb-8 max-w-xs">Tap the button to open the camera and scan the QR code affixed to the vehicle.</p>
        <button
          onClick={() => setIsScanning(true)}
          className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-4 px-6 rounded-full flex items-center justify-center gap-3 text-lg"
        >
            <CameraIcon size={24} />
            Start Scanning
        </button>
        {scanError && <p className="text-red-400 mt-4">{scanError}</p>}
    </div>
  );
};

export default Verify;