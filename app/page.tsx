import { getVaultStatus } from "./actions/vault";
import { SetupForm } from "@/components/setup-form";
import { UnlockForm } from "@/components/unlock-form";
import { redirect } from "next/navigation";

export const dynamic = 'force-dynamic';

export default async function Home() {
  const status = await getVaultStatus();

  if (status.isUnlocked) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen flex items-center justify-center relative overflow-hidden bg-zinc-950">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-violet-900/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-emerald-900/20 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full flex justify-center">
        {!status.isSetup ? <SetupForm /> : <UnlockForm />}
      </div>
    </main>
  );
}
