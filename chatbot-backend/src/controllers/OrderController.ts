import { Response } from 'express';
import Order from '../models/Order';
import { AuthRequest } from '../middlewares/authMiddleware';

export const OrderController = {
  getAll: async (req: AuthRequest, res: Response) => {
    try {
      const { restaurantId } = req.user;
      // Populate the menu item names for the dashboard
      const orders = await Order.find({ restaurantId })
        .populate('items.menuItemId', 'name')
        .sort({ createdAt: -1 });
      res.json(orders);
    } catch (err) {
      res.status(500).json({ error: 'Error fetching orders' });
    }
  },

  updateStatus: async (req: AuthRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const { restaurantId } = req.user;

      const validStatuses = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }

      const updatedOrder = await Order.findOneAndUpdate(
        { _id: id, restaurantId },
        { status },
        { new: true }
      );
      
      if (!updatedOrder) return res.status(404).json({ error: 'Order not found' });
      
      res.json(updatedOrder);
      // Optional: Inform user via WhatsApp that their order status has updated.
    } catch (err) {
      res.status(500).json({ error: 'Error updating order status' });
    }
  }
};
