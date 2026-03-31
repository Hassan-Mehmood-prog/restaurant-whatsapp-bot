import { Router } from 'express';
import { verifyWebhook, handleIncomingMessage } from '../controllers/WebhookController';
import { AuthController } from '../controllers/AuthController';
import { MenuController } from '../controllers/MenuController';
import { OrderController } from '../controllers/OrderController';
import { ChatSimulatorController } from '../controllers/ChatSimulatorController';
import { authenticateJWT } from '../middlewares/authMiddleware';

const router = Router();

// Chatbot Webhooks
router.get('/webhook', verifyWebhook);
router.post('/webhook', handleIncomingMessage);

// Auth Admin
router.post('/auth/login', AuthController.login);
router.post('/auth/bootstrap', AuthController.bootstrap);

// Frontend Direct Simulator
router.post('/chat-simulator', ChatSimulatorController.simulate);

// Admin Protected Routes
router.get('/menu', authenticateJWT, MenuController.getAll);
router.post('/menu', authenticateJWT, MenuController.create);
router.put('/menu/:id', authenticateJWT, MenuController.update);
router.delete('/menu/:id', authenticateJWT, MenuController.delete);

router.get('/orders', authenticateJWT, OrderController.getAll);
router.put('/orders/:id/status', authenticateJWT, OrderController.updateStatus);

export default router;
