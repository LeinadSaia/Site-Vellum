import { createClient } from "@/lib/supabase/server"
import { createAdminClient } from "@/lib/supabase/admin"
import { redirect } from "next/navigation"
import { CheckoutButton } from "@/components/dashboard/CheckoutButton"
import { PortalButton } from "@/components/dashboard/PortalButton"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  const supabaseAdmin = createAdminClient()
  const { data: subscription } = await supabaseAdmin
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .single()

  const isActive = subscription?.status === 'active'
  const priceId = process.env.NEXT_PUBLIC_STRIPE_PRICE_ID_PRO || ''

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#09090B]">
      <div className="text-center space-y-8 p-8 max-w-xl bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm">
        <h1 className="text-3xl font-bold text-white">Painel Vellum</h1>
        
        <div className="space-y-2">
          <p className="text-muted-foreground">
            Logado como <span className="text-white font-medium">{user.email}</span>
          </p>
          <div className="inline-block px-3 py-1 mt-2 rounded-full text-xs font-semibold bg-white/10 border border-white/20">
            Status: {isActive ? <span className="text-green-400">Pro Ativo</span> : <span className="text-zinc-400">Gratuito</span>}
          </div>
        </div>

        <div className="pt-8 border-t border-white/10">
          {!isActive ? (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Faça o Upgrade</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Desbloqueie o Leitor Técnico ilimitado e ferramentas avançadas.
              </p>
              <CheckoutButton priceId={priceId} />
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Sua Assinatura</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Obrigado por apoiar! Você tem acesso a todas as funcionalidades Pro.
              </p>
              <PortalButton />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
