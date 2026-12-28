"use client";

import { useState } from "react";
import styles from "./styles.module.css";
import SubcategorySection from "@/components/home/SubcategorySection";

interface Product {
	id: string;
	name: string;
	description: string | null;
	retailPrice: number;
	wholesalePrice: number;
	wholesaleQuantity: number;
	imageUrl: string | null;
}

interface Subcategory {
	id: string;
	name: string;
	products: Product[];
}

interface CategorySectionProps {
	category: {
		id: string;
		name: string;
		slug: string;
		description: string | null;
	};
	subcategoryList: Subcategory[];
}

export default function CategorySection({ category, subcategoryList }: CategorySectionProps) {
	const [activeSubcategoryId, setActiveSubcategoryId] = useState(
		subcategoryList[0]?.id ?? "",
	);
	const activeSubcategory =
		subcategoryList.find((subcategory) => subcategory.id === activeSubcategoryId) ??
		subcategoryList[0];
	const description = category.description || (subcategoryList.length > 0 ? "Escolha o seu favorito" : "");

	const titleId = `${category.id}-title`;

	return (
		<section id={category.slug} className={styles.section} aria-labelledby={titleId}>
			<header className={styles.header}>
				<h2 id={titleId} className={styles.title}>
					{category.name}
				</h2>
				{description ? <p className={styles.description}>{description}</p> : null}
			</header>

			{subcategoryList.length > 0 ? (
				<div
					className={styles.chips}
					role="group"
					aria-label={`Subcategorias de ${category.name}`}
				>
					{subcategoryList.map((subcategory) => {
						const isActive = activeSubcategoryId === subcategory.id;

						return (
							<button
								key={subcategory.id}
								type="button"
								aria-pressed={isActive}
								className={
									isActive
										? `${styles.chip} ${styles.chipActive}`
										: styles.chip
								}
								onClick={() => setActiveSubcategoryId(subcategory.id)}
							>
								{subcategory.name}
							</button>
						);
					})}
				</div>
			) : (
				<p className={styles.description}>Nenhum produto disponível no momento.</p>
			)}

			{activeSubcategory && (
				<SubcategorySection
					key={activeSubcategory.id}
					subcategory={activeSubcategory}
					productList={activeSubcategory.products}
				/>
			)}
		</section>
	);
}
