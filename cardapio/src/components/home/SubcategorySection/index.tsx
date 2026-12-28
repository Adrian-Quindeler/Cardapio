import ProductCard from "@/components/home/ProductCard";
import styles from "./styles.module.css";

interface Product {
	id: string;
	name: string;
	description: string | null;
	retailPrice: number;
	wholesalePrice: number;
	wholesaleQuantity: number;
	imageUrl: string | null;
}

interface SubcategorySectionProps {
	subcategory: {
		id: string;
		name: string;
	};
	productList: Product[];
}

export default function SubcategorySection({ subcategory, productList }: SubcategorySectionProps) {
	return (
		<section aria-label={subcategory.name}>
			{productList.length === 0 ? (
				<p className={styles.empty}>
					Nenhum produto disponível em {subcategory.name} no momento.
				</p>
			) : (
				<ul className={styles.grid}>
					{productList.map((product, index) => (
						<li key={product.id}>
							<ProductCard
								product={product}
								style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
							/>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
