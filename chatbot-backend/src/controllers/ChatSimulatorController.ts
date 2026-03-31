import { Request, Response } from 'express';
import { ChatbotService } from '../services/ChatbotService';
import Restaurant from '../models/Restaurant';

export const ChatSimulatorController = {
  simulate: async (req: Request, res: Response) => {
    try {
      const { phone, text } = req.body;
      
      if (!phone || !text) {
        return res.status(400).json({ error: 'Phone and text are required' });
      }

      // Find standard demo restaurant
      const restaurant = await Restaurant.findOne({ name: 'Demo Restaurant' });
      if (!restaurant) {
        return res.status(404).json({ error: 'Demo Restaurant not found in DB. Did you bootstrap?' });
      }

      // Form mock incoming message
      const mockMessage = {
        type: 'text',
        text: { body: text }
      };

      // Process and synchronously capture replies (Setting isFrontendTest = true)
      const replies = await ChatbotService.processMessage(restaurant, phone, mockMessage, true);

      res.json({ replies });
    } catch (error) {
      console.error('Simulator error:', error);
      res.status(500).json({ error: 'Simulator internal error' });
    }
  }
};
