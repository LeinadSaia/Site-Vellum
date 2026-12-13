import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createAdminClient } from '@/lib/supabase/admin'
import Stripe from 'stripe'

export async function POST(req: Request) {
  const body = await req.text()
  const headersList = await headers()
  const signature = headersList.get('stripe-signature') as string

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (error: any) {
    console.error(`Webhook signature verification failed: ${error.message}`)
    return NextResponse.json({ error: 'Webhook Error' }, { status: 400 })
  }

  const supabaseAdmin = createAdminClient()

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        
        // Se houver um customer, podemos salvar a assinatura
        if (session.customer && session.subscription) {
          const customerId = session.customer as string
          const subscriptionId = session.subscription as string
          
          // Opcional: Pegar o userId do metadata se estiver presente
          const userId = session.metadata?.userId

          if (userId) {
            await supabaseAdmin
              .from('subscriptions')
              .upsert({
                id: subscriptionId,
                user_id: userId,
                status: 'active',
                stripe_customer_id: customerId,
                stripe_price_id: session.line_items?.data[0]?.price?.id || null,
                updated_at: new Date().toISOString()
              })
          }
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        
        await supabaseAdmin
          .from('subscriptions')
          .update({
            status: subscription.status,
            stripe_price_id: subscription.items.data[0]?.price?.id,
            updated_at: new Date().toISOString()
          })
          .match({ id: subscription.id })
        
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        
        await supabaseAdmin
          .from('subscriptions')
          .update({
            status: 'canceled',
            updated_at: new Date().toISOString()
          })
          .match({ id: subscription.id })
        
        break
      }
      
      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Error handling webhook event', error)
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    )
  }
}
