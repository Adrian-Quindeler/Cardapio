import Link from "next/link";
import { AdminListToolbar } from "@/components/admin/AdminListToolbar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { db } from "@/lib/db";
import { asc } from "drizzle-orm";
import { user } from "../../../../drizzle/schema";
import { SetAdminTitle } from "@/components/admin/SetAdminTitle";
import { requirePageRole } from "@/middleware/auth";
import styles from "../admin-list.module.css";

const ROLE_LABEL: Record<string, string> = {
	admin: "Administrador",
	manager: "Gerente",
};

export default async function AdminUsersPage() {
	await requirePageRole(["admin"]);

	const listaUsuarios = await db
		.select({
			id: user.id,
			name: user.name,
			username: user.username,
			displayUsername: user.displayUsername,
			role: user.role,
			status: user.status,
		})
		.from(user)
		.orderBy(asc(user.name));

	return (
		<section className={styles.page}>
			<SetAdminTitle title="Usuários" />
			<AdminListToolbar
				summary={`${listaUsuarios.length} ${listaUsuarios.length === 1 ? "usuário" : "usuários"}`}
				newHref="/admin/users/form"
				newLabel="Novo usuário"
			/>
			<div className={styles.tableWrap}>
				<table className={styles.table}>
					<thead>
						<tr>
							<th>Nome</th>
							<th>Usuário</th>
							<th>Nome de exibição</th>
							<th>Papel</th>
							<th>Status</th>
						</tr>
					</thead>
					<tbody>
						{listaUsuarios.map((usuario) => (
							<tr key={usuario.id} className={styles.clickableRow}>
								<td data-label="Nome">
									<Link
										href={`/admin/users/form?id=${usuario.id}`}
										className={styles.stretchedLink}
									>
										{usuario.name}
									</Link>
								</td>
								<td data-label="Usuário">{usuario.username}</td>
								<td data-label="Nome de exibição">{usuario.displayUsername}</td>
								<td data-label="Papel">{ROLE_LABEL[usuario.role] ?? usuario.role}</td>
								<td data-label="Status">
									<StatusBadge status={usuario.status} />
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</section>
	);
}
