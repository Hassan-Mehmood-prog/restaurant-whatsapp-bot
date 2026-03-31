import { Request, Response } from 'express';
import { ChatbotService } from '../services/ChatbotService';
import Restaurant from '../models/Restaurant';

const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'my_secure_verify_token';

export const verifyWebhook = (req: Request, res: Response) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === verifyToken) {
    console.log('Webhook verified');
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
};

export const handleIncomingMessage = async (req: Request, res: Response) => {
  try {
    const { body } = req;
    
    // Check if it's a WhatsApp status update or a message
    if (body.object === 'whatsapp_business_account') {
      for (const entry of body.entry) {
        for (const change of entry.changes) {
          if (change.value && change.value.messages) {
            const phoneNumberId = change.value.metadata.phone_number_id;
            const message = change.value.messages[0];
            const senderPhone = message.from;
            
            // Assume we identify the restaurant by the phoneNumberId (this requires setup in DB)
            const restaurant = await Restaurant.findOne({ isActive: true }); // Simplification for demo
            
            if (restaurant) {
              await ChatbotService.processMessage(restaurant, senderPhone, message);
            }
          }
        }
      }
      res.sendStatus(200);
    } else {
      res.sendStatus(404);
    }
  } catch (error) {
    console.error('Error handling webhook:', error);
    res.sendStatus(500);
  }
};
