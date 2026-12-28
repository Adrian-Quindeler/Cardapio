"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { IceCreamCone } from "lucide-react";
import styles from "./styles.module.css";

interface ProductCardProps {
	product: {
		id: string;
		name: string;
		description: string | null;
		retailPrice: number;
		wholesalePrice: number;
		wholesaleQuantity: number;
		imageUrl: string | null;
	};
	style?: CSSProperties;
}

function formatPrice(value: number) {
	return value.toLocaleString("pt-BR", {
		style: "currency",
		currency: "BRL",
	});
}

/** Velocidade do deslize da descrição, em pixels por segundo. */
const SLIDE_SPEED = 45;

export default function ProductCard({ product, style }: ProductCardProps) {
	const hasImage = Boolean(product.imageUrl);
	const descriptionRef = useRef<HTMLParagraphElement>(null);
	const [overflow, setOverflow] = useState(0);
	const [revealed, setRevealed] = useState(false);

	// Mede quanto da descrição não coube na linha.
	useEffect(() => {
		const element = descriptionRef.current;
		const text = element?.firstElementChild;
		if (!element || !text) return;

		const observer = new ResizeObserver(() => {
			setOverflow(Math.max(0, Math.ceil(text.scrollWidth - element.clientWidth)));
		});
		observer.observe(element);
		observer.observe(text);
		return () => observer.disconnect();
	}, [product.description]);

	// Em telas de toque não há hover: tocar no cartão desliza o texto, tocar de novo volta.
	function handleClick() {
		if (overflow > 0 && window.matchMedia("(hover: none)").matches) {
			setRevealed((current) => !current);
		}
	}

	return (
		<article className={styles.card} style={style} onClick={handleClick}>
			<div className={styles.media}>
				{hasImage ? (
					<Image
						className={styles.image}
						src={product.imageUrl!}
						alt={product.name}
						width={320}
						height={320}
						sizes="(max-width: 768px) 50vw, 300px"
					/>
				) : (
					<div className={styles.placeholder} aria-hidden="true">
						<IceCreamCone strokeWidth={1.75} />
					</div>
				)}
			</div>

			<div className={styles.body}>
				<h3 className={styles.name}>{product.name}</h3>

				<div className={styles.prices}>
					<p className={styles.retail}>
						<span className={styles.priceLabel}>Varejo</span>
						<strong>{formatPrice(product.retailPrice)}</strong>
					</p>
					{product.description ? (
						<p
							ref={descriptionRef}
							className={styles.description}
							data-overflow={overflow > 0}
							data-revealed={revealed}
							tabIndex={overflow > 0 ? 0 : undefined}
							style={
								{
									"--slide-distance": `${-overflow}px`,
									"--slide-duration": `${Math.max(0.4, overflow / SLIDE_SPEED)}s`,
								} as CSSProperties
							}
						>
							<span className={styles.descriptionText}>{product.description}</span>
						</p>
					) : null}
					{product.wholesalePrice > 0 && (
						<p className={styles.wholesale}>
							Atacado <strong>{formatPrice(product.wholesalePrice)}</strong>
							<span className={styles.wholesaleHint}>
								A partir de {product.wholesaleQuantity} unidades
							</span>
						</p>
					)}
				</div>
			</div>
		</article>
	);
}
