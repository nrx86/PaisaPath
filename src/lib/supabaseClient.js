import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

console.log('Supabase environment check:', {
  mode: import.meta.env.MODE,
  urlLoaded: Boolean(supabaseUrl),
  keyLoaded: Boolean(supabasePublishableKey),
})

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error('Supabase environment variables are missing.')
}

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
)
