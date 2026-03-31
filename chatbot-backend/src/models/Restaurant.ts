import mongoose, { Schema, Document } from 'mongoose';

export interface IRestaurant extends Document {
  name: string;
  phoneNumber: string; // WhatsApp Business Number
  address: string;
  whatsappToken?: string; // Access Token for WhatsApp API
  webhookVerifyToken?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RestaurantSchema: Schema = new Schema({
  name: { type: String, required: true },
  phoneNumber: { type: String, required: true, unique: true },
  address: { type: String, required: true },
  whatsappToken: { type: String, default: null },
  webhookVerifyToken: { type: String, default: null },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model<IRestaurant>('Restaurant', RestaurantSchema);
