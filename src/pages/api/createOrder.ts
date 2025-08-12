import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET_ID,
});

export default async function handler(req, res) {
  if (req.method === "POST") {
    const { amount } = req.body;
    try {
      const order = await razorpay.orders.create({
        amount,
        currency: "INR",
      });
      res.status(200).json(order);
    } catch (error) {
      res.status(500).json({ error: "Error creating order" });
    }
  } else {
    res.setHeader("Allow", ["POST"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}