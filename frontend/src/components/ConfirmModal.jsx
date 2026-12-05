import "./ConfirmModal.css";

function ConfirmModal({ isOpen, title, message, onConfirm, onCancel }) {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h3>{title || "Confirmation"}</h3>
        <p>{message || "Voulez-vous vraiment effectuer cette action ?"}</p>
        <div className="modal-actions">
          <button className="modal-btn-cancel" onClick={onCancel}>
            Annuler
          </button>
          <button className="modal-btn-confirm" onClick={onConfirm}>
            Confirmer
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;