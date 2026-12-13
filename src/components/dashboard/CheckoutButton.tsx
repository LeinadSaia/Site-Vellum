'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function CheckoutButton({ priceId }: { priceId: string }) {
  const [isLoading, setIsLoading] = useState(false)

  const handleCheckout = async () => {
    try {
      setIsLoading(true)
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ priceId }),
      })

      const data = await res.json()

      if (data.url) {
        window.location.href = data.url
      } else {
        console.error(data.error)
        alert('Erro ao iniciar checkout: ' + data.error)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Erro inesperado ao iniciar checkout.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Button 
      onClick={handleCheckout} 
      disabled={isLoading}
      className="bg-primary hover:bg-primary/90 text-white"
    >
      {isLoading ? 'Carregando...' : 'Assinar Vellum Pro'}
    </Button>
  )
}
