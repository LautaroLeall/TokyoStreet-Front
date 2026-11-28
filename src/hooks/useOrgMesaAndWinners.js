import { useCallback, useEffect, useState } from "react";
import { confettiBurst } from "@/lib/confettiBurst";
import { downloadWinnersCsv } from "@/lib/csvExport";
import {
  orgListWinners,
  orgMarkDelivered,
  orgVerifyTicket,
} from "@/services/staffService";

export function useOrgMesaAndWinners({ dashboard, setTab, fetchDashboard }) {
  const [ticketInput, setTicketInput] = useState("");
  const [verifyingTicket, setVerifyingTicket] = useState(false);
  const [verifiedTicket, setVerifiedTicket] = useState(null);
  const [ticketError, setTicketError] = useState("");
  const [deliveringTicket, setDeliveringTicket] = useState(false);
  const [deliverySuccess, setDeliverySuccess] = useState("");

  const [winnersList, setWinnersList] = useState([]);
  const [loadingWinners, setLoadingWinners] = useState(false);
  const [winnerSearch, setWinnerSearch] = useState("");
  const [winnerStatusFilter, setWinnerStatusFilter] = useState("all");

  // Mantener sincronizado en tiempo real el ticket abierto en Mesa si otro dispositivo lo entrega
  useEffect(() => {
    if (!verifiedTicket?.code || winnersList.length === 0) return;
    const match = winnersList.find(
      (w) => w.ticket_code === verifiedTicket.code,
    );
    if (match && match.status !== verifiedTicket.status) {
      setVerifiedTicket((prev) =>
        prev
          ? {
              ...prev,
              status: match.status,
              delivered_at: match.delivered_at ?? prev.delivered_at,
            }
          : null,
      );
    }
  }, [winnersList, verifiedTicket?.code, verifiedTicket?.status]);

  const fetchWinners = useCallback(async () => {
    setLoadingWinners(true);
    try {
      const res = await orgListWinners({ limit: 200 });
      if (res.ok) setWinnersList(res.winners || []);
    } finally {
      setLoadingWinners(false);
    }
  }, []);

  const handleTicketInputChange = (val) => {
    let clean = val.toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!clean.startsWith("TS-") && clean.length > 2 && !clean.includes("-")) {
      clean = `TS-${clean}`;
    }
    setTicketInput(clean);
  };

  const handleVerifyTicket = async (e) => {
    e?.preventDefault?.();
    setTicketError("");
    setDeliverySuccess("");
    setVerifiedTicket(null);
    const clean = ticketInput.trim().toUpperCase();
    if (!clean) return;
    setVerifyingTicket(true);
    try {
      const res = await orgVerifyTicket(clean);
      if (res.ok) setVerifiedTicket(res.ticket);
      else
        setTicketError("Ticket no encontrado. Verificá el código ingresado.");
    } catch (err) {
      setTicketError(err.message || "Error al consultar ticket.");
    } finally {
      setVerifyingTicket(false);
    }
  };

  const loadTicketCodeInMesa = (code) => {
    setTicketInput(code);
    setTab("mesa");
    setTicketError("");
    setDeliverySuccess("");
    orgVerifyTicket(code).then((r) => {
      if (r.ok) setVerifiedTicket(r.ticket);
    });
  };

  const handleConfirmDelivery = async (ticketCode) => {
    setDeliveringTicket(true);
    setTicketError("");
    try {
      const res = await orgMarkDelivered(ticketCode);
      if (res.ok) {
        confettiBurst();
        if (res.auto_closed) {
          setDeliverySuccess(
            `¡Ganador ${res.winners_confirmed}/${res.prize_cap} confirmado (${ticketCode})! Se alcanzó el límite: el juego se CERRÓ AUTOMÁTICAMENTE y se avisó en tiempo real a todos los stands.`,
          );
        } else {
          setDeliverySuccess(
            `¡Premio ${ticketCode} validado y ENTREGADO en mano! (Ganadores confirmados: ${
              res.winners_confirmed ?? (dashboard?.tickets_delivered || 0) + 1
            }/${res.prize_cap ?? dashboard?.prize_cap ?? 100})`,
          );
        }
        setVerifiedTicket((prev) =>
          prev ? { ...prev, status: "delivered" } : null,
        );
        await Promise.all([fetchDashboard(), fetchWinners()]);
      } else {
        setTicketError(
          res.error === "already_delivered"
            ? "Este ticket ya fue validado y su premio ya figura entregado."
            : res.error === "prize_cap_reached"
              ? res.message ||
                "Ya se alcanzó el límite máximo de ganadores confirmados."
              : res.message || "No se pudo marcar la entrega.",
        );
      }
    } catch (err) {
      setTicketError(err.message || "Error al registrar entrega.");
    } finally {
      setDeliveringTicket(false);
    }
  };

  const filteredWinners = winnersList.filter((w) => {
    const term = winnerSearch.trim().toLowerCase();
    const matchesSearch =
      !term ||
      w.participant_name?.toLowerCase().includes(term) ||
      w.ticket_code?.toLowerCase().includes(term) ||
      w.dni_masked?.includes(term);
    const matchesStatus =
      winnerStatusFilter === "all" || w.status === winnerStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return {
    ticketInput,
    setTicketInput,
    verifyingTicket,
    verifiedTicket,
    setVerifiedTicket,
    ticketError,
    setTicketError,
    deliveringTicket,
    deliverySuccess,
    winnersList,
    loadingWinners,
    winnerSearch,
    setWinnerSearch,
    winnerStatusFilter,
    setWinnerStatusFilter,
    filteredWinners,
    fetchWinners,
    handleTicketInputChange,
    handleVerifyTicket,
    loadTicketCodeInMesa,
    handleConfirmDelivery,
    exportWinnersCsv: () => downloadWinnersCsv(winnersList),
  };
}
