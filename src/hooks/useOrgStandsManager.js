import { useCallback, useMemo, useState } from "react";
import { parseStandsCsvText } from "@/lib/csvExport";
import { EMPTY_STAND_FORM } from "@/lib/orgConstants";
import {
  buildStandCredentialsList,
  copyAllStandCredentials,
  downloadStandCredentialsTxt,
  downloadStandCredentialsXlsx,
} from "@/lib/standCredentialsExport";
import {
  orgImportStands,
  orgListStands,
  orgProvisionStandUsers,
  orgSetStandStatus,
  orgUpsertStand,
} from "@/services/staffService";

export function useOrgStandsManager({ fetchDashboard }) {
  const [standsList, setStandsList] = useState([]);
  const [standSearch, setStandSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todos");
  const [standStatusFilter, setStandStatusFilter] = useState("all");
  const [standPage, setStandPage] = useState(1);
  const [standPageSize, setStandPageSize] = useState(10);
  const [updatingStandId, setUpdatingStandId] = useState(null);

  const [standTool, setStandTool] = useState(null);
  const [standForm, setStandForm] = useState(EMPTY_STAND_FORM);
  const [savingStand, setSavingStand] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [importingCsv, setImportingCsv] = useState(false);
  const [provisioningUsers, setProvisioningUsers] = useState(false);
  const [provisionedList, setProvisionedList] = useState([]);
  const [sessionPasswords, setSessionPasswords] = useState({});
  const [standToolNotice, setStandToolNotice] = useState(null);

  const fetchStands = useCallback(async () => {
    try {
      const res = await orgListStands();
      if (res.ok) setStandsList(res.stands || []);
    } catch {
      // Ignorar errores transitorios de red en polling
    }
  }, []);

  const clearSessionPasswords = useCallback(() => {
    setSessionPasswords({});
  }, []);

  const handleToggleStand = async (standId, currentStatus) => {
    setUpdatingStandId(standId);
    const nextStatus = currentStatus === "active" ? "disabled" : "active";
    try {
      const res = await orgSetStandStatus(standId, nextStatus);
      if (res.ok) {
        setStandsList((prev) =>
          prev.map((s) =>
            s.id === standId ? { ...s, status: nextStatus } : s,
          ),
        );
        await fetchDashboard();
      }
    } finally {
      setUpdatingStandId(null);
    }
  };

  const handleSaveStand = async (e) => {
    e?.preventDefault?.();
    const nextAutoNum =
      standsList.reduce((max, s) => Math.max(max, s.number || 0), 0) + 1;
    const parsedNum = Number.parseInt(standForm.number, 10);
    const num = Number.isNaN(parsedNum) ? nextAutoNum : parsedNum;
    if (!standForm.name.trim() || standForm.name.trim().length < 2) {
      setStandToolNotice({
        type: "warn",
        text: "El nombre del stand debe tener al menos 2 caracteres.",
      });
      return;
    }
    if (num < 1 || num > 500) {
      setStandToolNotice({
        type: "warn",
        text: "Se alcanzó el límite máximo de 500 stands.",
      });
      return;
    }
    const cleanPass = (standForm.accessPassword || "").trim();
    if (cleanPass && cleanPass.length < 6) {
      setStandToolNotice({
        type: "warn",
        text: "La contraseña del stand debe tener al menos 6 caracteres.",
      });
      return;
    }

    setSavingStand(true);
    setStandToolNotice(null);
    try {
      const padded = String(num).padStart(2, "0");
      const res = await orgUpsertStand({
        id: standForm.id,
        number: num,
        name: standForm.name.trim(),
        category: "General",
        contactName: standForm.contactName?.trim() || null,
        status: standForm.status || "active",
        accessPassword: cleanPass || null,
      });
      if (res.ok) {
        const finalPass = res.provisioned_password || cleanPass;
        if (res.auth_provisioned && finalPass) {
          setSessionPasswords((prev) => ({ ...prev, [num]: finalPass }));
          setStandToolNotice({
            type: "ok",
            text: `Stand "${standForm.name.trim()}" guardado · Correo: stand${padded}@tokyostreet.com.ar | Clave: ${finalPass}`,
          });
        } else if (res.auth_error) {
          setStandToolNotice({
            type: "warn",
            text: `Stand "${standForm.name.trim()}" guardado en la base, pero falló la clave en Auth: ${res.auth_error}`,
          });
        } else {
          setStandToolNotice({
            type: "ok",
            text: `Stand "${standForm.name.trim()}" actualizado en la base de datos.`,
          });
        }
        setStandForm(EMPTY_STAND_FORM);
        setStandTool(null);
        await Promise.all([fetchStands(), fetchDashboard()]);
      } else {
        setStandToolNotice({
          type: "warn",
          text: res.message || "No se pudo guardar el stand.",
        });
      }
    } finally {
      setSavingStand(false);
    }
  };

  const handleImportCsv = async (e) => {
    e?.preventDefault?.();
    const nextStartNumber =
      standsList.reduce((max, s) => Math.max(max, s.number || 0), 0) + 1;
    const parsedRows = parseStandsCsvText(csvText, nextStartNumber);
    if (parsedRows.length === 0) {
      setStandToolNotice({
        type: "warn",
        text: "Pegá al menos un nombre de stand válido (1 nombre por línea).",
      });
      return;
    }

    const existingNames = new Set(
      standsList.map((s) =>
        String(s.name || "")
          .replace(/\s+/g, " ")
          .trim()
          .toLowerCase(),
      ),
    );
    const hasExplicitCsv = /[;,]/.test(csvText);
    const rows = hasExplicitCsv
      ? parsedRows
      : parsedRows.filter((r) => !existingNames.has(r.name.toLowerCase()));
    const skippedCount = parsedRows.length - rows.length;

    if (rows.length === 0) {
      setStandToolNotice({
        type: "warn",
        text: `Todos los stands pegados (${skippedCount}) ya estaban cargados en la base.`,
      });
      return;
    }

    // Reasignar numeración interna consecutiva limpia cuando se filtraron duplicados
    let seq = nextStartNumber;
    const normalizedRows = hasExplicitCsv
      ? rows
      : rows.map((r) => ({ ...r, number: seq++, category: "General" }));

    setImportingCsv(true);
    setStandToolNotice(null);
    try {
      const res = await orgImportStands(normalizedRows);
      if (res.ok) {
        const count = res.imported_count || normalizedRows.length;
        const dupMsg =
          skippedCount > 0 ? ` (${skippedCount} ya existentes omitidos)` : "";

        // Generar automáticamente cuentas y contraseñas para los stands recién cargados
        const provRes = await orgProvisionStandUsers({
          action: "provision_batch",
          standNumbers: normalizedRows.map((r) => r.number),
          onlyActive: false,
        });

        if (provRes.ok && Array.isArray(provRes.credentials)) {
          setProvisionedList((prev) => {
            const merged = new Map();
            for (const item of prev) {
              if (item?.stand_number) merged.set(item.stand_number, item);
            }
            for (const item of provRes.credentials) {
              if (item?.stand_number) merged.set(item.stand_number, item);
            }
            return Array.from(merged.values());
          });
          setSessionPasswords((prev) => {
            const next = { ...prev };
            for (const cred of provRes.credentials) {
              if (cred.stand_number && cred.password) {
                next[cred.stand_number] = cred.password;
              }
            }
            return next;
          });
          setStandToolNotice({
            type: "ok",
            text: `Se cargaron ${count} stands con sus correos y claves listos${dupMsg}. Ya podés exportar en Excel, TXT o copiar todos.`,
          });
          setStandTool("credentials");
        } else {
          setStandToolNotice({
            type: "warn",
            text: `Se cargaron ${count} stands${dupMsg}, pero falló la creación de claves: ${provRes.message || "verificá Edge Function en Supabase"}.`,
          });
          setStandTool("credentials");
        }

        setCsvText("");
        await Promise.all([fetchStands(), fetchDashboard()]);
      } else {
        setStandToolNotice({
          type: "warn",
          text: res.message || "Error al importar la lista de stands.",
        });
      }
    } finally {
      setImportingCsv(false);
    }
  };

  const handleProvisionUsers = async (specificNumbers = []) => {
    setProvisioningUsers(true);
    setStandToolNotice(null);
    try {
      const res = await orgProvisionStandUsers({
        action: "provision_batch",
        standNumbers: Array.isArray(specificNumbers) ? specificNumbers : [],
        onlyActive: true,
      });
      if (res.ok && Array.isArray(res.credentials)) {
        setProvisionedList((prev) => {
          const merged = new Map();
          for (const item of prev) {
            if (item?.stand_number) merged.set(item.stand_number, item);
          }
          for (const item of res.credentials) {
            if (item?.stand_number) merged.set(item.stand_number, item);
          }
          return Array.from(merged.values());
        });
        setSessionPasswords((prev) => {
          const next = { ...prev };
          for (const cred of res.credentials) {
            if (cred.stand_number && cred.password) {
              next[cred.stand_number] = cred.password;
            }
          }
          return next;
        });
        setStandTool("credentials");
        setStandToolNotice({
          type: "ok",
          text: `Claves generadas para ${res.credentials.length} stands. Ya podés descargar en Excel (.xlsx), TXT o copiar todos.`,
        });
        await fetchStands();
      } else {
        setStandToolNotice({
          type: "warn",
          text: res.message || "No se pudieron generar las credenciales.",
        });
      }
    } finally {
      setProvisioningUsers(false);
    }
  };

  const filteredStands = standsList.filter((s) => {
    const term = standSearch.trim().toLowerCase();
    const email = `stand${String(s.number || 1).padStart(2, "0")}@tokyostreet.com.ar`;
    const matchesSearch =
      !term ||
      s.name.toLowerCase().includes(term) ||
      email.includes(term) ||
      String(s.number).includes(term);
    const matchesCat =
      categoryFilter === "Todos" ||
      s.category?.toLowerCase().includes(categoryFilter.toLowerCase());
    const matchesStatus =
      standStatusFilter === "all" || s.status === standStatusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  const totalStandPages = Math.max(
    1,
    Math.ceil(filteredStands.length / standPageSize),
  );
  const safeStandPage = Math.min(Math.max(1, standPage), totalStandPages);
  const standStartIndex = (safeStandPage - 1) * standPageSize;
  const standEndIndex = Math.min(
    standStartIndex + standPageSize,
    filteredStands.length,
  );
  const paginatedStands = filteredStands.slice(standStartIndex, standEndIndex);

  const exportableCredentials = useMemo(
    () =>
      buildStandCredentialsList({
        standsList,
        provisionedList,
        sessionPasswords,
        onlyActive: true,
      }),
    [standsList, provisionedList, sessionPasswords],
  );

  const handleOpenExportPanel = async () => {
    if (standTool === "credentials") {
      setStandTool(null);
      return;
    }
    setStandTool("credentials");
    const missingNumbers = exportableCredentials
      .filter((c) => !c.hasPassword)
      .map((c) => c.number);
    if (missingNumbers.length > 0) {
      await handleProvisionUsers(missingNumbers);
    }
  };

  const handleDownloadCredentialsExcel = () => {
    if (exportableCredentials.length === 0) {
      setStandToolNotice({
        type: "warn",
        text: "No hay stands activos para exportar.",
      });
      return;
    }
    downloadStandCredentialsXlsx(exportableCredentials);
    setStandToolNotice({
      type: "ok",
      text: `Excel (.xlsx) descargado con ${exportableCredentials.length} stands.`,
    });
  };

  const handleDownloadCredentialsTxt = () => {
    if (exportableCredentials.length === 0) {
      setStandToolNotice({
        type: "warn",
        text: "No hay stands activos para exportar.",
      });
      return;
    }
    downloadStandCredentialsTxt(exportableCredentials);
    setStandToolNotice({
      type: "ok",
      text: `Archivo TXT descargado con ${exportableCredentials.length} stands.`,
    });
  };

  const handleCopyAllCredentials = async () => {
    if (exportableCredentials.length === 0) {
      setStandToolNotice({
        type: "warn",
        text: "No hay stands activos para copiar.",
      });
      return;
    }
    const res = await copyAllStandCredentials(exportableCredentials);
    setStandToolNotice(
      res.ok
        ? {
            type: "ok",
            text: `Se copiaron todos los accesos (${res.count} stands) listos para pegar en WhatsApp.`,
          }
        : {
            type: "warn",
            text: "No se pudo copiar automáticamente. Descargá el archivo TXT o Excel.",
          },
    );
  };

  return {
    standsList,
    standSearch,
    setStandSearch,
    categoryFilter,
    setCategoryFilter,
    standStatusFilter,
    setStandStatusFilter,
    standPage,
    setStandPage,
    standPageSize,
    setStandPageSize,
    updatingStandId,
    standTool,
    setStandTool,
    standForm,
    setStandForm,
    savingStand,
    csvText,
    setCsvText,
    importingCsv,
    provisioningUsers,
    provisionedList,
    exportableCredentials,
    sessionPasswords,
    standToolNotice,
    setStandToolNotice,
    filteredStands,
    paginatedStands,
    totalStandPages,
    safeStandPage,
    standStartIndex,
    standEndIndex,
    fetchStands,
    clearSessionPasswords,
    handleToggleStand,
    handleSaveStand,
    handleImportCsv,
    handleProvisionUsers,
    handleOpenExportPanel,
    downloadCredentialsExcel: handleDownloadCredentialsExcel,
    downloadCredentialsTxt: handleDownloadCredentialsTxt,
    copyAllCredentials: handleCopyAllCredentials,
  };
}
