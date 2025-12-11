import { useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';
import { ErrorHandler } from '../utils/errorHandler';

export const useErrorHandler = () => {
  const { showError } = useToast();

  const handleError = useCallback((error: unknown, customMessage?: string) => {
    const appError = ErrorHandler.handleError(error);
    const message = customMessage || ErrorHandler.getUserFriendlyMessage(appError);
    
    console.error('Error occurred:', appError);
    showError(message);

    return appError;
  }, [showError]);

  return { handleError };
};
