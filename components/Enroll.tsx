import React, { useState, useCallback } from 'react';
import { QrData } from '../types';
import QrCodeDisplay from './QrCodeDisplay';
import { FileUpIcon, UserPlusIcon, CameraIcon } from './icons';
import { fileToDataUrl } from '../utils/file';

const InputField: React.FC<{
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
}> = ({ id, label, type, value, onChange, required }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
    <input
      type={type}
      id={id}
      value={value}
      onChange={onChange}
      required={required}
      className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:ring-cyan-500 focus:border-cyan-500"
    />
  </div>
);

const PhotoUpload: React.FC<{
  id: string;
  label: string;
  previewUrl: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  captureMode?: 'user' | 'environment';
}> = ({ id, label, previewUrl, onChange, captureMode }) => {
  const uploadInputId = `${id}-upload`;
  const cameraInputId = `${id}-camera`;

  return (
    <div className="text-center">
      <p className="block text-sm font-medium text-gray-300 mb-2">{label}</p>
      <div className="w-full h-32 bg-gray-700 border-2 border-dashed border-gray-500 rounded-lg flex items-center justify-center relative">
        {previewUrl ? (
          <img src={previewUrl} alt="Preview" className="h-full w-full object-cover rounded-lg" />
        ) : (
          <div className="flex items-center justify-center gap-4 text-gray-400">
            {/* Upload from device */}
            <label htmlFor={uploadInputId} className="cursor-pointer flex flex-col items-center p-2 hover:text-cyan-400 transition-colors">
              <FileUpIcon className="h-8 w-8" />
              <span className="text-xs mt-1">Upload</span>
            </label>
            <input type="file" id={uploadInputId} accept="image/*" className="sr-only" onChange={onChange} />
            
            {/* Take picture */}
            <label htmlFor={cameraInputId} className="cursor-pointer flex flex-col items-center p-2 hover:text-cyan-400 transition-colors">
              <CameraIcon className="h-8 w-8" />
              <span className="text-xs mt-1">Camera</span>
            </label>
            <input type="file" id={cameraInputId} accept="image/*" capture={captureMode} className="sr-only" onChange={onChange} />
          </div>
        )}
      </div>
    </div>
  );
};


const Enroll: React.FC = () => {
  const [formData, setFormData] = useState({
    ownerName: '',
    ownerPhone: '',
    vehicleType: 'Commercial Truck',
    plateNumber: '',
  });
  const [vehiclePhoto, setVehiclePhoto] = useState<string | null>(null);
  const [driverPhoto, setDriverPhoto] = useState<string | null>(null);
  const [generatedQrData, setGeneratedQrData] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  }, []);

  const handlePhotoChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<string | null>>) => {
    if (e.target.files && e.target.files[0]) {
      try {
        const dataUrl = await fileToDataUrl(e.target.files[0]);
        setter(dataUrl);
      } catch (err) {
        setError('Failed to read image file.');
      }
    }
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!vehiclePhoto || !driverPhoto) {
      setError("Vehicle and Driver photos are required.");
      return;
    }
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        vehiclePhotoUrl: vehiclePhoto,
        driverPhotoUrl: driverPhoto,
      };

      const response = await fetch('/api/vehicles', {
          method: 'POST',
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
      });

      if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to enroll vehicle.');
      }

      const qrData: QrData = await response.json(); // Expects { tokenId, expiryDate }
      setGeneratedQrData(JSON.stringify(qrData));

    } catch (err: any) {
      setError(err.message || "Failed to enroll vehicle. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, vehiclePhoto, driverPhoto]);

  if (generatedQrData) {
    return (
      <div className="flex flex-col items-center justify-center text-center">
        <h2 className="text-2xl font-bold text-green-400 mb-4">Enrollment Successful!</h2>
        <p className="mb-4 text-gray-300">Save or print this QR code and affix it to the vehicle.</p>
        <QrCodeDisplay data={generatedQrData} />
        <button
          onClick={() => {
            setGeneratedQrData(null);
            setFormData({ ownerName: '', ownerPhone: '', vehicleType: 'Commercial Truck', plateNumber: ''});
            setVehiclePhoto(null);
            setDriverPhoto(null);
          }}
          className="mt-6 bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg w-full max-w-sm"
        >
          Enroll Another Vehicle
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-center text-cyan-400">Enroll New Vehicle</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField id="ownerName" label="Owner Name" type="text" value={formData.ownerName} onChange={handleInputChange} required />
        <InputField id="ownerPhone" label="Owner Phone" type="tel" value={formData.ownerPhone} onChange={handleInputChange} required />
        <InputField id="plateNumber" label="Vehicle Plate / ID" type="text" value={formData.plateNumber} onChange={handleInputChange} required />
        <div>
          <label htmlFor="vehicleType" className="block text-sm font-medium text-gray-300 mb-1">Vehicle Type</label>
          <select id="vehicleType" value={formData.vehicleType} onChange={(e) => setFormData(prev => ({...prev, vehicleType: e.target.value}))} className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 text-white focus:ring-cyan-500 focus:border-cyan-500">
            <option>Commercial Truck</option>
            <option>Delivery Van</option>
            <option>Bus</option>
            <option>Tricycle</option>
            <option>Car</option>
            <option>Other</option>
          </select>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
            <PhotoUpload 
                id="vehicle-photo" 
                label="Vehicle Photo" 
                previewUrl={vehiclePhoto} 
                onChange={(e) => handlePhotoChange(e, setVehiclePhoto)}
                captureMode="environment"
            />
            <PhotoUpload 
                id="driver-photo" 
                label="Driver Photo" 
                previewUrl={driverPhoto} 
                onChange={(e) => handlePhotoChange(e, setDriverPhoto)} 
                captureMode="user"
            />
        </div>

        {error && <p className="text-red-400 text-sm text-center">{error}</p>}
        
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-500 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2"
        >
          <UserPlusIcon />
          {isSubmitting ? 'Registering...' : 'Generate QR & Register'}
        </button>
      </form>
    </div>
  );
};

export default Enroll;