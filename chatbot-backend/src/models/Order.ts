import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  restaurantId: mongoose.Types.ObjectId;
  customerPhone: string; // WhatsApp number of customer
  items: {
    menuItemId: mongoose.Types.ObjectId;
    quantity: number;
    price: number;
  }[];
  totalAmount: number;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
  deliveryAddress?: string;
  createdAt: Date;
}

const OrderSchema: Schema = new Schema({
  restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  customerPhone: { type: String, required: true },
  items: [{
    menuItemId: { type: Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true }
  }],
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'], 
    default: 'PENDING' 
  },
  deliveryAddress: { type: String }
}, { timestamps: true });

export default mongoose.model<IOrder>('Order', OrderSchema);
