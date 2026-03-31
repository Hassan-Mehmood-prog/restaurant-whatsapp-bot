import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  restaurantId?: mongoose.Types.ObjectId; // Optional if super admin
  email: string;
  passwordHash: string;
  role: 'ADMIN' | 'RESTAURANT_OWNER';
  name: string;
}

const UserSchema: Schema = new Schema({
  restaurantId: { type: Schema.Types.ObjectId, ref: 'Restaurant' },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['ADMIN', 'RESTAURANT_OWNER'], default: 'RESTAURANT_OWNER' },
  name: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);
