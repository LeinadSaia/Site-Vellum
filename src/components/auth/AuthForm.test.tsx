import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { AuthForm } from "./AuthForm"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

jest.mock("@/lib/supabase/client", () => ({
  createClient: jest.fn(),
}))

jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}))

describe("AuthForm Component", () => {
  const mockSignInWithOtp = jest.fn()
  const mockSignInWithOAuth = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    ;(createClient as jest.Mock).mockReturnValue({
      auth: {
        signInWithOtp: mockSignInWithOtp,
        signInWithOAuth: mockSignInWithOAuth,
      },
    })
  })

  it("renders email input and buttons", () => {
    render(<AuthForm type="login" />)
    
    expect(screen.getByPlaceholderText("nome@exemplo.com")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /entrar com e-mail/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /github/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /google/i })).toBeInTheDocument()
  })

  it("shows validation error on invalid email", async () => {
    render(<AuthForm type="login" />)
    
    const submitButton = screen.getByRole("button", { name: /entrar com e-mail/i })
    
    // empty submit
    fireEvent.click(submitButton)
    await waitFor(() => {
      expect(screen.getByText("Por favor, insira um endereço de e-mail válido.")).toBeInTheDocument()
    })

    // invalid email
    const emailInput = screen.getByPlaceholderText("nome@exemplo.com")
    fireEvent.change(emailInput, { target: { value: "invalid-email" } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText("Por favor, insira um endereço de e-mail válido.")).toBeInTheDocument()
    })
  })

  it("calls Supabase signInWithOtp on valid email submit", async () => {
    mockSignInWithOtp.mockResolvedValueOnce({ error: null })
    
    render(<AuthForm type="login" />)
    
    const emailInput = screen.getByPlaceholderText("nome@exemplo.com")
    const submitButton = screen.getByRole("button", { name: /entrar com e-mail/i })
    
    fireEvent.change(emailInput, { target: { value: "test@example.com" } })
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(mockSignInWithOtp).toHaveBeenCalledWith({
        email: "test@example.com",
        options: {
          emailRedirectTo: "http://localhost/auth/callback",
        },
      })
      expect(toast.success).toHaveBeenCalledWith(
        "Verifique seu e-mail",
        expect.any(Object)
      )
    })
  })

  it("calls Supabase signInWithOAuth for GitHub", async () => {
    mockSignInWithOAuth.mockResolvedValueOnce({ error: null })
    
    render(<AuthForm type="login" />)
    
    const githubButton = screen.getByRole("button", { name: /github/i })
    fireEvent.click(githubButton)
    
    await waitFor(() => {
      expect(mockSignInWithOAuth).toHaveBeenCalledWith({
        provider: "github",
        options: {
          redirectTo: "http://localhost/auth/callback",
        },
      })
    })
  })
})
