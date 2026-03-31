import { Request, Response } from 'express';
import MenuItem from '../models/MenuItem';
import { AuthRequest } from '../middlewares/authMiddleware';
import Restaurant from '../models/Restaurant';

export const MenuController = {
  getAll: async (req: AuthRequest, res: Response) => {
    try {
      const { restaurantId } = req.user;
      const items = await MenuItem.find({ restaurantId });
      res.json(items);
    } catch (err) {
      res.status(500).json({ error: 'Error fetching menu items' });
    }
  },

  create: async (req: AuthRequest, res: Response) => {
    try {
      const { restaurantId } = req.user;
      const newItem = await MenuItem.create({ ...req.body, restaurantId });
      res.status(201).json(newItem);
    } catch (err) {
      res.status(500).json({ error: 'Error creating menu item' });
    }
  },

  update: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { restaurantId } = req.user;
      const updatedItem = await MenuItem.findOneAndUpdate(
        { _id: id, restaurantId },
        req.body,
        { new: true }
      );
      if (!updatedItem) return res.status(404).json({ error: 'Item not found' });
      res.json(updatedItem);
    } catch (err) {
      res.status(500).json({ error: 'Error updating menu item' });
    }
  },

  delete: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { restaurantId } = req.user;
      const deletedItem = await MenuItem.findOneAndDelete({ _id: id, restaurantId });
      if (!deletedItem) return res.status(404).json({ error: 'Item not found' });
      res.json({ message: 'Deleted successfully' });
    } catch (err) {
      res.status(500).json({ error: 'Error deleting menu item' });
    }
  }
};
