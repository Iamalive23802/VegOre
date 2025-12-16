import prisma from "../config/db.js";
import jwt from "jsonwebtoken";

export const createSubscription = async (req, res) => {
  try {
    console.log('CREATE SUBS REQUEST BODY:', req.body)
    const token = req.headers.token || req.headers.authorization?.split(" ")[1];
    let userId;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        userId = undefined;
      }
    }

    const {
      planType,
      planName,
      duration,
      dietType,
      timeSlots,
      selectedDishes,
      specialNotes,
      userDetails,
      basePrice,
      totalPrice,
      payment,
    } = req.body;

    if (!selectedDishes || selectedDishes.length === 0) {
      return res.status(400).json({ success: false, message: "Selected dishes required" });
    }

    const subscription = await prisma.subscription.create({
      data: {
        userId: userId || null,
        planType,
        planName,
        duration: duration ? parseInt(duration) : null,
        dietType,
        timeSlots: timeSlots || [],
        specialNotes,
        userDetails,
        basePrice: basePrice ? parseFloat(basePrice) : null,
        totalPrice: totalPrice ? parseFloat(totalPrice) : null,
        paymentStatus: (() => {
          const status = payment?.status?.toLowerCase();
          return status === "success" || status === "failed" ? status : "pending";
        })(),
        orderId: payment?.orderId || `SUB${Date.now()}`,
        payment: payment || {},
        selectedDishes: {
          create: selectedDishes.map((dish) => ({
            dishId: dish.dishId || null,
            name: dish.name,
            price: parseFloat(dish.price),
            qty: parseInt(dish.qty) || 1,
          })),
        },
      },
      include: { selectedDishes: true },
    });
    console.log('SUBS CREATED:', subscription.id)

    // Save address into user's addresses if logged in
    if (userId && userDetails) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        const addr = {
          label: userDetails.label || "Home",
          name: userDetails.name || user.name,
          phone: userDetails.phone || "",
          line1: userDetails.address || "",
          line2: userDetails.line2 || "",
          city: userDetails.city || "",
          state: userDetails.state || "",
          postalCode: userDetails.pincode || userDetails.postalCode || "",
          country: userDetails.country || "India",
        };

        const addresses = Array.isArray(user.addresses) ? user.addresses : [];
        const exists = addresses.some((a) => a.line1 === addr.line1 && a.postalCode === addr.postalCode);
        if (!exists) {
          addresses.push(addr);
          await prisma.user.update({
            where: { id: userId },
            data: { addresses },
          });
        }
      }
    }

    res.status(201).json({ success: true, subscription });
  } catch (err) {
    console.error("CREATE SUBS ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const listSubscriptions = async (req, res) => {
  try {
    // admin only
    const subs = await prisma.subscription.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { name: true, email: true },
        },
        selectedDishes: true,
      },
    });
    res.json({ success: true, data: subs });
  } catch (err) {
    console.error("LIST SUBS ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getUserSubscriptions = async (req, res) => {
  try {
    const token = req.headers.token || req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ success: false, message: "Not authorized" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const subs = await prisma.subscription.findMany({
      where: { userId: decoded.id },
      orderBy: { createdAt: "desc" },
      include: { selectedDishes: true },
    });
    res.json({ success: true, data: subs });
  } catch (err) {
    console.error("GET USER SUBS ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getSubscriptionById = async (req, res) => {
  try {
    const { id } = req.params;
    const sub = await prisma.subscription.findUnique({
      where: { id },
      include: {
        user: {
          select: { name: true, email: true },
        },
        selectedDishes: true,
      },
    });
    if (!sub) return res.status(404).json({ success: false, message: "Subscription not found" });
    res.json({ success: true, data: sub });
  } catch (err) {
    console.error("GET SUB BY ID ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updateSubscriptionStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;
    const updates = {};
    if (status) updates.status = status.toLowerCase();
    if (paymentStatus) updates.paymentStatus = paymentStatus.toLowerCase();

    const sub = await prisma.subscription.update({
      where: { id },
      data: updates,
      include: { selectedDishes: true },
    });
    if (!sub) return res.status(404).json({ success: false, message: "Subscription not found" });
    res.json({ success: true, data: sub });
  } catch (err) {
    console.error("UPDATE SUBS ERROR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
