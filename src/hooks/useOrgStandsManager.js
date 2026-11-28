import { useCallback, useState } from "react";
import {
  downloadStandCredentialsCsv,
  parseStandsCsvText,
} from "@/lib/csvExport";
import { EMPTY_STAND_FORM } from "@/lib/orgConstants";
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
    const num = Number.parseInt(standForm.number, 10);
    if (!standForm.name.trim() || standForm.name.trim().length < 2) {
      setStandToolNotice({
        type: "warn",
        text: "El nombre del stand debe tener al menos 2 caracteres.",
      });
      return;
    }
    if (Number.isNaN(num) || num < 1 || num > 500) {
      setStandToolNotice({
        type: "warn",
        text: "El número de puesto debe estar entre 1 y 500.",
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
        category: standForm.category,
        contactName: standForm.contactName.trim() || null,
        status: standForm.status || "active",
        accessPassword: cleanPass || null,
      });
      if (res.ok) {
        const finalPass = res.provisioned_password || cleanPass;
        if (res.auth_provisioned && finalPass) {
          setSessionPasswords((prev) => ({ ...prev, [num]: finalPass }));
          setStandToolNotice({
            type: "ok",
            text: `Stand #${num} (${standForm.name.trim()}) guardado · Correo: stand${padded}@tokyostreet.com.ar | Clave: ${finalPass}`,
          });
        } else if (res.auth_error) {
          setStandToolNotice({
            type: "warn",
            text: `Stand #${num} guardado en la base, pero falló la clave en Auth: ${res.auth_error}`,
          });
        } else {
          setStandToolNotice({
            type: "ok",
            text: `Stand #${num} (${standForm.name.trim()}) actualizado en la base de datos.`,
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
    const rows = parseStandsCsvText(csvText);
    if (rows.length === 0) {
      setStandToolNotice({
        type: "warn",
        text: "Formato inválido. Usá: numero,nombre,rubro (ej: 71,Kitsune Store,Manga)",
      });
      return;
    }

    setImportingCsv(true);
    setStandToolNotice(null);
    try {
      const res = await orgImportStands(rows);
      if (res.ok) {
        setStandToolNotice({
          type: "ok",
          text: `Se importaron/actualizaron ${res.imported_count || rows.length} stands con éxito.`,
        });
        setCsvText("");
        setStandTool(null);
        await Promise.all([fetchStands(), fetchDashboard()]);
      } else {
        setStandToolNotice({
          type: "warn",
          text: res.message || "Error al importar CSV.",
        });
      }
    } finally {
      setImportingCsv(false);
    }
  };

  const handleProvisionUsers = async () => {
    setProvisioningUsers(true);
    setStandToolNotice(null);
    try {
      const res = await orgProvisionStandUsers({
        action: "provision_batch",
        onlyActive: true,
      });
      if (res.ok && Array.isArray(res.credentials)) {
        setProvisionedList(res.credentials);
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
        downloadStandCredentialsCsv(res.credentials);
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
    const matchesSearch =
      !term ||
      s.name.toLowerCase().includes(term) ||
      String(s.number).includes(term) ||
      s.category?.toLowerCase().includes(term);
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
    downloadCredentialsCsv: () => downloadStandCredentialsCsv(provisionedList),
  };
}
