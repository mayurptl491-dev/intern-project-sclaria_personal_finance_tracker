import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['income', 'expense'], required: true },
    category: { type: String, required: true },
    amountMinor: { type: Number, required: true, min: 1 }, // paise, so sums stay exact
    date: { type: String, required: true }, // YYYY-MM-DD: a calendar day, with no time zone
    note: { type: String, default: '' },
  },
  { timestamps: true },
);

transactionSchema.index({ user: 1, date: -1 });

transactionSchema.methods.toPublic = function toPublic() {
  const { id, type, category, date, note, amountMinor } = this;
  return { id, type, category, date, note, amount: amountMinor / 100 };
};

export const Transaction = mongoose.model('Transaction', transactionSchema);
