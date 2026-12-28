type StoreHoursRow = {
	dayOfWeek: number;
	openTime: string | null;
	closeTime: string | null;
	isClosed: boolean;
};

export type StoreHoursDisplayGroup = {
	label: string;
	hours: string;
};

const DAY_NAMES = [
	"Domingo",
	"Segunda",
	"Terça",
	"Quarta",
	"Quinta",
	"Sexta",
	"Sábado",
] as const;

const DAY_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

/** Fuso da loja. */
const STORE_TIME_ZONE = "America/Sao_Paulo";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const MINUTES_IN_DAY = 24 * 60;

/** Seg–Sex, Sábado, Domingo */
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

function scheduleKey(row: StoreHoursRow) {
	return `${row.isClosed}|${row.openTime ?? ""}|${row.closeTime ?? ""}`;
}

function formatDayRange(start: number, end: number) {
	if (start === end) {
		if (start === 6) return "Sábado";
		if (start === 0) return "Domingo";
		return DAY_NAMES[start];
	}

	if (start === 1 && end === 5) return "Seg–Sex";

	return `${DAY_SHORT[start]}–${DAY_SHORT[end]}`;
}

export function formatStoreTime(time: string) {
	const [hours, minutes] = time.split(":");
	const hour = parseInt(hours, 10);

	if (!minutes || minutes === "00") {
		return `${hour}h`;
	}

	return `${hour}h${minutes}`;
}

export function formatHoursRange(openTime: string, closeTime: string) {
	return `${formatStoreTime(openTime)} – ${formatStoreTime(closeTime)}`;
}

/** Agrupa dias seguidos com o mesmo horário. Dias fechados ficam de fora, salvo se todos forem. */
export function groupStoreHoursForDisplay(
	hours: StoreHoursRow[],
): StoreHoursDisplayGroup[] {
	const byDay = new Map(hours.map((row) => [row.dayOfWeek, row]));
	const groups: StoreHoursDisplayGroup[] = [];
	const allClosed = hours.every((row) => row.isClosed);

	let index = 0;

	while (index < DISPLAY_ORDER.length) {
		const startDay = DISPLAY_ORDER[index];
		const startRow = byDay.get(startDay);

		if (!startRow) {
			index += 1;
			continue;
		}

		const key = scheduleKey(startRow);
		let endIndex = index;

		while (endIndex + 1 < DISPLAY_ORDER.length) {
			const nextDay = DISPLAY_ORDER[endIndex + 1];
			const nextRow = byDay.get(nextDay);

			if (!nextRow || scheduleKey(nextRow) !== key) {
				break;
			}

			endIndex += 1;
		}

		const endDay = DISPLAY_ORDER[endIndex];
		const label = formatDayRange(startDay, endDay);

		const hoursLabel = startRow.isClosed
			? "Fechado"
			: startRow.openTime && startRow.closeTime
				? formatHoursRange(startRow.openTime, startRow.closeTime)
				: "—";

		if (!startRow.isClosed || allClosed) {
			groups.push({ label, hours: hoursLabel });
		}
		index = endIndex + 1;
	}

	return groups;
}

function parseTimeToMinutes(time: string) {
	const [hours, minutes] = time.split(":").map((part) => parseInt(part, 10));
	return hours * 60 + (minutes || 0);
}

/** Dia da semana e minutos do dia no fuso da loja, não no do servidor/aparelho. */
function getStoreClock(now: Date) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone: STORE_TIME_ZONE,
		weekday: "short",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).formatToParts(now);
	const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";

	return {
		day: WEEKDAYS.indexOf(read("weekday")),
		minutes: parseTimeToMinutes(`${read("hour")}:${read("minute")}`),
	};
}

export function isStoreOpenNow(hours: StoreHoursRow[], now = new Date()) {
	const { day, minutes } = getStoreClock(now);

	function isWithin(dayOfWeek: number, currentMinutes: number) {
		const row = hours.find((item) => item.dayOfWeek === dayOfWeek);

		if (!row || row.isClosed || !row.openTime || !row.closeTime) {
			return false;
		}

		const openMinutes = parseTimeToMinutes(row.openTime);
		let closeMinutes = parseTimeToMinutes(row.closeTime);

		// Fecha depois da meia-noite (ex.: 18:00–00:00).
		if (closeMinutes < openMinutes) {
			closeMinutes += MINUTES_IN_DAY;
		}

		return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
	}

	// O expediente de ontem pode ainda estar valendo na madrugada de hoje.
	return isWithin(day, minutes) || isWithin((day + 6) % 7, minutes + MINUTES_IN_DAY);
}
