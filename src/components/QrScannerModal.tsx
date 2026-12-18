import React, { useEffect, useRef } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

interface QrScannerModalProps {
  onScanSuccess: (machineId: string) => void;
  onClose: () => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  onScanSuccess,
  onClose,
}) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 240, height: 240 } },
      false
    );

    scannerRef.current.render(
      (decodedText) => {
        scannerRef.current?.clear();
        onScanSuccess(decodedText.trim());
      },
      () => {
        // Ignore routine frame scan misses
      }
    );

    return () => {
      scannerRef.current?.clear().catch(() => {});
    };
  }, [onScanSuccess]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Scan Machine QR</h3>
          <button
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
        <div id="qr-reader" className="overflow-hidden rounded-xl" />
        <p className="mt-3 text-center text-xs text-slate-500">
          Point at the CNC Milling Machine (<code>cnc-01</code>) or Hydraulic Press (<code>press-01</code>) QR tag.
        </p>
      </div>
    </div>
  );
};