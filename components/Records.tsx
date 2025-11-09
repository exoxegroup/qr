import React, { useState, useEffect, useCallback } from 'react';
import { VehicleRecord, RegistrationStatus, QrData } from '../types';
import { QrCodeIcon } from './icons';
import QrModal from './QrModal';

const Records: React.FC = () => {
  const [records, setRecords] = useState<VehicleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecordQr, setSelectedRecordQr] = useState<{qrData: string, title: string} | null>(null);

  const fetchRecords = useCallback(async () => {
    setLoading(true);
    try {
        const response = await fetch('/api/vehicles');
        if (!response.ok) {
            throw new Error('Failed to fetch records.');
        }
        const data = await response.json();
        setRecords(data);
    } catch (error) {
        console.error(error);
        // Optionally set an error state to display to the user
    } finally {
        setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const toggleStatus = useCallback(async (record: VehicleRecord) => {
    const newStatus = record.status === RegistrationStatus.VALID ? RegistrationStatus.REVOKED : RegistrationStatus.VALID;
    
    try {
        const response = await fetch(`/api/vehicles/${record.tokenId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: newStatus }),
        });
        if (!response.ok) {
            throw new Error('Failed to update status.');
        }
        // Refresh the list to show the change
        fetchRecords();
    } catch (error) {
        console.error("Failed to toggle status:", error);
        // Optionally show an error to the user
    }
  }, [fetchRecords]);

  const handleShowQr = (record: VehicleRecord) => {
    const qrData: QrData = {
      tokenId: record.tokenId,
      expiryDate: record.expiryDate,
    };
    setSelectedRecordQr({
        qrData: JSON.stringify(qrData),
        title: `Plate: ${record.plateNumber}`
    });
  };

  if (loading) {
    return <div className="text-center text-gray-400">Loading records...</div>;
  }

  if (records.length === 0) {
    return <div className="text-center text-gray-400 mt-8">
        <h3 className="text-lg font-semibold">No Vehicle Records Found</h3>
        <p className="text-sm">Use the 'Enroll' tab to register a new vehicle.</p>
    </div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-center text-cyan-400">Manage Records</h2>
      <div className="space-y-3">
        {records.map((record) => (
          <div key={record.tokenId} className="bg-gray-800 p-3 rounded-lg flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <img src={record.vehiclePhotoUrl} alt="Vehicle" className="w-16 h-16 object-cover rounded-md border-2 border-gray-600"/>
              <div>
                <p className="font-bold text-white">{record.plateNumber}</p>
                <p className="text-sm text-gray-400">{record.ownerName}</p>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    record.status === RegistrationStatus.VALID ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                }`}>
                  {record.status}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <button
                onClick={() => toggleStatus(record)}
                className={`text-sm font-bold py-1 px-3 rounded-md w-24 text-center transition-colors ${
                  record.status === RegistrationStatus.VALID ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                } text-white`}
              >
                {record.status === RegistrationStatus.VALID ? 'Disable' : 'Enable'}
              </button>
              <button onClick={() => handleShowQr(record)} className="text-cyan-400 hover:text-cyan-300 p-1">
                <QrCodeIcon size={24} />
              </button>
            </div>
          </div>
        ))}
      </div>
      {selectedRecordQr && (
        <QrModal 
            qrData={selectedRecordQr.qrData}
            title={selectedRecordQr.title}
            onClose={() => setSelectedRecordQr(null)}
        />
      )}
    </div>
  );
};

export default Records;