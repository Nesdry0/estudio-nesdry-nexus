import { headers } from "next/headers";
import Link from "next/link";
import PaymentValidationClient from "@/components/PaymentValidationClient";
import { detectSiteHost } from "@/lib/domains";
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
  const headerList = await headers();
  const host =
    headerList.get("x-forwarded-host") || headerList.get("host") || "";
  const backHref = detectSiteHost(host).isWildRiftHost ? "/" : "/wild-rift";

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
            href={backHref}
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

  const isAuthorized =
    Boolean(registration.payment_authorized) ||
    registration.status === "payment_submitted" ||
    registration.status === "approved";

  return (
    <PaymentValidationClient
      token={token}
      backHref={backHref}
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
          payment_authorized: isAuthorized,
        },
        private_payment_info: {
          chile_bank_info: isAuthorized ? settings.chile_bank_info : "",
          astropay_info: isAuthorized ? settings.astropay_info : "",
        },
      }}
    />
  );
}
