import { NextResponse } from "next/server";
import { sendConfirmationEmail, sendDiscordWebhook } from "@/lib/notifications";
import {
  getRegistrationByToken,
  getSettings,
  getTournaments,
  savePaymentProof,
  submitRegistrationPayment,
} from "@/lib/store";
import { PaymentMethod } from "@/lib/types";

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  const registration = await getRegistrationByToken(token);
  if (!registration) {
    return NextResponse.json(
      { error: "Enlace de validación no encontrado." },
      { status: 404 }
    );
  }

  const [settings, tournaments] = await Promise.all([
    getSettings(),
    getTournaments(),
  ]);
  const tournament = tournaments.find(
    (t) => t.id === registration.tournament_id
  );

  const isAuthorized =
    Boolean(registration.payment_authorized) ||
    registration.status === "payment_submitted" ||
    registration.status === "approved";

  return NextResponse.json({
    registration: {
      id: registration.id,
      team_name: registration.team_name,
      tournament_title:
        tournament?.title ?? registration.tournament_title ?? "Torneo",
      mode: tournament?.mode ?? "1v1",
      fee_clp: tournament?.fee_clp ?? 0,
      fee_usd: tournament?.fee_usd ?? 0,
      payment_method: registration.payment_method,
      status: registration.status,
      proof_url: registration.proof_url,
      payment_authorized: isAuthorized,
    },
    private_payment_info: {
      chile_bank_info: isAuthorized ? settings.chile_bank_info : "",
      astropay_info: isAuthorized ? settings.astropay_info : "",
    },
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const existing = await getRegistrationByToken(token);
    if (!existing) {
      return NextResponse.json(
        { error: "Token de inscripción inválido." },
        { status: 404 }
      );
    }

    if (!existing.payment_authorized && existing.status === "pre_registered") {
      return NextResponse.json(
        {
          error:
            "Tu pre-inscripción aún está pendiente de autorización por el staff. Apenas te autoricen recibirás el correo con los datos de pago.",
        },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const paymentMethod = (
      String(formData.get("payment_method") || existing.payment_method) ===
      "astropay"
        ? "astropay"
        : "chile_transfer"
    ) as PaymentMethod;
    const proof = formData.get("proof");

    if (!(proof instanceof File) || proof.size === 0) {
      return NextResponse.json(
        { error: "Adjunta la imagen o PDF del comprobante." },
        { status: 400 }
      );
    }

    const proofUrl = await savePaymentProof(proof);
    const updated = await submitRegistrationPayment(
      token,
      proofUrl,
      paymentMethod
    );

    if (updated) {
      await Promise.allSettled([
        sendDiscordWebhook(
          "Paso 3 · Comprobante de Pago Recibido (Por chequear)",
          `Equipo/Jugador: ${updated.team_name}`,
          [
            {
              name: "Medio",
              value:
                paymentMethod === "chile_transfer"
                  ? "Transferencia Chile"
                  : "AstroPay",
              inline: true,
            },
            { name: "Discord", value: updated.captain_discord, inline: true },
            {
              name: "Teléfono / WhatsApp",
              value: updated.captain_phone || "No informado",
              inline: true,
            },
          ],
          0x10b981
        ),
        sendConfirmationEmail({
          to: updated.captain_email,
          subject: "Recibimos tu comprobante · En validación final",
          html: `
            <div style="font-family:sans-serif;max-width:560px;margin:auto;padding:24px;background:#0D131D;color:#F8FAFC;border-radius:16px;">
              <h2 style="color:#10B981;">¡Comprobante recibido!</h2>
              <p>Estamos chequeando la transferencia de <strong>${updated.team_name}</strong>. Apenas la verifiquemos recibirás tu correo oficial de inscripción confirmada.</p>
            </div>
          `,
        }),
      ]);
    }

    return NextResponse.json({ registration: updated });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Error subiendo comprobante",
      },
      { status: 400 }
    );
  }
}
