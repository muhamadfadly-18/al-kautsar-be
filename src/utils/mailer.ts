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
    from: `"PPDB Al-Kautsar" <${process.env.EMAIL_USER}>`,
    to: `${email}`,
    subject: "🎓 Pendaftaran PPDB Berhasil",
    html: `
      <div style="
        background:#f4f7fb;
        padding:40px 20px;
        font-family:Arial,sans-serif;
      ">
        
        <div style="
          max-width:600px;
          margin:auto;
          background:white;
          border-radius:20px;
          overflow:hidden;
          box-shadow:0 10px 30px rgba(0,0,0,0.08);
        ">

          <div style="
            background:linear-gradient(135deg,#2563eb,#1e40af);
            padding:35px;
            text-align:center;
            color:white;
          ">
            <h1 style="
              margin:0;
              font-size:28px;
            ">
              🎓 PPDB Al-Kautsar
            </h1>

            <p style="
              margin-top:10px;
              opacity:0.9;
              font-size:15px;
            ">
              Pendaftaran berhasil diterima
            </p>
          </div>

          <div style="padding:35px;">
            
            <h2 style="
              margin-top:0;
              color:#111827;
            ">
              Halo, ${nama} 👋
            </h2>

            <p style="
              color:#4b5563;
              line-height:1.7;
              font-size:15px;
            ">
              Terima kasih telah melakukan pendaftaran PPDB.
              Data Anda sudah berhasil masuk ke sistem kami.
            </p>

            <div style="
              margin-top:30px;
              background:#f9fafb;
              border-radius:14px;
              padding:20px;
              border:1px solid #e5e7eb;
            ">

              <h3 style="
                margin-top:0;
                color:#2563eb;
              ">
                📋 Detail Pendaftaran
              </h3>

              <table style="
                width:100%;
                border-collapse:collapse;
              ">
                <tr>
                  <td style="padding:10px 0;color:#6b7280;">
                    Nama
                  </td>
                  <td style="
                    padding:10px 0;
                    font-weight:bold;
                    color:#111827;
                  ">
                    ${nama}
                  </td>
                </tr>

                <tr>
                  <td style="padding:10px 0;color:#6b7280;">
                    Email
                  </td>
                  <td style="
                    padding:10px 0;
                    font-weight:bold;
                    color:#111827;
                  ">
                    ${email}
                  </td>
                </tr>

                <tr>
                  <td style="padding:10px 0;color:#6b7280;">
                    WhatsApp
                  </td>
                  <td style="
                    padding:10px 0;
                    font-weight:bold;
                    color:#111827;
                  ">
                    ${whatsapp}
                  </td>
                </tr>
              </table>
            </div>

            <div style="
              margin-top:35px;
              text-align:center;
            ">
              <a href="#"
                style="
                  display:inline-block;
                  background:#2563eb;
                  color:white;
                  padding:14px 28px;
                  border-radius:12px;
                  text-decoration:none;
                  font-weight:bold;
                ">
                Lihat Status Pendaftaran
              </a>
            </div>

          </div>

          <div style="
            background:#f9fafb;
            padding:20px;
            text-align:center;
            color:#6b7280;
            font-size:13px;
          ">
            © 2026 PPDB Al-Kautsar • Sistem Informasi PPDB
          </div>

        </div>
      </div>
    `,
  });
};