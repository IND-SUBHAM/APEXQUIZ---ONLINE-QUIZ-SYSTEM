import React, { createContext, useContext, useState } from "react";

const DialogContext = createContext(null);

export function DialogProvider({ children }) {
  const [dialog, setDialog] = useState(null);

  const showConfirm = ({
    title = 'Are you sure?',
    message = "",
    okText = "OK",
    cancelText = "Cancel"
  }) => {
    return new Promise((resolve) => {
      setDialog({
        type: "confirm",
        title,
        message,
        okText,
        cancelText,
        onConfirm: () => {
          setDialog(null);
          resolve(true);
        },
        onCancel: () => {
          setDialog(null);
          resolve(false);
        }
      });
    });
  };

  const showAlert = ({
    title = "Notice",
    message = "",
    okText = "OK"
  }) => {
    return new Promise((resolve) => {
      setDialog({
        type: "alert",
        title,
        message,
        okText,
        onConfirm: () => {
          setDialog(null);
          resolve(true);
        }
      });
    });
  };

  return (
    <DialogContext.Provider value={{ showConfirm, showAlert }}>
      {children}
      {dialog && (
        <div
          className="glass-dialog-backdrop"
          onClick={dialog.type === "confirm" ? dialog.onCancel : dialog.onConfirm}
        >
          <div className="glass-dialog-card" onClick={(e) => e.stopPropagation()}>
            <span className="glass-dialog-host">
              {typeof window !== "undefined" ? window.location.host : "localhost:5173"} says
            </span>

            <h3 className="glass-dialog-title">{dialog.title}</h3>

            {dialog.message && (
              <p className="glass-dialog-message">{dialog.message}</p>
            )}

            <div className="glass-dialog-buttons">
              <button
                type="button"
                className="glass-dialog-btn ok-btn"
                onClick={dialog.onConfirm}
                autoFocus
              >
                {dialog.okText}
              </button>
              {dialog.type === "confirm" && (
                <button
                  type="button"
                  className="glass-dialog-btn cancel-btn"
                  onClick={dialog.onCancel}
                >
                  {dialog.cancelText}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error("useDialog must be used within DialogProvider");
  }
  return context;
}

