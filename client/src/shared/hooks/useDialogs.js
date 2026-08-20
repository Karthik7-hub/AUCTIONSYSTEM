import { useState, useCallback } from 'react';

/**
 * Reusable custom hook for triggering ConfirmDialog and AlertDialog
 */
export function useDialogs() {
    const [confirmDialog, setConfirmDialog] = useState({
        isOpen: false,
        title: '',
        message: '',
        type: 'danger',
        confirmText: 'Confirm',
        onConfirm: () => { }
    });

    const [alertDialog, setAlertDialog] = useState({
        isOpen: false,
        title: '',
        message: '',
        type: 'info'
    });

    const showConfirm = useCallback((titleOrOpts, message, type = 'danger', confirmText = 'Confirm', onConfirm) => {
        if (typeof titleOrOpts === 'object') {
            setConfirmDialog({
                isOpen: true,
                title: titleOrOpts.title || '',
                message: titleOrOpts.message || '',
                type: titleOrOpts.type || 'danger',
                confirmText: titleOrOpts.confirmText || 'Confirm',
                onConfirm: titleOrOpts.onConfirm || (() => { })
            });
        } else {
            setConfirmDialog({
                isOpen: true,
                title: titleOrOpts,
                message,
                type,
                confirmText,
                onConfirm: onConfirm || (() => { })
            });
        }
    }, []);

    const showAlert = useCallback((titleOrOpts, message, type = 'info') => {
        if (typeof titleOrOpts === 'object') {
            setAlertDialog({
                isOpen: true,
                title: titleOrOpts.title || '',
                message: titleOrOpts.message || '',
                type: titleOrOpts.type || 'info'
            });
        } else {
            setAlertDialog({
                isOpen: true,
                title: titleOrOpts,
                message,
                type
            });
        }
    }, []);

    const closeConfirm = useCallback(() => {
        setConfirmDialog(prev => ({ ...prev, isOpen: false }));
    }, []);

    const closeAlert = useCallback(() => {
        setAlertDialog(prev => ({ ...prev, isOpen: false }));
    }, []);

    return {
        confirmDialog,
        alertDialog,
        showConfirm,
        showAlert,
        closeConfirm,
        closeAlert
    };
}

export default useDialogs;
