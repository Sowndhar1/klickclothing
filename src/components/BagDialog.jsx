import { useEffect, useRef } from 'react';
import { useBag } from '../context/BagContext';

export default function BagDialog() {
  const {
    resolvedRows,
    subtotal,
    isOpen,
    closeBag,
    remove,
    exportShortlist,
    toast,
    USD,
  } = useBag();

  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const handleDialogClick = (e) => {
    const dialog = dialogRef.current;
    if (!dialog || e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    const inside =
      e.clientX >= r.left &&
      e.clientX <= r.right &&
      e.clientY >= r.top &&
      e.clientY <= r.bottom;
    if (!inside) closeBag();
  };

  return (
    <>
      <dialog
        ref={dialogRef}
        id="bag-dialog"
        aria-labelledby="bag-dialog-title"
        onClose={closeBag}
        onClick={handleDialogClick}
      >
        <div className="bag-heading">
          <h2 id="bag-dialog-title">Your styling bag</h2>
          <button id="close-bag" type="button" aria-label="Close styling bag" onClick={closeBag}>
            ×
          </button>
        </div>
        <p className="bag-note">
          A local klickclothing outfit shortlist. No payment or order is collected here.
        </p>

        <div id="bag-items">
          {resolvedRows.length === 0 ? (
            <p className="bag-note">
              Your styling bag is empty. Choose a size beside a piece to save it.
            </p>
          ) : (
            resolvedRows.map(({ id, quantity, item, variant, href }) => (
              <div className="bag-row" key={id}>
                <img src={item.image} alt={item.name} width={60} height={80} />
                <div>
                  <h3>{item.name}</h3>
                  <p>
                    Size {variant.o[0] || ''} · Quantity {quantity} · {USD.format(item.price)}
                  </p>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    View on klickclothing ↗
                  </a>
                </div>
                <button
                  className="bag-remove"
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => remove(id)}
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        <p id="bag-total">
          {resolvedRows.length > 0 ? `Reference subtotal ${USD.format(subtotal)}` : ''}
        </p>

        <button
          id="export-bag"
          type="button"
          disabled={resolvedRows.length === 0}
          onClick={exportShortlist}
        >
          Download outfit shortlist
        </button>
      </dialog>

      <div id="bag-status" role="status" aria-live="polite" className={toast.visible ? 'is-on' : ''}>
        {toast.message}
      </div>
    </>
  );
}
