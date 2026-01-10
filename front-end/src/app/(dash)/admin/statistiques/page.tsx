"use client";

import { useEffect, useState } from "react";
import { api } from "../../../../lib/api";
import { RoleGuard } from "../../../../components/RoleGuard";
import { BarList } from "../../../../components/BarList";
import { StatCard } from "../../../../components/StatCard";
import { DonutChart } from "../../../../components/DonutChart";

export default function AdminStatistiquesPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const roleStats = stats?.utilisateurs_par_role || [];
  const ouvragesStats = stats?.ouvrages_par_type || [];
  const reservationStats = stats?.reservations_par_statut || [];

  const getRoleCount = (role: string) =>
    Number(roleStats.find((item: any) => item.role === role)?.total ?? 0);
  const getOuvrageCount = (type: string) =>
    Number(ouvragesStats.find((item: any) => item.type === type)?.total ?? 0);
  const getReservationCount = (statut: string) =>
    Number(reservationStats.find((item: any) => item.statut === statut)?.total ?? 0);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get("/api/dashboard/stats/");
        setStats(response.data);
      } catch (err: any) {
        setError(err?.response?.data?.detail || "Impossible de charger les statistiques.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <RoleGuard allowed={["ADMIN"]}>
      <div className="space-y-6">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          <StatCard
            title="Emprunts totaux"
            value={stats?.resume?.nb_emprunts_total ?? (loading ? "..." : 0)}
            subtitle="Tous les emprunts enregistres"
          />
          <StatCard
            title="Emprunts en retard"
            value={stats?.resume?.nb_emprunts_en_retard ?? (loading ? "..." : 0)}
            subtitle="Retards en cours"
          />
          <StatCard
            title="Penalites impayees"
            value={stats?.resume?.nb_penalites_impayees ?? (loading ? "..." : 0)}
            subtitle="A regler"
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <DonutChart
            title="Utilisateurs par rôle"
            subtitle="Administrateur, bibliothécaire, lecteur"
            items={[
              {
                label: "Administrateurs",
                value: getRoleCount("ADMIN"),
                color: "#2563EB",
              },
              {
                label: "Bibliothécaires",
                value: getRoleCount("BIBLIOTHECAIRE"),
                color: "#22C55E",
              },
              {
                label: "Lecteurs",
                value: getRoleCount("LECTEUR"),
                color: "#F97316",
              },
            ]}
          />
          <DonutChart
            title="Ouvrages par type"
            subtitle="Répartition du catalogue"
            items={[
              {
                label: "Livres",
                value: getOuvrageCount("LIVRE"),
                color: "#0EA5E9",
              },
              {
                label: "DVD",
                value: getOuvrageCount("DVD"),
                color: "#A855F7",
              },
              {
                label: "Ressources numériques",
                value: getOuvrageCount("RESSOURCE_NUMERIQUE"),
                color: "#14B8A6",
              },
            ]}
          />
          <DonutChart
            title="Réservations par statut"
            subtitle="Suivi des validations"
            items={[
              {
                label: "En attente",
                value: getReservationCount("EN_ATTENTE"),
                color: "#F97316",
              },
              {
                label: "Validées",
                value: getReservationCount("VALIDEE"),
                color: "#22C55E",
              },
              {
                label: "Refusées",
                value: getReservationCount("REFUSEE"),
                color: "#EF4444",
              },
              {
                label: "Annulées",
                value: getReservationCount("ANNULEE"),
                color: "#94A3B8",
              },
              {
                label: "Expirées",
                value: getReservationCount("EXPIREE"),
                color: "#64748B",
              },
              {
                label: "Remises",
                value: getReservationCount("REMISE"),
                color: "#0EA5E9",
              },
            ]}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <BarList
            title="Lecteurs les plus actifs"
            emptyLabel="Aucun lecteur a afficher."
            items={(stats?.lecteurs_plus_actifs || []).map((item: any) => ({
              label: item.adherent__user__username,
              value: item.total,
            }))}
          />

          <BarList
            title="Retards frequents"
            emptyLabel="Aucun retard a afficher."
            items={(stats?.retards_frequents || []).map((item: any) => ({
              label: item.adherent__user__username,
              value: item.total,
            }))}
          />

          <BarList
            title="Ouvrages les plus empruntes"
            emptyLabel="Aucun ouvrage a afficher."
            items={(stats?.ouvrages_plus_empruntes || []).map((item: any) => ({
              label: item.exemplaire__ouvrage__titre,
              value: item.total,
            }))}
          />

          <BarList
            title="Taux de rotation des ouvrages"
            emptyLabel="Aucun taux de rotation a afficher."
            valueSuffix=""
            items={(stats?.taux_rotation_ouvrages || []).map((item: any) => ({
              label: item.titre,
              value: item.taux_rotation,
              meta: `Emprunts ${item.total_emprunts} / Exemplaires ${item.nb_exemplaires}`,
            }))}
          />
        </div>
      </div>
    </RoleGuard>
  );
}
