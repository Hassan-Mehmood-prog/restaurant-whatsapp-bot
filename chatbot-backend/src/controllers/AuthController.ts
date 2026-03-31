import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';

import Restaurant from '../models/Restaurant';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_restaurant_app';

export const AuthController = {
  login: async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });

      // Using raw passwords for demo only. In production, use bcrypt!
      if (user && user.passwordHash === password) {
        const token = jwt.sign(
          { userId: user._id, role: user.role, restaurantId: user.restaurantId },
          JWT_SECRET,
          { expiresIn: '24h' }
        );
        res.json({ token, user: { name: user.name, role: user.role, email: user.email } });
      } else {
        res.status(401).json({ error: 'Invalid credentials' });
      }
    } catch (error) {
       res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Developer bootstrap endpoint
  bootstrap: async (req: Request, res: Response) => {
    try {
      let restaurant = await Restaurant.findOne({ name: 'Demo Restaurant' });
      if (!restaurant) {
        restaurant = await Restaurant.create({
          name: 'Demo Restaurant',
          phoneNumber: '+1234567890',
          address: '123 Tech Street',
        });
      }

      let existingUser = await User.findOne({ email: 'admin@demo.com' });
      if (!existingUser) {
        await User.create({
          email: 'admin@demo.com',
          passwordHash: 'password123',
          role: 'ADMIN',
          name: 'Demo Admin',
          restaurantId: restaurant._id
        });
        res.json({ message: 'Admin user bootstrapped with Demo Restaurant' });
      } else {
        existingUser.restaurantId = restaurant._id;
        await existingUser.save();
        res.json({ message: 'Admin user updated with Demo Restaurant' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Failed to bootstrap' });
    }
  }
};
