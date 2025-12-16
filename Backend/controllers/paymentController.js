// Backend/controllers/paymentController.js
import Razorpay from "razorpay";
import crypto from "crypto";
import prisma from "../config/db.js";

// Initialize Razorpay (guarded so missing keys don't crash the server)
const hasRazorpayKeys = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET;
const razorpay = hasRazorpayKeys
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null;

const ensureRazorpay = (res) => {
  if (!razorpay) {
    return res.status(503).json({
      success: false,
      message: "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.",
    });
  }
  return null;
};

/**
 * Create Razorpay order for one-time payment
 */
export const createRazorpayOrder = async (req, res) => {
  try {
    if (ensureRazorpay(res)) return;

    const { amount, currency = "INR", receipt, notes } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount is required and must be greater than 0",
      });
    }

    // Convert amount to paise (Razorpay expects amount in smallest currency unit)
    const amountInPaise = Math.round(amount * 100);

    const options = {
      amount: amountInPaise,
      currency: currency.toUpperCase(),
      receipt: receipt || `receipt_${Date.now()}`,
      notes: notes || {},
    };

    const order = await razorpay.orders.create(options);

    res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
      },
    });
  } catch (error) {
    console.error("RAZORPAY ORDER CREATION ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create payment order",
      error: error.message,
    });
  }
};

/**
 * Verify Razorpay payment signature
 */
export const verifyPayment = async (req, res) => {
  try {
    if (ensureRazorpay(res)) return;

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification data is missing",
      });
    }

    // Create signature
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (!isAuthentic) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed - Invalid signature",
      });
    }

    // Fetch payment details from Razorpay
    const payment = await razorpay.payments.fetch(razorpay_payment_id);

    res.json({
      success: true,
      verified: true,
      payment: {
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount / 100, // Convert paise to rupees
        currency: payment.currency,
        status: payment.status,
        method: payment.method,
        created_at: payment.created_at,
      },
    });
  } catch (error) {
    console.error("PAYMENT VERIFICATION ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Payment verification failed",
      error: error.message,
    });
  }
};

/**
 * Create Razorpay subscription for recurring payments
 */
export const createRazorpaySubscription = async (req, res) => {
  try {
    if (ensureRazorpay(res)) return;

    const {
      plan_id, // Razorpay plan ID
      customer_notify = 1,
      total_count = 12, // Number of billing cycles
      notes = {},
    } = req.body;

    if (!plan_id) {
      return res.status(400).json({
        success: false,
        message: "Plan ID is required",
      });
    }

    const subscription = await razorpay.subscriptions.create({
      plan_id,
      customer_notify,
      total_count,
      notes,
    });

    res.json({
      success: true,
      subscription: {
        id: subscription.id,
        status: subscription.status,
        plan_id: subscription.plan_id,
        current_start: subscription.current_start,
        current_end: subscription.current_end,
      },
    });
  } catch (error) {
    console.error("RAZORPAY SUBSCRIPTION CREATION ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create subscription",
      error: error.message,
    });
  }
};

/**
 * Verify Razorpay subscription payment
 */
export const verifySubscription = async (req, res) => {
  try {
    if (ensureRazorpay(res)) return;

    const { subscription_id, payment_id } = req.body;

    if (!subscription_id) {
      return res.status(400).json({
        success: false,
        message: "Subscription ID is required",
      });
    }

    const subscription = await razorpay.subscriptions.fetch(subscription_id);

    res.json({
      success: true,
      subscription: {
        id: subscription.id,
        status: subscription.status,
        plan_id: subscription.plan_id,
        current_start: subscription.current_start,
        current_end: subscription.current_end,
        quantity: subscription.quantity,
      },
    });
  } catch (error) {
    console.error("SUBSCRIPTION VERIFICATION ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Subscription verification failed",
      error: error.message,
    });
  }
};

/**
 * Webhook handler for Razorpay events
 */
export const razorpayWebhook = async (req, res) => {
  try {
    if (ensureRazorpay(res)) return;

    const webhookSignature = req.headers["x-razorpay-signature"];
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;

    if (!webhookSignature) {
      return res.status(400).json({
        success: false,
        message: "Webhook signature missing",
      });
    }

    // Verify webhook signature
    const body = JSON.stringify(req.body);
    const expectedSignature = crypto
      .createHmac("sha256", webhookSecret)
      .update(body)
      .digest("hex");

    if (expectedSignature !== webhookSignature) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    const event = req.body.event;
    const payload = req.body.payload;

    // Handle different webhook events
    switch (event) {
      case "payment.captured":
        // Update order payment status
        if (payload.payment?.entity?.order_id) {
          const orderId = payload.payment.entity.order_id;
          // Find order by Razorpay order ID and update
          await prisma.order.updateMany({
            where: { paymentId: orderId },
            data: {
              status: "paid",
              paymentProvider: "razorpay",
            },
          });
        }
        break;

      case "payment.failed":
        // Handle failed payment
        if (payload.payment?.entity?.order_id) {
          const orderId = payload.payment.entity.order_id;
          await prisma.order.updateMany({
            where: { paymentId: orderId },
            data: {
              status: "pending",
            },
          });
        }
        break;

      case "subscription.charged":
        // Handle subscription payment
        if (payload.subscription?.entity?.id) {
          const subscriptionId = payload.subscription.entity.id;
          await prisma.subscription.updateMany({
            where: { orderId: subscriptionId },
            data: {
              paymentStatus: "success",
            },
          });
        }
        break;

      default:
        console.log(`Unhandled webhook event: ${event}`);
    }

    res.json({ success: true, message: "Webhook processed" });
  } catch (error) {
    console.error("WEBHOOK ERROR:", error);
    res.status(500).json({
      success: false,
      message: "Webhook processing failed",
      error: error.message,
    });
  }
};

