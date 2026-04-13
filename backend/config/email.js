const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
});

// Send booking confirmation to customer
const sendBookingConfirmation = async (customerEmail, booking, customerName, vendorName) => {
  const slotMap = {
    'Morning (7-10 AM)': '7:00 AM - 10:00 AM',
    'Afternoon (12-3 PM)': '12:00 PM - 3:00 PM',
    'Evening (5-8 PM)': '5:00 PM - 8:00 PM',
  };
  await transporter.sendMail({
    from: `"JalDoot Water App" <${process.env.EMAIL_USER}>`,
    to: customerEmail,
    subject: `Booking Confirmed! - JalDoot #${booking._id.toString().slice(-6).toUpperCase()}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;border:1px solid #e0e0e0;border-radius:12px;overflow:hidden;">
        <div style="background:#0ea5e9;padding:24px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;">JalDoot</h1>
          <p style="color:#bae6fd;margin:4px 0 0;">Water Delivery App - Prayagraj</p>
        </div>
        <div style="padding:24px;">
          <h2 style="color:#0f172a;margin-top:0;">Booking Confirmed!</h2>
          <p>Hello <strong>${customerName}</strong>,</p>
          <p>Your water booking has been received. Details:</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            <tr style="background:#f0f9ff;"><td style="padding:10px;font-weight:bold;color:#0369a1;">Booking ID</td><td style="padding:10px;">#${booking._id.toString().slice(-6).toUpperCase()}</td></tr>
            <tr><td style="padding:10px;font-weight:bold;color:#0369a1;">Bottles</td><td style="padding:10px;">${booking.bottles} x ${booking.bottleSize}</td></tr>
            <tr style="background:#f0f9ff;"><td style="padding:10px;font-weight:bold;color:#0369a1;">Delivery Date</td><td style="padding:10px;">${booking.deliveryDate}</td></tr>
            <tr><td style="padding:10px;font-weight:bold;color:#0369a1;">Time Slot</td><td style="padding:10px;">${booking.timeSlot}</td></tr>
            <tr style="background:#f0f9ff;"><td style="padding:10px;font-weight:bold;color:#0369a1;">Vendor</td><td style="padding:10px;">${vendorName}</td></tr>
            <tr><td style="padding:10px;font-weight:bold;color:#0369a1;">Amount (COD)</td><td style="padding:10px;color:#16a34a;font-weight:bold;">₹${booking.payment.amount}</td></tr>
          </table>
          <p style="background:#fef3c7;padding:12px;border-radius:8px;color:#92400e;">
            Payment: <strong>Cash on Delivery</strong> — Please keep exact change ready.
          </p>
        </div>
        <div style="background:#f8fafc;padding:16px;text-align:center;color:#94a3b8;font-size:12px;">
          JalDoot — Shuddh Pani, Seedha Darwaze Par | Prayagraj
        </div>
      </div>
    `
  });
};

// Send new order alert to vendor
const sendVendorAlert = async (vendorEmail, booking, customerName, vendorName) => {
  await transporter.sendMail({
    from: `"JalDoot Water App" <${process.env.EMAIL_USER}>`,
    to: vendorEmail,
    subject: `New Water Order! - ${customerName} - ${booking.deliveryDate}`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:500px;margin:0 auto;border:1px solid #e0e0e0;border-radius:12px;overflow:hidden;">
        <div style="background:#0f172a;padding:24px;text-align:center;">
          <h1 style="color:#0ea5e9;margin:0;">JalDoot</h1>
          <p style="color:#64748b;margin:4px 0 0;">Vendor Alert</p>
        </div>
        <div style="padding:24px;">
          <h2 style="color:#0f172a;">New Delivery Order!</h2>
          <p>Hello <strong>${vendorName}</strong>, you have a new booking:</p>
          <table style="width:100%;border-collapse:collapse;margin:16px 0;">
            <tr style="background:#f0fdf4;"><td style="padding:10px;font-weight:bold;">Customer</td><td style="padding:10px;">${customerName}</td></tr>
            <tr><td style="padding:10px;font-weight:bold;">Bottles</td><td style="padding:10px;">${booking.bottles} x ${booking.bottleSize}</td></tr>
            <tr style="background:#f0fdf4;"><td style="padding:10px;font-weight:bold;">Date</td><td style="padding:10px;">${booking.deliveryDate}</td></tr>
            <tr><td style="padding:10px;font-weight:bold;">Time Slot</td><td style="padding:10px;">${booking.timeSlot}</td></tr>
            <tr style="background:#f0fdf4;"><td style="padding:10px;font-weight:bold;">Address</td><td style="padding:10px;">${booking.address}, ${booking.area}</td></tr>
            <tr><td style="padding:10px;font-weight:bold;">Amount (COD)</td><td style="padding:10px;font-weight:bold;color:#16a34a;">₹${booking.payment.amount}</td></tr>
          </table>
          <p style="color:#64748b;">Login to your JalDoot vendor dashboard to confirm this booking.</p>
        </div>
      </div>
    `
  });
};

// Reminder email
const sendReminderEmail = async (email, name, booking) => {
  await transporter.sendMail({
    from: `"JalDoot Water App" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Reminder: Water delivery tomorrow - ${booking.timeSlot}`,
    html: `<p>Hi <b>${name}</b>, reminder: ${booking.bottles} x ${booking.bottleSize} bottles delivering tomorrow (${booking.deliveryDate}) in slot: <b>${booking.timeSlot}</b>. Amount: ₹${booking.payment.amount} COD.</p>`
  });
};

module.exports = { sendBookingConfirmation, sendVendorAlert, sendReminderEmail };
