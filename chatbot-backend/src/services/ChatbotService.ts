import axios from 'axios';
import { IRestaurant } from '../models/Restaurant';
import MenuItem from '../models/MenuItem';
import Order from '../models/Order';

const WHATSAPP_API_URL = 'https://graph.facebook.com/v19.0';
const USE_MOCK_API = process.env.USE_MOCK_API === 'true';

const sessions = new Map<string, { state: string, cart: any[], restaurantId: string, lastMenu?: any[] }>();

export const ChatbotService = {
  processMessage: async (restaurant: IRestaurant, senderPhone: string, message: any, isFrontendTest: boolean = false): Promise<string[]> => {
    let text = '';
    const replies: string[] = [];

    if (message.type === 'text') {
      text = message.text.body;
    } else if (message.type === 'interactive') {
      text = message.interactive.button_reply?.id || message.interactive.list_reply?.id;
    }

    if (!text) return [];

    if (!sessions.has(senderPhone)) {
      sessions.set(senderPhone, { state: 'GREETING', cart: [], restaurantId: restaurant._id.toString() });
    }

    const session = sessions.get(senderPhone)!;
    
    // Intercept replies wrapper
    const dispatchReply = async (replyText: string) => {
      replies.push(replyText);
      if (!isFrontendTest) {
        await ChatbotService.sendReply(restaurant, senderPhone, replyText);
      }
    };

    switch (session.state) {
      case 'GREETING':
        await dispatchReply(`Welcome to ${restaurant.name}! 🍔🍕\n\nHow can we help you today?\n1. View Menu\n2. FAQs`);
        session.state = 'MAIN_MENU';
        break;

      case 'MAIN_MENU':
        if (text === '1' || text.toLowerCase().includes('menu')) {
          const menuItems = await MenuItem.find({ restaurantId: restaurant._id, isAvailable: true });
          if (menuItems.length === 0) {
            await dispatchReply("Sorry, our menu is currently empty.");
            session.state = 'GREETING';
          } else {
            let menuText = "Here is our menu:\n\n";
            menuItems.forEach((item, index) => {
              menuText += `${index + 1}. ${item.name} - $${item.price}\n   ${item.description}\n\n`;
            });
            menuText += "Reply with the item number to add to your cart, or '0' to checkout.";
            await dispatchReply(menuText);
            session.state = 'ORDERING';
            session.lastMenu = menuItems;
          }
        } else if (text === '2' || text.toLowerCase().includes('faq')) {
          await dispatchReply(`${restaurant.name} FAQs:\n\n📍 Address: ${restaurant.address}\n⏰ Hours: 10AM - 10PM\n\nReply 'hi' to go back.`);
          session.state = 'GREETING';
        } else {
          await dispatchReply("Please reply with 1 to view the menu or 2 for FAQs.");
        }
        break;

      case 'ORDERING':
        if (text === '0' || text.toLowerCase() === 'checkout') {
          if (session.cart.length === 0) {
            await dispatchReply("Your cart is empty. Please select an item number or reply 'hi' to go back.");
          } else {
            let summary = "Your Order Summary:\n\n";
            let total = 0;
            session.cart.forEach(item => {
              summary += `${item.quantity}x ${item.name} - $${item.price * item.quantity}\n`;
              total += item.price * item.quantity;
            });
            summary += `\nTotal: $${total}\n\nReply 'CONFIRM' to place your order or 'CANCEL' to cancel.`;
            await dispatchReply(summary);
            session.state = 'CONFIRMING';
          }
        } else {
          const itemNum = parseInt(text) - 1;
          const menuItems = session.lastMenu || [];
          if (isNaN(itemNum) || itemNum < 0 || itemNum >= menuItems.length) {
            await dispatchReply("Invalid choice. Reply with a valid item number, or '0' to checkout.");
          } else {
            const selectedItem = menuItems[itemNum];
            session.cart.push({
              menuItemId: selectedItem._id,
              name: selectedItem.name,
              price: selectedItem.price,
              quantity: 1
            });
            await dispatchReply(`Added ${selectedItem.name} to your cart! 🛒\nReply with another item number, or '0' to checkout.`);
          }
        }
        break;

      case 'CONFIRMING':
        if (text.toLowerCase() === 'confirm') {
          let total = 0;
          session.cart.forEach(i => (total += i.price * i.quantity));
          
          await Order.create({
            restaurantId: restaurant._id,
            customerPhone: senderPhone,
            items: session.cart,
            totalAmount: total,
            status: 'PENDING'
          });

          await dispatchReply("Thank you! 🎉 Your order has been placed and is now PENDING. We will notify you once it's confirmed.");
          sessions.delete(senderPhone);
        } else if (text.toLowerCase() === 'cancel') {
          await dispatchReply("Your order has been cancelled. Reply 'hi' to start over.");
          sessions.delete(senderPhone);
        } else {
          await dispatchReply("Please reply 'CONFIRM' or 'CANCEL'.");
        }
        break;
        
      default:
        session.state = 'GREETING';
        await dispatchReply("Sorry, I didn't understand that. Let's start over. Reply 'hi' to see the menu.");
    }
    
    if (sessions.has(senderPhone)) sessions.set(senderPhone, session);

    return replies;
  },

  sendReply: async (restaurant: IRestaurant, toPhone: string, text: string) => {
    if (USE_MOCK_API || !restaurant.whatsappToken) {
      console.log(`[MOCK WHATSAPP API] Message to ${toPhone}: \n${text}\n`);
      return;
    }
    try {
      await axios.post(
        `${WHATSAPP_API_URL}/me/messages`, 
        { messaging_product: "whatsapp", to: toPhone, type: "text", text: { body: text } },
        { headers: { 'Authorization': `Bearer ${restaurant.whatsappToken}`, 'Content-Type': 'application/json' } }
      );
    } catch (err: any) {
      console.error('Error sending WhatsApp message:', err?.response?.data || err.message);
    }
  }
};
