import { useState } from 'react';
import Button from '../common/Button';
import Modal from '../common/Modal';
import { useCart } from '../../context/CartContext';

const REASONS = {
  buyer: [
    'Ingin mengubah pesanan',
    'Salah pilih alamat atau kurir',
    'Menemukan bahan lain',
    'Tidak jadi membeli',
  ],
  seller: [
    'Stok bahan habis',
    'Kondisi bahan tidak sesuai',
    'Tidak bisa mengirim ke alamat pembeli',
    'Permintaan pembeli',
  ],
};
const OTHER = 'Lainnya';

// Dipakai pembeli (batalkan) dan mitra (tolak). `side`: 'buyer' | 'seller'
export default function CancelOrderModal({ order, side, onClose }) {
  const { cancelOrder } = useCart();
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');

  const finalReason = reason === OTHER ? note.trim() : reason;
  const isPaid = order.status !== 'pending_payment';

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!finalReason) return;
    cancelOrder(order.id, side, finalReason);
    onClose();
  };

  return (
    <Modal open onClose={onClose} title="Batalkan Pesanan?" maxWidth="max-w-md">
      <form onSubmit={handleSubmit}>
        <p>
          Pesanan {order.id} akan dibatalkan dan tidak bisa diaktifkan lagi.
          {isPaid && ' Pembayaran dikembalikan penuh ke pembeli.'}
        </p>

        <fieldset className="mt-4 space-y-2">
          <legend className="mb-2 font-semibold text-slate-800">
            Alasan pembatalan
          </legend>
          {[...REASONS[side], OTHER].map((item) => (
            <label
              key={item}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 hover:bg-slate-50"
            >
              <input
                type="radio"
                name="reason"
                value={item}
                checked={reason === item}
                onChange={() => setReason(item)}
                className="accent-forest"
              />
              {item}
            </label>
          ))}
        </fieldset>

        {reason === OTHER && (
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            maxLength={200}
            autoFocus
            aria-label="Tulis alasan"
            placeholder="Tulis alasannya"
            className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-forest"
          />
        )}

        <div className="mt-5 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Kembali
          </Button>
          <Button type="submit" variant="danger" disabled={!finalReason}>
            Batalkan Pesanan
          </Button>
        </div>
      </form>
    </Modal>
  );
}
