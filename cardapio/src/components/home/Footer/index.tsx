import Image from "next/image";
import { groupStoreHoursForDisplay } from "@/lib/store-hours";
import styles from "./styles.module.css";

const socialLinks = [
	{
		label: "WhatsApp",
		href: "https://wa.me/5527996519672",
	},
	{
		label: "LinkedIn",
		href: "https://www.linkedin.com/in/adrian-jansen-quindeler-602337265",
	},
	{
		label: "Portfólio",
		href: "https://portfolio-pi-eight-70.vercel.app",
	},
	{
		label: "Instagram",
		href: "https://www.instagram.com/adrian_jq",
	},
] as const;

interface FooterProps {
	storeSettings: {
		brandName: string;
		logoUrl: string | null;
	} | null;
	storeHours: Parameters<typeof groupStoreHoursForDisplay>[0];
}

export default function Footer({ storeSettings, storeHours }: FooterProps) {
	const brandName = storeSettings?.brandName ?? "Mamute";
	const logoUrl = storeSettings?.logoUrl ?? "/images/icone.png";
	const hoursGroups = groupStoreHoursForDisplay(storeHours);

	return (
		<footer className={styles.footer}>
			<div className={styles.inner}>
				<div className={styles.store}>
					<div className={styles.brand}>
						<Image src={logoUrl} alt="" width={48} height={48} />
						<div>
							<p className={styles.brandName}>{brandName}</p>
							<p className={styles.brandNote}>Obrigado pela visita!</p>
						</div>
					</div>

					{hoursGroups.length > 0 ? (
						<div className={styles.hours}>
							<h2 className={styles.hoursTitle}>Horário de funcionamento</h2>
							<ul className={styles.hoursList}>
								{hoursGroups.map((group) => (
									<li key={group.label}>
										<span>{group.label}</span>
										<span>{group.hours}</span>
									</li>
								))}
							</ul>
						</div>
					) : null}
				</div>

				<div className={styles.credits}>
					<p className={styles.name}>Desenvolvido por Adrian Jansen Quindeler</p>
					<ul className={styles.links}>
						{socialLinks.map((link) => (
							<li key={link.label}>
								<a
									className={styles.link}
									href={link.href}
									target="_blank"
									rel="noopener noreferrer"
								>
									{link.label}
								</a>
							</li>
						))}
					</ul>
				</div>
			</div>
		</footer>
	);
}
