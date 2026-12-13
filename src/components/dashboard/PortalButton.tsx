'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function PortalButton() {
  const [isLoading, setIsLoading] = useState(false)

  const handlePortal = async () => {
    try {
      setIsLoading(true)
      const res = await fetch('/api/portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      const data = await res.json()

      if (data.url) {
        window.location.href = data.url
      } else {
        console.error(data.error)
        alert('Erro ao abrir portal: ' + data.error)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Erro inesperado ao acessar portal.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button 
      onClick={handlePortal} 
      disabled={isLoading}
      variant="outline"
      className="border-white/10 text-white hover:bg-white/10"
    >
      {isLoading ? 'Carregando...' : 'Gerenciar Assinatura'}
    </Button>
  )
}
