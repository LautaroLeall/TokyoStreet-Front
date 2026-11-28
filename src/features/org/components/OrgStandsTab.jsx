import {
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Plus,
  Upload,
  X,
} from "lucide-react";
import {
  STAND_CATEGORIES,
  STAND_PAGE_SIZES,
  STAND_STATUS_FILTERS,
} from "@/lib/orgConstants";
import { OrgStandRow } from "./OrgStandRow";
import { OrgStandToolsPanels } from "./OrgStandToolsPanels";

export function OrgStandsTab({
  standsList,
  standSearch,
  setStandSearch,
  categoryFilter,
  setCategoryFilter,
  standStatusFilter = "all",
  setStandStatusFilter,
  standPageSize,
  setStandPageSize,
  setStandPage,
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
  sessionPasswords = {},
  standToolNotice,
  setStandToolNotice,
  filteredStands,
  paginatedStands,
  totalStandPages,
  safeStandPage,
  standStartIndex,
  standEndIndex,
  onToggleStand,
  onSaveStand,
  onImportCsv,
  onProvisionUsers,
  onDownloadCredentialsCsv,
}) {
  const activeStandsCount = standsList.filter(
    (s) => s.status === "active",
  ).length;

  const handleOpenNewStandForm = () => {
    const nextNum =
      standsList.reduce((max, s) => Math.max(max, s.number || 0), 0) + 1;
    setStandForm({
      id: null,
      number: String(nextNum),
      name: "",
      category: "Merchandising",
      contactName: "",
      accessPassword: "",
      status: "active",
    });
    setStandTool((prev) => (prev === "form" ? null : "form"));
  };

  const handleEditStand = (stand) => {
    setStandForm({
      id: stand.id,
      number: String(stand.number),
      name: stand.name,
      category: stand.category || "Merchandising",
      contactName: stand.contact_name || "",
      accessPassword: "",
      currentPassword:
        stand.access_password || sessionPasswords[stand.number] || "",
      status: stand.status || "active",
    });
    setStandTool("form");
  };

  return (
    <div className="space-y-4">
      {/* Barra de acciones en 1 sola línea */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleOpenNewStandForm}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-cyan-300/35 bg-cyan-300/10 px-3 font-mono text-xs font-bold uppercase text-cyan-300 transition hover:bg-cyan-300/20"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Nuevo</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setStandTool((prev) => (prev === "csv" ? null : "csv"))
            }
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-navy-900 px-3 font-mono text-xs font-bold uppercase text-lilac-200 transition hover:text-white"
          >
            <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>CSV</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onProvisionUsers}
          disabled={provisioningUsers}
          className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-pink-400/40 bg-pink-600/20 px-3 font-mono text-xs font-bold uppercase text-pink-300 transition hover:bg-pink-600/30"
        >
          <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {provisioningUsers ? "..." : `Accesos (${activeStandsCount})`}
          </span>
        </button>
      </div>

      {standToolNotice ? (
        <div
          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 font-mono text-xs ${
            standToolNotice.type === "ok"
              ? "border-ok/40 bg-ok/10 text-ok"
              : "border-warn/40 bg-warn/10 text-warn"
          }`}
        >
          <span className="truncate">{standToolNotice.text}</span>
          <button
            type="button"
            onClick={() => setStandToolNotice(null)}
            className="shrink-0 underline"
          >
            Cerrar
          </button>
        </div>
      ) : null}

      <OrgStandToolsPanels
        standTool={standTool}
        setStandTool={setStandTool}
        standForm={standForm}
        setStandForm={setStandForm}
        savingStand={savingStand}
        csvText={csvText}
        setCsvText={setCsvText}
        importingCsv={importingCsv}
        provisionedList={provisionedList}
        onSaveStand={onSaveStand}
        onImportCsv={onImportCsv}
        onDownloadCredentialsCsv={onDownloadCredentialsCsv}
      />

      {/* Buscador y filtros en 1 tira limpia */}
      <div className="space-y-2">
        <div className="relative">
          <input
            type="text"
            value={standSearch}
            placeholder="Buscar stand por nombre o número..."
            onChange={(e) => {
              setStandSearch(e.target.value);
              setStandPage(1);
            }}
            className="h-10 w-full rounded-lg border border-white/15 bg-navy-900 pl-3.5 pr-9 font-mono text-xs text-white placeholder-lilac-400 focus:border-cyan-300 focus:outline-none sm:text-sm"
          />
          {standSearch ? (
            <button
              type="button"
              aria-label="Limpiar"
              onClick={() => {
                setStandSearch("");
                setStandPage(1);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-lilac-400 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {STAND_STATUS_FILTERS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setStandStatusFilter?.(st.id);
                setStandPage(1);
              }}
              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
                standStatusFilter === st.id
                  ? "bg-pink-600 text-white"
                  : "border border-white/10 bg-navy-900 text-lilac-300 hover:text-white"
              }`}
            >
              {st.label}
            </button>
          ))}

          <span className="mx-1 text-white/15">|</span>

          {STAND_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategoryFilter(cat);
                setStandPage(1);
              }}
              className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase transition ${
                categoryFilter === cat
                  ? "bg-cyan-300 text-navy-950"
                  : "border border-white/10 bg-navy-900 text-lilac-300 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Lista minimalista de stands */}
      <div className="divide-y divide-white/10 border-y border-white/10">
        {paginatedStands.length > 0 ? (
          paginatedStands.map((stand) => (
            <OrgStandRow
              key={stand.id}
              stand={stand}
              sessionPassword={sessionPasswords[stand.number] || ""}
              updatingStandId={updatingStandId}
              onEditStand={handleEditStand}
              onToggleStand={onToggleStand}
              onCopyNotice={setStandToolNotice}
            />
          ))
        ) : (
          <div className="py-8 text-center font-mono text-xs text-lilac-400">
            {standsList.length === 0 ? (
              <span>
                Todavía no hay stands cargados en la base de datos. Tocá{" "}
                <strong className="text-cyan-300">+ Nuevo</strong> o{" "}
                <strong className="text-white">CSV</strong> para cargar el
                primero.
              </span>
            ) : (
              <>
                Sin resultados.{" "}
                <button
                  type="button"
                  onClick={() => {
                    setStandSearch("");
                    setCategoryFilter("Todos");
                    setStandStatusFilter?.("all");
                    setStandPage(1);
                  }}
                  className="text-cyan-300 underline"
                >
                  Limpiar filtros
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Paginación compacta en 1 línea */}
      <div className="flex items-center justify-between gap-2 font-mono text-xs text-lilac-400">
        <span>
          {filteredStands.length > 0
            ? `${standStartIndex + 1}–${standEndIndex} de ${filteredStands.length}`
            : "0 puestos"}
        </span>

        {totalStandPages > 1 ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safeStandPage <= 1}
              onClick={() => setStandPage((prev) => Math.max(1, prev - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-navy-900 text-lilac-300 disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="px-2 text-white">
              {safeStandPage} / {totalStandPages}
            </span>
            <button
              type="button"
              disabled={safeStandPage >= totalStandPages}
              onClick={() =>
                setStandPage((prev) => Math.min(totalStandPages, prev + 1))
              }
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-navy-900 text-lilac-300 disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="flex items-center gap-1">
          {STAND_PAGE_SIZES.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => {
                setStandPageSize(size);
                setStandPage(1);
              }}
              className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${
                standPageSize === size
                  ? "bg-pink-600 text-white"
                  : "text-lilac-400"
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
