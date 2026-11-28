import { useState } from "react";
import { Copy } from "lucide-react";
import {
  DEFAULT_ANALYTICS_SUMMARY,
  SITE_SHARE_BASE_URL,
} from "@/lib/orgConstants";

export function OrgTrafficPanel({ analytics }) {
  const [copiedLink, setCopiedLink] = useState("");
  const summary = analytics || DEFAULT_ANALYTICS_SUMMARY;

  const copyTrackingLink = (refKey, label) => {
    const fullUrl = `${SITE_SHARE_BASE_URL}/?ref=${refKey}`;
    navigator.clipboard?.writeText(fullUrl).catch(() => {});
    setCopiedLink(`${label}: ${fullUrl}`);
    window.setTimeout(() => setCopiedLink(""), 3000);
  };

  const sectionRows = [
    { label: "Inicio / Info general", val: summary.by_section?.home || 0 },
    { label: "Entradas", val: summary.by_section?.entradas || 0 },
    { label: "Concursos", val: summary.by_section?.concursos || 0 },
    { label: "Stands", val: summary.by_section?.stands || 0 },
    { label: "Pasaporte QR", val: summary.by_section?.pasaporte || 0 },
    {
      label: "Panel Stand (/stand)",
      val: summary.by_section?.panel_stand || 0,
    },
    {
      label: "Panel Organización (/org)",
      val: summary.by_section?.panel_org || 0,
    },
  ];

  return (
    <div className="space-y-3 border-t border-white/10 pt-5 font-mono text-xs">
      <div className="flex items-center justify-between">
        <span className="font-bold uppercase text-lilac-300">
          Ingresos a la Web (Tiempo Real)
        </span>
        <span className="text-cyan-300">
          Total:{" "}
          <strong className="text-sm text-white">
            {summary.total_visits || 0}
          </strong>{" "}
          · Dispositivos:{" "}
          <strong className="text-white">{summary.unique_visitors || 0}</strong>
        </span>
      </div>

      {/* Por dónde entraron (1 sola línea) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-white/10 py-2.5 text-lilac-300">
        <span>
          Instagram:{" "}
          <strong className="text-pink-400">
            {summary.by_source?.instagram || 0}
          </strong>
        </span>
        <span>
          WhatsApp:{" "}
          <strong className="text-ok">
            {summary.by_source?.whatsapp || 0}
          </strong>
        </span>
        <span>
          Compartido:{" "}
          <strong className="text-cyan-300">
            {summary.by_source?.share || 0}
          </strong>
        </span>
        <span>
          Directo:{" "}
          <strong className="text-white">
            {summary.by_source?.direct || 0}
          </strong>
        </span>
      </div>

      {/* Qué secciones entraron a ver */}
      <div className="divide-y divide-white/10 text-lilac-300">
        {sectionRows.map((sec) => (
          <div
            key={sec.label}
            className="flex items-center justify-between py-1.5"
          >
            <span>{sec.label}</span>
            <strong className="text-white">{sec.val}</strong>
          </div>
        ))}
      </div>

      {/* Links listos para pegar en IG, WhatsApp o Compartir */}
      <div className="space-y-1.5 pt-1">
        <span className="block text-[11px] text-lilac-400">
          Copiar links oficiales para medir cada red:
        </span>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => copyTrackingLink("ig", "Link IG copiado")}
            className="inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-navy-900 px-2 text-[11px] font-bold text-pink-300 transition hover:border-pink-400 hover:text-white"
          >
            <Copy className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Link IG</span>
          </button>
          <button
            type="button"
            onClick={() => copyTrackingLink("wp", "Link WhatsApp copiado")}
            className="inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-navy-900 px-2 text-[11px] font-bold text-ok transition hover:border-ok hover:text-white"
          >
            <Copy className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Link WP</span>
          </button>
          <button
            type="button"
            onClick={() => copyTrackingLink("share", "Link Compartir copiado")}
            className="inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-navy-900 px-2 text-[11px] font-bold text-cyan-300 transition hover:border-cyan-300 hover:text-white"
          >
            <Copy className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>Compartir</span>
          </button>
        </div>
        {copiedLink ? (
          <p className="text-[11px] text-ok">{copiedLink}</p>
        ) : null}
      </div>
    </div>
  );
}
