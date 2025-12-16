// Backend/routes/paymentRoutes.js
import express from "express";
import {
  createRazorpayOrder,
  verifyPayment,
  createRazorpaySubscription,
  verifySubscription,
  razorpayWebhook,
} from "../controllers/paymentController.js";

const paymentRouter = express.Router();

// Webhook route (must be before express.json() middleware)
paymentRouter.post("/webhook", express.raw({ type: "application/json" }), razorpayWebhook);

// Apply JSON middleware for other routes
paymentRouter.use(express.json());

// Order payment routes
paymentRouter.post("/create-order", createRazorpayOrder);
paymentRouter.post("/verify", verifyPayment);

// Subscription routes
paymentRouter.post("/create-subscription", createRazorpaySubscription);
paymentRouter.post("/verify-subscription", verifySubscription);

export default paymentRouter;


