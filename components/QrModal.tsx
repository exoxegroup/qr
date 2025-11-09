import React, { useRef, useCallback } from 'react';
import QrCodeDisplay from './QrCodeDisplay';
import { XCircleIcon } from './icons';

interface QrModalProps {
  qrData: string;
  onClose: () => void;
  title: string;
}

const QrModal: React.FC<QrModalProps> = ({ qrData, onClose, title }) => {
  const qrRef = useRef<HTMLDivElement>(null);

  const handlePrint = useCallback(() => {
    const printContents = qrRef.current?.innerHTML;
    const originalContents = document.body.innerHTML;
    if (printContents) {
      document.body.innerHTML = `<html><head><title>Print QR Code</title></head><body style="display:flex; flex-direction:column; justify-content:center; align-items:center; height:100vh;"><h2>${title}</h2>${printContents}</body></html>`;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload(); 
    }
  }, [title]);

  const handleShare = useCallback(async () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (canvas && navigator.share) {
      canvas.toBlob(async (blob) => {
        if (blob) {
          try {
            await navigator.share({
              files: [new File([blob], 'vehicle-qr.png', { type: 'image/png' })],
              title: 'Vehicle Registration QR Code',
              text: `QR Code for ${title}`,
            });
          } catch (error) {
            console.error('Sharing failed', error);
          }
        }
      }, 'image/png');
    } else {
      alert('Web Share API is not supported in your browser.');
    }
  }, [title]);


  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-sm text-center relative animate-fade-in">
        <style>{`
          @keyframes fade-in {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          .animate-fade-in { animation: fade-in 0.2s ease-out; }
        `}</style>
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-white">
          <XCircleIcon size={24} />
        </button>
        <h3 className="text-xl font-bold text-cyan-400 mb-4">{title}</h3>
        <p className="text-gray-300 mb-4">Print or Share this QR Code.</p>
        <div ref={qrRef} className="printable-qr">
            <QrCodeDisplay data={qrData} />
        </div>
        <div className="mt-6 flex flex-col space-y-3">
            <button onClick={handlePrint} className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-lg">
                Print
            </button>
            {navigator.share && (
                <button onClick={handleShare} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-lg">
                    Share
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default QrModal;
