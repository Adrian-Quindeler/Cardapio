import Link from "next/link";
import {
  Clock,
  ExternalLink,
  IceCreamCone,
  Layers,
  Store,
  Tags,
  Users,
} from "lucide-react";
import { SetAdminTitle } from "@/components/admin/SetAdminTitle";
import { requirePageAuth } from "@/middleware/auth";
import type { UserRole } from "@/types/user";
import styles from "./page.module.css";

const CARDS = [
  {
    href: "/admin/categories",
    label: "Categorias",
    description: "Seções principais do cardápio",
    icon: Tags,
  },
  {
    href: "/admin/subcategories",
    label: "Subcategorias",
    description: "Divisões dentro de cada categoria",
    icon: Layers,
  },
  {
    href: "/admin/products",
    label: "Produtos",
    description: "Itens, preços e fotos",
    icon: IceCreamCone,
  },
  {
    href: "/admin/store-hours",
    label: "Horários da loja",
    description: "Dias e horários de atendimento",
    icon: Clock,
  },
  {
    href: "/admin/store",
    label: "Informações da loja",
    description: "Nome, logo e imagem de destaque",
    icon: Store,
  },
  {
    href: "/admin/users",
    label: "Usuários",
    description: "Quem pode acessar o painel",
    icon: Users,
    adminOnly: true,
  },
] as const;

export default async function AdminDashboardPage() {
  const session = await requirePageAuth();
  const role = (session.user as { role?: UserRole }).role;
  const cards = CARDS.filter((card) => !("adminOnly" in card) || role === "admin");

  const firstName = session.user.name.trim().split(/\s+/)[0];

  return (
    <section className={styles.page}>
      <SetAdminTitle title="Painel" />
      <div className={styles.welcome}>
        <div>
          <h2 className={styles.welcomeTitle}>
            {firstName ? `Olá, ${firstName}!` : "Olá!"}
          </h2>
          <p className={styles.welcomeText}>O que você quer atualizar hoje?</p>
        </div>
        <Link href="/" target="_blank" className={styles.menuLink}>
          Ver cardápio
          <ExternalLink size={16} strokeWidth={2.4} aria-hidden="true" />
        </Link>
      </div>
      <div className={styles.grid}>
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <Link key={card.href} href={card.href} className={styles.card}>
              <span className={styles.icon}>
                <Icon size={24} strokeWidth={2} aria-hidden="true" />
              </span>
              <span>
                <span className={styles.label}>{card.label}</span>
                <span className={styles.description}>{card.description}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
