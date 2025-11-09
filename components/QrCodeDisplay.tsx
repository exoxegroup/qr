
import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface QrCodeDisplayProps {
  data: string;
}

const QrCodeDisplay: React.FC<QrCodeDisplayProps> = ({ data }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current && data) {
      QRCode.toCanvas(canvasRef.current, data, {
        width: 256,
        margin: 2,
        color: {
          dark: '#FFFFFF', // White dots
          light: '#111827'  // gray-900 background
        }
      }, (error) => {
        if (error) console.error('QR Code generation failed:', error);
      });
    }
  }, [data]);

  return (
    <div className="p-4 bg-gray-900 inline-block rounded-lg shadow-lg border border-gray-700">
      <canvas ref={canvasRef} />
    </div>
  );
};

export default QrCodeDisplay;
