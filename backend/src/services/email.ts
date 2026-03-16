import { Resend } from "resend";

const resend = new Resend(process.env["RESEND_API_KEY"]);

export async function sendVerificationCode(email: string, code: string) {
  await resend.emails.send({
    from: "Clause <noreply@getclause.ru>",
    to: email,
    subject: `${code} — код подтверждения Clause`,
    html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#FAF7F2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#FAF7F2;padding:40px 20px;">
    <tr><td align="center">
      <table width="400" cellpadding="0" cellspacing="0" style="max-width:400px;background:#ffffff;border-radius:12px;padding:40px 32px;box-shadow:0 1px 3px rgba(0,0,0,0.05);">
        <tr><td align="center" style="padding-bottom:24px;">
          <span style="font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:700;color:#3A032D;">Clause</span>
        </td></tr>
        <tr><td align="center" style="font-size:15px;color:#737370;padding-bottom:20px;">
          Ваш код подтверждения:
        </td></tr>
        <tr><td align="center" style="padding-bottom:24px;">
          <span style="font-family:'Courier New',Courier,monospace;font-size:32px;font-weight:700;letter-spacing:8px;color:#3A032D;">${code}</span>
        </td></tr>
        <tr><td align="center" style="font-size:13px;color:#A3A39A;">
          Код действителен 10 минут
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
  });
}
