import { NextResponse } from "next/server";
import { requireAuth } from "@/middleware/auth";
import { StoreHoursService } from "@/services/store-hours.service";
import { updateStoreHoursSchema } from "@/validations/store-hours.validation";

const service = new StoreHoursService();

export async function GET() {
  try {
    const hours = await service.list();
    return NextResponse.json(hours);
  } catch {
    return NextResponse.json(
      { message: "Não foi possível carregar os horários" },
      { status: 500 },
    );
  }
}

export async function PUT(request: Request) {
  try {
    await requireAuth();

    const body = await request.json();
    const parsed = updateStoreHoursSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Dados inválidos" },
        { status: 400 },
      );
    }

    const hours = await service.upsertAll(parsed.data);
    return NextResponse.json(hours);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
      }
      if (error.message === "INACTIVE_USER") {
        return NextResponse.json({ message: "Usuário inativo" }, { status: 403 });
      }
    }

    return NextResponse.json(
      { message: "Não foi possível salvar os horários" },
      { status: 500 },
    );
  }
}
