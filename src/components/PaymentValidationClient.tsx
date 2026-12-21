"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
  Upload,
  XCircle,
} from "lucide-react";
import { compressPaymentProof } from "@/lib/compress-image";
import { PaymentMethod, RegistrationStatus } from "@/lib/types";

interface PaymentValidationData {
  registration: {
    id: string;
    team_name: string;
    tournament_title: string;
    mode: string;
    fee_clp: number;
    fee_usd: number;
    payment_method: PaymentMethod;
    status: RegistrationStatus;
    proof_url: string;
    payment_authorized: boolean;
  };
  private_payment_info: {
    chile_bank_info: string;
    astropay_info: string;
  };
}

export default function PaymentValidationClient({
  token,
  backHref = "/wild-rift",
  initialData,
}: {
  token: string;
  backHref?: string;
  initialData: PaymentValidationData;
}) {
  const [reg, setReg] = useState(initialData.registration);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initialData.registration.payment_method
  );
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(
    initialData.registration.status === "payment_submitted" ||
      initialData.registration.status === "approved"
  );

  const isWaitingAuth =
    !reg.payment_authorized && reg.status === "pre_registered";
  const isRejected = reg.status === "rejected";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!proofFile) {
      setError("Selecciona la captura o PDF de tu comprobante.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const optimized = await compressPaymentProof(proofFile);
      const formData = new FormData();
      formData.append("payment_method", paymentMethod);
      formData.append("proof", optimized);

      const res = await fetch(`/api/tournaments/payment/${token}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo subir el comprobante.");
      }
      setReg((prev) => ({
        ...prev,
        status: data.registration.status,
        proof_url: data.registration.proof_url,
        payment_authorized: true,
      }));
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="nexus-esports-bg min-h-screen px-4 py-12 text-slate-100">
      <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-500/30 bg-[#0D131D]/95 p-6 shadow-2xl sm:p-10">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver a The OG Nexus Vipers
        </Link>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] font-bold uppercase text-indigo-300">
              <Lock className="h-3 w-3" />
              Validación Privada de Torneo
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              {reg.tournament_title}
            </h1>
            <p className="text-sm text-slate-300">
              Participante / Equipo: <strong>{reg.team_name}</strong> ({reg.mode})
            </p>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              reg.status === "approved"
                ? "bg-emerald-500/20 text-emerald-300"
                : reg.status === "rejected"
                  ? "bg-rose-500/20 text-rose-300"
                  : reg.status === "payment_submitted"
                    ? "bg-cyan-500/20 text-cyan-300"
                    : reg.payment_authorized
                      ? "bg-indigo-500/20 text-indigo-300"
                      : "bg-amber-500/20 text-amber-300"
            }`}
          >
            {reg.status === "approved"
              ? "Inscrito oficial"
              : reg.status === "rejected"
                ? "Rechazado"
                : reg.status === "payment_submitted"
                  ? "Comprobante en revisión"
                  : reg.payment_authorized
                    ? "Pago autorizado"
                    : "Esperando autorización"}
          </span>
        </div>

        {/* Barra de progreso 4 etapas */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-[11px] font-bold">
          <div className="rounded-xl bg-emerald-500/20 p-2 text-emerald-300">
            1. Pre-inscrito ✓
          </div>
          <div
            className={`rounded-xl p-2 ${
              reg.payment_authorized
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/60"
            }`}
          >
            2. Pago autorizado{reg.payment_authorized ? " ✓" : ""}
          </div>
          <div
            className={`rounded-xl p-2 ${
              done
                ? "bg-emerald-500/20 text-emerald-300"
                : reg.payment_authorized
                  ? "bg-indigo-500/25 text-indigo-200 ring-1 ring-indigo-400"
                  : "bg-white/5 text-slate-400"
            }`}
          >
            3. Comprobante{done ? " ✓" : ""}
          </div>
          <div
            className={`rounded-xl p-2 ${
              reg.status === "approved"
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-white/5 text-slate-400"
            }`}
          >
            4. Inscrito oficial{reg.status === "approved" ? " ✓" : ""}
          </div>
        </div>

        {isRejected ? (
          <div className="mt-8 rounded-2xl border border-rose-500/35 bg-rose-950/25 p-8 text-center">
            <XCircle className="mx-auto h-12 w-12 text-rose-400" />
            <h2 className="mt-3 text-xl font-bold text-white">
              Esta inscripción fue rechazada
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
              Si crees que hubo un error, contáctanos por Discord o WhatsApp de
              la comunidad para revisarlo contigo.
            </p>
          </div>
        ) : isWaitingAuth ? (
          <div className="mt-8 rounded-2xl border border-amber-500/35 bg-amber-950/20 p-8 text-center">
            <Clock className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="mt-3 text-xl font-bold text-white">
              Pre-inscripción en revisión
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
              Tu solicitud aún está esperando autorización de pago por parte de
              Nesdry / Staff. Apenas te autoricemos recibirás un correo con los
              datos privados de transferencia y este mismo enlace se habilitará
              para subir tu comprobante.
            </p>
          </div>
        ) : done ? (
          <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-950/25 p-8 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="mt-3 text-xl font-bold text-white">
              {reg.status === "approved"
                ? "¡Tu cupo ya está oficialmente confirmado!"
                : "¡Comprobante recibido!"}
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
              {reg.status === "approved"
                ? "Te enviamos tu correo oficial de confirmación. Nos vemos en Discord 15 minutos antes de iniciar."
                : "Estamos chequeando tu transferencia. Apenas la confirmemos te llegará tu correo oficial de inscripción."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2">
                Elige el medio de tu aporte (privado)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("chile_transfer")}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                    paymentMethod === "chile_transfer"
                      ? "border-emerald-400 bg-emerald-500/15 text-emerald-300"
                      : "border-white/10 text-slate-300"
                  }`}
                >
                  Transferencia Chile (${reg.fee_clp.toLocaleString("es-CL")} CLP)
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("astropay")}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                    paymentMethod === "astropay"
                      ? "border-indigo-400 bg-indigo-500/20 text-indigo-300"
                      : "border-white/10 text-slate-300"
                  }`}
                >
                  AstroPay Internacional (${reg.fee_usd} USD)
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-white/15 bg-[#070B10] p-4 text-xs leading-relaxed text-slate-200">
              <div className="flex items-center gap-1.5 font-bold text-emerald-300 mb-1.5">
                <ShieldCheck className="h-4 w-4" />
                <span>Instrucciones privadas para tu inscripción:</span>
              </div>
              <p className="whitespace-pre-line">
                {paymentMethod === "chile_transfer"
                  ? initialData.private_payment_info.chile_bank_info
                  : initialData.private_payment_info.astropay_info}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-2">
                Adjuntar Comprobante (JPG, PNG o PDF)
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-emerald-400/40 bg-emerald-500/5 p-6 text-center hover:bg-emerald-500/10 transition">
                <Upload className="h-6 w-6 text-emerald-400" />
                <span className="mt-2 text-xs font-medium text-slate-200">
                  {proofFile
                    ? proofFile.name
                    : "Haz clic aquí para subir tu comprobante"}
                </span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>
              <p className="mt-1.5 text-[11px] text-slate-400">
                Optimización automática activada: comprimimos tu captura sin
                perder nitidez.
              </p>
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-400">{error}</p>
            )}

            <button
              disabled={submitting}
              type="submit"
              className="w-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 py-3 text-sm font-extrabold text-slate-950 transition hover:opacity-95 disabled:opacity-60"
            >
              {submitting
                ? "Enviando validación..."
                : "Enviar comprobante de transferencia"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
