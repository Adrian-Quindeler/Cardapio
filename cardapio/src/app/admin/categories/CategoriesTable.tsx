"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AdminListToolbar } from "@/components/admin/AdminListToolbar";
import { StatusBadge } from "@/components/admin/StatusBadge";
import {
	AdminFilterDrawer,
	FilterField,
	filterFieldStyles,
} from "@/components/admin/filters/AdminFilterDrawer";
import {
	ADMIN_FILTER_KEYS,
	matchesText,
	useSessionFilters,
} from "@/components/admin/filters/useSessionFilters";
import styles from "../admin-list.module.css";

export type CategoryRow = {
	id: string;
	name: string;
	description: string | null;
	slug: string;
	displayOrder: number;
	status: string;
};

const EMPTY_FILTERS = { name: "" };

type CategoriesTableProps = {
	categories: CategoryRow[];
};

export function CategoriesTable({ categories }: CategoriesTableProps) {
	const { applied, apply, clear } = useSessionFilters(ADMIN_FILTER_KEYS.categories, EMPTY_FILTERS);
	const [open, setOpen] = useState(false);
	const [draft, setDraft] = useState(EMPTY_FILTERS);

	const visible = useMemo(
		() => categories.filter((category) => matchesText(category.name, applied.name)),
		[categories, applied.name],
	);

	const activeFilters = Object.values(applied).filter((value) => value.trim()).length;

	function openFilters() {
		setDraft(applied);
		setOpen(true);
	}

	function handleSearch() {
		apply(draft);
		setOpen(false);
	}

	function handleClear() {
		setDraft(EMPTY_FILTERS);
		clear();
		setOpen(false);
	}

	return (
		<>
			<AdminListToolbar
				summary={
					activeFilters > 0
						? `${visible.length} de ${categories.length} categorias`
						: `${visible.length} ${visible.length === 1 ? "categoria" : "categorias"}`
				}
				newHref="/admin/categories/form"
				newLabel="Nova categoria"
				activeFilters={activeFilters}
				onOpenFilters={openFilters}
				onClearFilters={handleClear}
			/>
			<div className={styles.tableWrap}>
				<table className={styles.table}>
					<thead>
						<tr>
							<th>Ordem</th>
							<th>Nome</th>
							<th>Descrição</th>
							<th>Slug</th>
							<th>Status</th>
						</tr>
					</thead>
					<tbody>
						{visible.length === 0 ? (
							<tr>
								<td className={styles.emptyCell} colSpan={5}>
									{activeFilters > 0
										? "Nada encontrado com esses filtros. Tente limpar os filtros."
										: "Nenhuma categoria cadastrada ainda. Use “Nova categoria” para começar."}
								</td>
							</tr>
						) : (
							visible.map((categoria) => (
								<tr key={categoria.id} className={styles.clickableRow}>
									<td data-label="Ordem">{categoria.displayOrder}</td>
									<td data-label="Nome">
										<Link
											href={`/admin/categories/form?id=${categoria.id}`}
											className={styles.stretchedLink}
										>
											{categoria.name}
										</Link>
									</td>
									<td data-label="Descrição">{categoria.description}</td>
									<td data-label="Slug">{categoria.slug}</td>
									<td data-label="Status">
										<StatusBadge status={categoria.status} />
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
			<AdminFilterDrawer
				open={open}
				onClose={() => setOpen(false)}
				onSearch={handleSearch}
				onClear={handleClear}
			>
				<FilterField label="Nome">
					<input
						type="text"
						autoComplete="off"
						className={filterFieldStyles.input}
						value={draft.name}
						onChange={(event) => setDraft({ name: event.target.value })}
						placeholder="Digite parte do nome"
					/>
				</FilterField>
			</AdminFilterDrawer>
		</>
	);
}
