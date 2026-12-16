import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import './Modal.css';

// Track open modals globally so stacked modals (e.g. ConfirmDialog over TeamDetailModal)
// keep scroll locked until the last modal closes and Escape only closes the topmost modal.
const openModalStack = [];
let savedBodyOverflow = null;
let savedHtmlOverflow = null;

export default function Modal({ isOpen, onClose, title, children, footer, maxWidth = '36rem', headerGlowIcon: GlowIcon, bannerColor, customHeader, theme, className, overlayClassName }) {
    const modalId = useId();
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!isOpen) return;

        if (openModalStack.length === 0) {
            savedBodyOverflow = document.body.style.overflow;
            savedHtmlOverflow = document.documentElement.style.overflow;
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';
        }
        openModalStack.push(modalId);

        const handleEsc = (e) => {
            if (e.key === 'Escape' && openModalStack[openModalStack.length - 1] === modalId) {
                onCloseRef.current?.();
            }
        };
        window.addEventListener('keydown', handleEsc);

        return () => {
            const idx = openModalStack.lastIndexOf(modalId);
            if (idx !== -1) {
                openModalStack.splice(idx, 1);
            }
            if (openModalStack.length === 0) {
                document.body.style.overflow = savedBodyOverflow ?? '';
                document.documentElement.style.overflow = savedHtmlOverflow ?? '';
                savedBodyOverflow = null;
                savedHtmlOverflow = null;
            }
            window.removeEventListener('keydown', handleEsc);
        };
    }, [isOpen, modalId]);

    if (!isOpen) return null;

    const currentTheme = theme || 'dark';

    const modalContent = (
        <div className={`modal-overlay theme-${currentTheme} ${overlayClassName || ''}`.trim()} role="dialog" aria-modal="true" onClick={onClose}>
            <div 
                className={`modal-container ${className || ''}`} 
                style={{ '--modal-max-width': maxWidth }}
                onClick={(e) => e.stopPropagation()}
            >
                {customHeader ? (
                    customHeader
                ) : bannerColor ? (
                    <div className="modal-team-banner" style={{ borderBottom: '1px solid var(--border)', padding: 'var(--sp-4) var(--sp-6)' }}>
                        <div className="modal-banner-header-content" style={{ display: 'flex', width: '100%', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div className="modal-banner-title-area" style={{ flex: 1 }}>
                                {title}
                            </div>
                            <button 
                                onClick={onClose} 
                                className="modal-close-btn" 
                                aria-label="Close"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="modal-header">
                        <h2 className="modal-header-title">
                            {GlowIcon && <GlowIcon className="w-5 h-5 text-blue-500" />}
                            {title}
                        </h2>
                        <button onClick={onClose} className="modal-close-btn" aria-label="Close">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                )}

                <div className="modal-body">
                    {children}
                </div>

                {footer && (
                    <div className="modal-footer">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
}
