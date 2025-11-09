
import React, { useEffect } from 'react';
import { Html5QrcodeScanner, QrcodeErrorCallback, QrcodeSuccessCallback } from 'html5-qrcode';

interface ScannerProps {
  onSuccess: QrcodeSuccessCallback;
  onError: QrcodeErrorCallback;
}

const qrcodeRegionId = "html5qr-code-full-region";

const Scanner: React.FC<ScannerProps> = ({ onSuccess, onError }) => {
  useEffect(() => {
    const config = { 
      fps: 10, 
      qrbox: { width: 250, height: 250 },
      rememberLastUsedCamera: true,
      supportedScanTypes: [] // Use all supported scan types.
    };
    
    const html5QrcodeScanner = new Html5QrcodeScanner(qrcodeRegionId, config, false);
    html5QrcodeScanner.render(onSuccess, onError);

    return () => {
      html5QrcodeScanner.clear().catch(error => {
        console.error("Failed to clear html5QrcodeScanner.", error);
      });
    };
  }, [onSuccess, onError]);

  return <div id={qrcodeRegionId} className="w-full max-w-md rounded-lg overflow-hidden border-2 border-cyan-500"/>;
};

export default Scanner;
