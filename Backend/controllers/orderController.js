// Backend/controllers/orderController.js
import prisma from "../config/db.js";
import jwt from "jsonwebtoken";

/**
 * Create a new order
 */
export const createOrder = async (req, res) => {
  try {
    const token = req.headers.token || req.headers.authorization?.split(" ")[1];

    let userId;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        // invalid token → continue without user
        userId = undefined;
      }
    }

    const { items, total, address, name, email, phone, payment } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart items required" });
    }
    if (!total || total <= 0) {
      return res.status(400).json({ success: false, message: "Total amount required" });
    }
    if (!address || !address.line1 || !address.city || !phone || !name || !email) {
      return res.status(400).json({ success: false, message: "User address and contact required" });
    }

    const order = await prisma.order.create({
      data: {
        userId: userId || null,
        name,
        email,
        phone,
        address,
        total: parseFloat(total),
        status: payment?.status === "paid" ? "paid" : "pending",
        paymentProvider: payment?.provider,
        paymentId: payment?.id,
        items: {
          create: items.map((item) => ({
            dishId: item.dishId || null,
            name: item.name,
            price: parseFloat(item.price),
            qty: parseInt(item.qty),
          })),
        },
      },
      include: { items: true },
    });

    // Save address into user's addresses if logged in
    if (userId) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        const addresses = Array.isArray(user.addresses) ? user.addresses : [];
        // Avoid duplicate addresses
        const exists = addresses.some(
          (ad) => ad.line1 === address.line1 && ad.postalCode === address.postalCode
        );
        if (!exists) {
          addresses.push(address);
          await prisma.user.update({
            where: { id: userId },
            data: { addresses },
          });
        }
      }
    }

    res.status(201).json({ success: true, order, message: "Order created" });
  } catch (err) {
    console.error("CREATE ORDER ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const listOrders = async (req, res) => {
  try {
    const token = req.headers.token || req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== "ADMIN" && decoded.role !== "admin") return res.status(403).json({ success: false, message: "Admin access only" });

    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { name: true, email: true },
        },
        items: true,
      },
    });
    res.json({ success: true, data: orders });
  } catch (err) {
    console.error("LIST ORDERS ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getOrdersForUser = async (req, res) => {
  try {
    const token = req.headers.token || req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "Not authorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const orders = await prisma.order.findMany({
      where: { userId: decoded.id },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });
    res.json({ success: true, data: orders });
  } catch (err) {
    console.error("GET USER ORDERS ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};