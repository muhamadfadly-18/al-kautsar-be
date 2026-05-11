import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendAdminNotification = async (
  nama: string,
  email: string,
  whatsapp: string
) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: "muhamadfadly.dly1818@gmail.com",
    subject: "Pendaftar PPDB Baru",
    html: `
      <h2>Data PPDB Baru</h2>

      <p><b>Nama:</b> ${nama}</p>
      <p><b>Email:</b> ${email}</p>
      <p><b>WhatsApp:</b> ${whatsapp}</p>
    `,
  });
};