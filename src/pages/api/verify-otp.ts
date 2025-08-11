import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "../../lib/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    // Find user by email
    const user = await prisma.users.findUnique({
      where: { email }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Find valid OTP record
    const otpRecord = await prisma.userOtp.findFirst({
      where: {
        userId: user.id,
        otp_code: otp,
        used: false,
        expires_at: { gt: new Date() },
      },
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Mark OTP as used
    await prisma.userOtp.update({
      where: { id: otpRecord.id },
      data: { used: true },
    });

    // Clean up any other unused OTPs for this user
    await prisma.userOtp.deleteMany({
      where: {
        userId: user.id,
        used: false
      }
    });

    return res.status(200).json({ message: "OTP verified successfully" });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return res.status(500).json({ message: "OTP verification failed" });
  }
}