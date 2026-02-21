import { useState, useCallback, createContext, useContext } from 'react';
import './ConfirmDialog.css';

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
    const [state, setState] = useState(null);

    const confirm = useCallback((options) => {
        return new Promise((resolve) => {
            setState({ ...options, resolve });
        });
    }, []);

    const handleConfirm = () => {
        setState((s) => ({ ...s, closing: true }));
        setTimeout(() => {
            state?.resolve(true);
            setState(null);
        }, 200);
    };

    const handleCancel = () => {
        setState((s) => ({ ...s, closing: true }));
        setTimeout(() => {
            state?.resolve(false);
            setState(null);
        }, 200);
    };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}
            {state && (
                <div
                    className={`confirm-overlay ${state.closing ? 'closing' : ''}`}
                    onClick={(e) => { if (e.target === e.currentTarget) handleCancel(); }}
                    role="alertdialog"
                    aria-label={state.title || 'Confirm'}
                >
                    <div className="confirm-panel">
                        {state.icon && <div className="confirm-icon">{state.icon}</div>}
                        <h3 className="confirm-title">{state.title || 'Are you sure?'}</h3>
                        {state.message && <p className="confirm-message">{state.message}</p>}
                        <div className="confirm-footer">
                            <button className="confirm-btn-cancel" onClick={handleCancel}>
                                {state.cancelLabel || 'Cancel'}
                            </button>
                            <button
                                className={`confirm-btn-action ${state.danger ? 'danger' : ''}`}
                                onClick={handleConfirm}
                                autoFocus
                            >
                                {state.confirmLabel || 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </ConfirmContext.Provider>
    );
}

export function useConfirm() {
    const ctx = useContext(ConfirmContext);
    if (!ctx) throw new Error('useConfirm must be used within a ConfirmProvider');
    return ctx;
}
