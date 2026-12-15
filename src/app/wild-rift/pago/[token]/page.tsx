import Link from "next/link";
import PaymentValidationClient from "@/components/PaymentValidationClient";
import {
  getRegistrationByToken,
  getSettings,
  getTournaments,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PagoPrivadoPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const registration = await getRegistrationByToken(token);

  if (!registration) {
    return (
      <div className="nexus-esports-bg min-h-[75vh] flex items-center justify-center px-4 text-center text-white">
        <div className="max-w-md rounded-3xl border border-white/15 bg-[#0D131D] p-8">
          <h1 className="text-2xl font-bold">Enlace no encontrado</h1>
          <p className="mt-2 text-sm text-slate-300">
            Este enlace privado de validación expiró o no existe.
          </p>
          <Link
            href="/wild-rift"
            className="mt-5 inline-block rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950"
          >
            Volver a Wild Rift Chile
          </Link>
        </div>
      </div>
    );
  }

  const [settings, tournaments] = await Promise.all([
    getSettings(),
    getTournaments(),
  ]);
  const tournament = tournaments.find(
    (t) => t.id === registration.tournament_id
  );

  return (
    <PaymentValidationClient
      token={token}
      initialData={{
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
        },
        private_payment_info: {
          chile_bank_info: settings.chile_bank_info,
          astropay_info: settings.astropay_info,
        },
      }}
    />
  );
}
