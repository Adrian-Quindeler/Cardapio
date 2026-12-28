"use client";

import Image from "next/image";
import Link from "next/link";
import styles from "./styles.module.css";
import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { groupStoreHoursForDisplay, isStoreOpenNow } from "@/lib/store-hours";

interface HeaderProps {
	categoryList: {
		id: string;
		name: string;
		slug: string;
	}[];
	storeSettings: {
		brandName: string;
		logoUrl: string | null;
	} | null;
	storeHours: {
		dayOfWeek: number;
		openTime: string | null;
		closeTime: string | null;
		isClosed: boolean;
	}[];
}

function categoryHref(slug: string) {
	return `#${slug}`;
}

export default function Header({
	categoryList,
	storeSettings,
	storeHours,
}: HeaderProps) {
	const brandName = storeSettings?.brandName ?? "Mamute";
	const logoUrl = storeSettings?.logoUrl ?? "/images/icone.png";
	const isOpen = isStoreOpenNow(storeHours);
	const hoursGroups = groupStoreHoursForDisplay(storeHours);

	const firstSlug = categoryList[0]?.slug;
	const [activeCategory, setActiveCategory] = useState(
		firstSlug ? categoryHref(firstSlug) : "",
	);

	const navRef = useRef<HTMLElement>(null);
	const hoursRef = useRef<HTMLDivElement>(null);
	const [hoursOpen, setHoursOpen] = useState(false);

	// Destaca a última categoria cujo topo já passou da linha logo abaixo do cabeçalho.
	useEffect(() => {
		let frame = 0;

		function updateActive() {
			frame = 0;
			const sections = categoryList
				.map(({ slug }) => document.getElementById(slug))
				.filter((element) => element !== null);
			if (sections.length === 0) return;

			const line = window.innerHeight * 0.35;
			const atBottom =
				window.scrollY > 0 &&
				window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
			const current = atBottom
				? sections[sections.length - 1]
				: (sections.findLast((element) => element.getBoundingClientRect().top <= line) ??
					sections[0]);

			setActiveCategory(categoryHref(current.id));
		}

		function onScroll() {
			if (!frame) frame = requestAnimationFrame(updateActive);
		}

		window.addEventListener("scroll", onScroll, { passive: true });
		return () => {
			window.removeEventListener("scroll", onScroll);
			cancelAnimationFrame(frame);
		};
	}, [categoryList]);

	// Mantém a categoria ativa visível quando a faixa tem rolagem horizontal.
	useEffect(() => {
		const nav = navRef.current;
		const active = nav?.querySelector<HTMLElement>('[aria-current="true"]');
		if (!nav || !active) return;

		nav.scrollTo({
			left: active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2,
		});
	}, [activeCategory]);

	useEffect(() => {
		if (!hoursOpen) return;

		function onPointerDown(event: PointerEvent) {
			if (!hoursRef.current?.contains(event.target as Node)) setHoursOpen(false);
		}

		function onKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") setHoursOpen(false);
		}

		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return () => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [hoursOpen]);

	return (
		<header className={styles.header}>
			<div className={styles.brand}>
				<Link href="/" className={styles.logo} aria-label={`${brandName} — início`}>
					<Image src={logoUrl} alt="" width={72} height={72} priority />
				</Link>
				<div className={styles.brandText}>
					<span className={styles.brandName}>{brandName}</span>
					{hoursGroups.length > 0 ? (
						<div className={styles.hours} ref={hoursRef}>
							<button
								type="button"
								className={styles.status}
								data-store-open={isOpen}
								aria-expanded={hoursOpen}
								aria-controls="store-hours"
								onClick={() => setHoursOpen((open) => !open)}
							>
								<span className={styles.statusDot} aria-hidden="true" />
								{isOpen ? "Aberto" : "Fechado"}
								<ChevronDown size={14} strokeWidth={2.5} aria-hidden="true" />
							</button>
							<div id="store-hours" className={styles.hoursPanel} hidden={!hoursOpen}>
								<p className={styles.hoursTitle}>Horário de funcionamento</p>
								<ul className={styles.hoursList}>
									{hoursGroups.map((group) => (
										<li key={group.label}>
											<span>{group.label}</span>
											<span>{group.hours}</span>
										</li>
									))}
								</ul>
							</div>
						</div>
					) : null}
				</div>
			</div>

			<h1 className={styles.menuTitle}>Cardápio</h1>

			<nav ref={navRef} className={styles.nav} aria-label="Categorias">
				{categoryList.map((category) => {
					const href = categoryHref(category.slug);

					return (
						<a
							key={category.id}
							href={href}
							className={
								href === activeCategory
									? `${styles.navItem} ${styles.navItemActive}`
									: styles.navItem
							}
							aria-current={href === activeCategory ? "true" : undefined}
							onClick={() => setActiveCategory(href)}
						>
							{category.name}
						</a>
					);
				})}
			</nav>
		</header>
	);
}
