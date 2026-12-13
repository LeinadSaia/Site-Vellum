import { Metadata } from "next"
import Link from "next/link"
import { AuthForm } from "@/components/auth/AuthForm"

export const metadata: Metadata = {
  title: "Entrar | Vellum",
  description: "Acesse sua conta do Vellum.",
}

export default function LoginPage() {
  return (
    <div className="container relative min-h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0">
      <div className="relative hidden h-full flex-col bg-muted p-10 text-white lg:flex dark:border-r dark:border-white/10">
        <div className="absolute inset-0 bg-[#09090B]" />
        
        {/* Background Mesh Gradient (subtle) */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(30,144,255,0.1),transparent_50%)]" />

        <div className="relative z-20 flex items-center text-lg font-medium">
          <Link href="/">
            Vellum
          </Link>
        </div>
        <div className="relative z-20 mt-auto">
          <blockquote className="space-y-2">
            <p className="text-lg">
              &ldquo;O Vellum mudou completamente a forma como eu estudo documentação técnica. A pronúncia perfeita de termos em inglês me deu a confiança que faltava.&rdquo;
            </p>
            <footer className="text-sm text-muted-foreground">Sofia R., Desenvolvedora Sênior</footer>
          </blockquote>
        </div>
      </div>
      <div className="p-8">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-white">
              Bem-vindo de volta
            </h1>
            <p className="text-sm text-muted-foreground">
              Insira seu e-mail para acessar sua conta
            </p>
          </div>
          
          <AuthForm type="login" />
          
          <p className="px-8 text-center text-sm text-muted-foreground">
            Ainda não tem uma conta?{" "}
            <Link
              href="/register"
              className="underline underline-offset-4 hover:text-primary transition-colors"
            >
              Cadastre-se
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
