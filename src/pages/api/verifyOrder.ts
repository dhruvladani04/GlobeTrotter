import crypto from "crypto";

const generatedSignature = (razorpayOrderId, razorpayPaymentId) => {
  const keySecret = process.env.RAZORPAY_SECRET_ID;

  const sig = crypto
    .createHmac("sha256", keySecret)
    .update(razorpayOrderId + "|" + razorpayPaymentId)
    .digest("hex");
  return sig;
};

export default async function handler(req, res) {
  if (req.method === "POST") {
    const { orderId, razorpayPaymentId, razorpaySignature } = req.body;

    const signature = generatedSignature(orderId, razorpayPaymentId);

    if (signature !== razorpaySignature) {
      return res.status(400).json({
        message: "Payment verification failed",
        isOk: false,
      });
    }

    // In a real application, you would update your database here
    return res.status(200).json({
      message: "Payment verified successfully",
      isOk: true,
    });
  } else {
    res.setHeader("Allow", ["POST"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}