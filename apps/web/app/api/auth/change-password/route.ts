import { NextRequest } from "next/server";
import { proxyFinanceApi } from "@/lib/finance-api-proxy";

export async function POST(request: NextRequest) {
  return proxyFinanceApi(request, "/auth/change-password");
}
