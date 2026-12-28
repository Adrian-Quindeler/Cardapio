import { NextResponse } from "next/server";
import { requireRole } from "@/middleware/auth";
import { UserService, UserServiceError } from "@/services/user.service";
import { createUserSchema } from "@/validations/user.validation";

function errorResponse(error: unknown) {
  if (error instanceof UserServiceError) {
    return NextResponse.json(
      { message: error.message },
      { status: error.statusCode },
    );
  }

  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
    }
    if (error.message === "INACTIVE_USER") {
      return NextResponse.json({ message: "Usuário inativo" }, { status: 403 });
    }
    if (error.message === "FORBIDDEN") {
      return NextResponse.json({ message: "Sem permissão" }, { status: 403 });
    }
  }

  return NextResponse.json(
    { message: "Não foi possível processar a requisição" },
    { status: 500 },
  );
}

export async function GET() {
  return NextResponse.json(
    { message: "TODO: Listar usuários via UserService" },
    { status: 501 },
  );
}

export async function POST(request: Request) {
  try {
    await requireRole(["admin"]);

    const body = await request.json();
    const parsed = createUserSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message ?? "Dados inválidos" },
        { status: 400 },
      );
    }

    const user = await new UserService().create(parsed.data);
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
