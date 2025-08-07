
import React, { useEffect } from 'react';
import { UploadStatus } from '../types';
import { CheckCircleIcon, XCircleIcon } from './Icons';

interface ToastProps {
  status: UploadStatus;
  onClose: () => void;
}

const toastConfig = {
  success: {
    icon: CheckCircleIcon,
    bgClass: 'bg-green-500/90',
    textClass: 'text-white',
  },
  error: {
    icon: XCircleIcon,
    bgClass: 'bg-red-500/90',
    textClass: 'text-white',
  },
};

const Toast: React.FC<ToastProps> = ({ status, onClose }) => {
  useEffect(() => {
    if (!status.type) return;

    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [status, onClose]);

  if (!status.type) return null;

  const config = toastConfig[status.type];
  const Icon = config.icon;

  return (
    <div
      className={`fixed top-5 right-5 z-50 flex items-center w-full max-w-xs p-4 space-x-4 text-gray-500 ${config.bgClass} divide-x divide-gray-200/20 rounded-lg shadow-2xl backdrop-blur-sm`}
      role="alert"
    >
      <Icon className={`w-8 h-8 ${config.textClass}`} />
      <div className={`pl-4 text-sm font-normal ${config.textClass}`}>{status.message}</div>
    </div>
  );
};

export default Toast;
