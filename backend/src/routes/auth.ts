import { Router, Request, Response } from 'express';
import nodemailer from 'nodemailer';

const router = Router();

// Helper function to create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    },
  });
};

// POST /api/send-otp
router.post('/send-otp', async (req: Request, res: Response) => {
  const { email, otp, name } = req.body;

  // Validate environment variables first
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return res.status(500).json({ 
      success: false, 
      message: 'Email service not configured. Please set EMAIL_USER and EMAIL_PASS in .env file' 
    });
  }

  if (!email || !otp) {
    return res.status(400).json({ 
      success: false, 
      message: 'Email and OTP are required' 
    });
  }

  try {
    const transporter = createTransporter();
    
    await transporter.sendMail({
      from: `"StockMaster" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Your OTP for StockMaster',
      text: `Hello ${name || ''},\nYour OTP is: ${otp}`
    });

    res.json({ 
      success: true, 
      message: 'OTP sent successfully!' 
    });
  } catch (err: any) {
    console.error('Error sending email:', err);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to send OTP', 
      error: err.message 
    });
  }
});

export default router;