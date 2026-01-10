"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { api } from "../../../../lib/api";
import { RoleGuard } from "../../../../components/RoleGuard";
import { TableCard } from "../../../../components/TableCard";
import { formatDate, formatMoney } from "../../../../lib/format";

export default function BibliothecaireReservationsPage() {
  const [reservations, setReservations] = useState<any[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statut, setStatut] = useState("EN_ATTENTE");
  const [search, setSearch] = useState("");
  const [ordering, setOrdering] = useState("-date_creation");

  const fetchReservations = useCallback(
    async (page = 1) => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get("/api/reservations/", {
          params: {
            page,
            statut: statut || undefined,
            search: search || undefined,
            ordering: ordering || undefined,
          },
        });
        setReservations(response.data.results || []);
        setPagination(response.data.pagination || { page: 1, pages: 1 });
      } catch (err: any) {
        setError(err?.response?.data?.detail || "Impossible de charger les réservations.");
      } finally {
        setLoading(false);
      }
    },
    [statut, search, ordering]
  );

  useEffect(() => {
    fetchReservations(1);
  }, [fetchReservations]);

  const handleValider = async (reservationId: number) => {
    setError(null);
    try {
      await api.post(`/api/reservations/${reservationId}/valider/`);
      await fetchReservations(pagination.page);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Impossible de valider cette réservation.");
    }
  };

  const handleRefuser = async (reservationId: number) => {
    setError(null);
    try {
      await api.post(`/api/reservations/${reservationId}/refuser/`);
      await fetchReservations(pagination.page);
    } catch (err: any) {
      setError(err?.response?.data?.detail || "Impossible de refuser cette réservation.");
    }
  };

  const getStatutBadge = (statut: string) => {
    const styles: Record<string, { bg: string; text: string }> = {
      EN_ATTENTE: { bg: "bg-yellow-50", text: "text-yellow-600" },
      VALIDEE: { bg: "bg-emerald-50", text: "text-emerald-600" },
      REFUSEE: { bg: "bg-red-50", text: "text-red-600" },
      ANNULEA: { bg: "bg-slate-50", text: "text-slate-600" },
      EXPIREE: { bg: "bg-orange-50", text: "text-orange-600" },
      REMISE: { bg: "bg-blue-50", text: "text-blue-600" },
    };
    const style = styles[statut] || styles.EN_ATTENTE;
    return (
      <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${style.bg} ${style.text}`}>
        {statut}
      </span>
    );
  };

  return (
    <RoleGuard allowed={["BIBLIOTHECAIRE"]}>
      <div className="space-y-6">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <TableCard title="Gestion des réservations">
          <div className="mb-4 grid gap-3 lg:grid-cols-4">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              placeholder="Recherche (titre, lecteur)..."
            />
            <select
              value={statut}
              onChange={(event) => setStatut(event.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Tous les statuts</option>
              <option value="EN_ATTENTE">En attente</option>
              <option value="VALIDEE">Validée</option>
              <option value="REFUSEE">Refusée</option>
              <option value="ANNULEA">Annulée</option>
              <option value="EXPIREE">Expirée</option>
              <option value="REMISE">Remise</option>
            </select>
            <select
              value={ordering}
              onChange={(event) => setOrdering(event.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="-date_creation">Plus récent</option>
              <option value="date_creation">Plus ancien</option>
              <option value="statut">Statut (A-Z)</option>
              <option value="-statut">Statut (Z-A)</option>
            </select>
          </div>

          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-400">
              <tr>
                <th className="py-2">Lecteur</th>
                <th className="py-2">Ouvrage</th>
                <th className="py-2">Période</th>
                <th className="py-2">Montant estimé</th>
                <th className="py-2">Statut</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((res) => (
                <tr key={res.id} className="border-t border-slate-100">
                  <td className="py-3 text-slate-700">{res.adherent_username}</td>
                  <td className="py-3 text-slate-600">{res.ouvrage_titre}</td>
                  <td className="py-3 text-slate-600">
                    {formatDate(res.date_debut)} → {formatDate(res.date_fin)}
                  </td>
                  <td className="py-3 text-slate-600">{formatMoney(res.montant_estime)}</td>
                  <td className="py-3">{getStatutBadge(res.statut)}</td>
                  <td className="py-3 text-right">
                    {res.statut === "EN_ATTENTE" ? (
                      <div className="flex gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => handleValider(res.id)}
                          className="flex items-center gap-1 rounded-full border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-600 hover:bg-emerald-50"
                        >
                          <CheckCircle className="h-3 w-3" />
                          Valider
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRefuser(res.id)}
                          className="flex items-center gap-1 rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <XCircle className="h-3 w-3" />
                          Refuser
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Non modifiable</span>
                    )}
                  </td>
                </tr>
              ))}
              {!loading && reservations.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-sm text-slate-400">
                    Aucune réservation.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
            <span>
              Page {pagination.page} / {pagination.pages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const prev = pagination.page - 1;
                  if (prev >= 1) fetchReservations(prev);
                }}
                disabled={pagination.page <= 1}
                className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-50"
              >
                Précédent
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = pagination.page + 1;
                  if (next <= pagination.pages) fetchReservations(next);
                }}
                disabled={pagination.page >= pagination.pages}
                className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-50"
              >
                Suivant
              </button>
            </div>
          </div>
        </TableCard>
      </div>
    </RoleGuard>
  );
}
