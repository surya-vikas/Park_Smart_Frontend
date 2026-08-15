import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ScanLine, CameraOff } from 'lucide-react';
import { Modal } from './ui/Modal';

export default function QrScannerModal({ open, onClose, onScan, title = 'Scan QR Code' }) {
  const videoRef = useRef(null);
  const scannerRef = useRef(null);
  const handledRef = useRef(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const stopScanner = async () => {
    const scanner = scannerRef.current;
    scannerRef.current = null;
    if (scanner) {
      try {
        await scanner.stop();
        scanner.clear();
      } catch {
        // already stopped
      }
    }
  };

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    handledRef.current = false;
    setStatus('Starting camera...');
    setError('');

    const start = async () => {
      try {
        const scanner = new Html5Qrcode(videoRef.current);
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 220, height: 220 } },
          (decodedText) => {
            if (cancelled || handledRef.current) return;
            let bookingId = null;
            try {
              bookingId = JSON.parse(decodedText)?.bookingId || null;
            } catch {
              // not JSON
            }
            if (!bookingId) {
              const match = /PS\d+/i.exec(decodedText);
              bookingId = match ? match[0] : null;
            }
            if (!bookingId) {
              setError('This QR is not a ParkSmart booking');
              setStatus('');
              return;
            }
            handledRef.current = true;
            setStatus('Booking found!');
            onScan(bookingId);
          },
          () => {}
        );
        if (!cancelled) setStatus('Point the camera at the customer QR code');
      } catch (err) {
        if (!cancelled) {
          setError('Could not access the camera. Allow camera permission or enter the booking ID manually.');
          setStatus('');
        }
      }
    };

    start();

    return () => {
      cancelled = true;
      stopScanner();
    };
  }, [open]);

  return (
    <Modal open={open} onClose={() => { stopScanner(); onClose(); }} title={title}>
      <div className="space-y-4">
        <div
          ref={videoRef}
          className="relative mx-auto h-64 w-full overflow-hidden rounded-2xl bg-slate-900"
        />
        {status && (
          <p className="flex items-center justify-center gap-2 text-sm text-slate-600">
            <ScanLine className="h-4 w-4 text-brand-600" /> {status}
          </p>
        )}
        {error && (
          <p className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600">
            <CameraOff className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </p>
        )}
        <p className="text-center text-xs text-slate-400">
          The customer&apos;s booking QR auto-detects check-in (at entry) or check-out (at exit).
          Only bookings for your own parking are accepted.
        </p>
      </div>
    </Modal>
  );
}