// src/pages/Subscription/Payment.jsx

import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useSubscription } from "../../context/SubscriptionContext";
import { CreditCard, Smartphone, Building2, Wallet, Check, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

export default function Payment() {
  const navigate = useNavigate();
  const { subscription, setSubscription } = useSubscription();
  const [selectedMethod, setSelectedMethod] = useState("card");
  const [processing, setProcessing] = useState(false);

  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const validateSubscriptionData = () => {
    const { planType, planName, duration, dietType, selectedDishes, totalPrice } = subscription || {};
    const missingCore =
      !planType || !planName || !duration || !dietType || !selectedDishes || selectedDishes.length === 0;

    if (missingCore) {
      toast.error("Please complete your plan and menu selection before checkout.");
      navigate("/subscription");
      return false;
    }

    if (!totalPrice || totalPrice <= 0) {
      toast.error("Total amount is missing. Please re-check your subscription.");
      navigate("/subscription");
      return false;
    }

    return true;
  };

  // VALID PAYMENT METHODS ARRAY
  const paymentMethods = [
    {
      id: "card",
      name: "Credit / Debit Card",
      description: "Pay securely using your card",
      icon: CreditCard,
    },
    {
      id: "upi",
      name: "UPI",
      description: "Pay using any UPI app",
      icon: Smartphone,
    },
    {
      id: "netbanking",
      name: "Net Banking",
      description: "Pay directly from your bank",
      icon: Building2,
    },
    {
      id: "cod",
      name: "Cash on Delivery",
      description: "Pay in cash when your meals arrive",
      icon: Wallet,
    },
  ];

  // Cash on Delivery handler
  const handleCashOnDelivery = async () => {
    if (!validateSubscriptionData()) return;

    setProcessing(true);
    try {
      const payload = {
        ...subscription,
        payment: {
          provider: "cod",
          status: "pending",
        },
      };

      const headers = { "Content-Type": "application/json" };
      if (token) headers.token = token;

      const subRes = await axios.post(`${BACKEND_URL}/api/subscriptions/create`, payload, { headers });

      if (subRes.data.success) {
        const created = subRes.data.subscription;
        setSubscription((prev) => ({
          ...prev,
          paymentStatus: "pending",
          orderId: created?.orderId || prev.orderId,
        }));
        toast.success("Order placed with Cash on Delivery.");
        navigate("/subscription/success");
      } else {
        toast.error("Could not place COD order. Please try again.");
      }
    } catch (err) {
      console.error("COD creation error", err);
      toast.error("Failed to place COD order. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  // Razorpay payment handler
  const handlePayment = async () => {
    if (!validateSubscriptionData()) return;

    setProcessing(true);

    try {
      if (!window.Razorpay) {
        toast.error("Payment gateway unavailable. Please try again later.");
        setProcessing(false);
        return;
      }

      // Step 1: Create Razorpay order
      const razorpayOrderRes = await axios.post(
        `${BACKEND_URL}/api/payment/create-order`,
        {
          amount: subscription.totalPrice,
          currency: "INR",
          receipt: `subscription_${Date.now()}`,
          notes: {
            planType: subscription.planType,
            planName: subscription.planName,
            duration: subscription.duration,
          },
        }
      );

      if (!razorpayOrderRes.data.success) {
        toast.error("Failed to initialize payment");
        setProcessing(false);
        return;
      }

      const razorpayOrder = razorpayOrderRes.data.order;

      // Step 2: Initialize Razorpay checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "VegOre",
        description: `Subscription: ${subscription.planName} (${subscription.duration} days)`,
        order_id: razorpayOrder.id,
        handler: async function (response) {
          try {
            // Step 3: Verify payment
            const verifyRes = await axios.post(
              `${BACKEND_URL}/api/payment/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }
            );

            if (verifyRes.data.success && verifyRes.data.verified) {
              // Step 4: Create subscription in database
              const payload = {
                ...subscription,
                payment: {
                  provider: "razorpay",
                  status: "success",
                  orderId: response.razorpay_order_id,
                  paymentId: response.razorpay_payment_id,
                },
              };

              const headers = { "Content-Type": "application/json" };
              if (token) headers.token = token;

              const subRes = await axios.post(`${BACKEND_URL}/api/subscriptions/create`, payload, { headers });

              if (subRes.data.success) {
                setSubscription((prev) => ({ ...prev, orderId: response.razorpay_order_id }));
                toast.success("Payment successful! Subscription activated.");
                navigate("/subscription/success");
              } else {
                toast.error("Subscription creation failed after payment");
              }
            } else {
              toast.error("Payment verification failed");
            }
          } catch (err) {
            console.error("Payment verification error", err);
            toast.error("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: subscription.userDetails?.name || "",
          email: subscription.userDetails?.email || "",
          contact: subscription.userDetails?.phone || "",
        },
        theme: {
          color: "#10b981",
        },
        modal: {
          ondismiss: function() {
            setProcessing(false);
            toast.info("Payment cancelled");
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
      
    } catch (err) {
      console.error("Payment initialization error", err);
      toast.error("Failed to initialize payment. Please try again.");
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white py-12 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-green-800 mb-2">
            Complete Payment
          </h1>
          <p className="text-gray-600">Choose your preferred payment method</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Payment Methods */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-8">
              
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                Select Payment Method
              </h2>

              <div className="space-y-4">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;

                  return (
                    <button
                      key={method.id}
                      onClick={() => setSelectedMethod(method.id)}
                      className={`w-full p-5 rounded-xl border-2 transition-all text-left ${
                        selectedMethod === method.id
                          ? "border-green-600 bg-green-50 shadow-md"
                          : "border-gray-200 hover:border-green-300"
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`p-3 rounded-lg ${
                            selectedMethod === method.id
                              ? "bg-green-600 text-white"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          <Icon className="w-6 h-6" />
                        </div>

                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-800">
                            {method.name}
                          </h3>
                          <p className="text-sm text-gray-500">{method.description}</p>
                        </div>

                        {selectedMethod === method.id && (
                          <Check className="w-6 h-6 text-green-600" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Pay Button */}
              <button
                onClick={selectedMethod === "cod" ? handleCashOnDelivery : handlePayment}
                disabled={processing}
                className={`w-full mt-8 py-4 rounded-xl font-bold text-lg flex justify-center items-center gap-3 ${
                  processing
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-700 text-white"
                }`}
              >
                {processing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    {selectedMethod === "cod" ? "Place COD Order" : `Pay ₹${subscription.totalPrice}`}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="font-bold text-lg mb-4">Order Summary</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Plan</span>
                <span className="font-semibold">{subscription.planName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration</span>
                <span className="font-semibold">{subscription.duration} days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Diet Type</span>
                <span className="font-semibold capitalize">{subscription.dietType}</span>
              </div>
              <div className="border-t pt-3 mt-3">
                <div className="flex justify-between text-lg font-bold text-green-700">
                  <span>Total Amount</span>
                  <span>₹{subscription.totalPrice}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-green-50 rounded-xl">
              <div className="flex items-start gap-3">
                <div className="text-2xl">🔒</div>
                <p className="text-xs text-gray-600">
                  Your payment is encrypted & secure.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Demo Notice */}
        <div className="mt-8 text-center">
          <div className="inline-block bg-yellow-50 border-2 border-yellow-200 rounded-xl px-6 py-3">
            <p className="text-sm text-yellow-800">
              ⚠️ <strong>Demo Mode:</strong> No actual payment will be deducted.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
