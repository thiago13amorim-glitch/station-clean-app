import { createClient } from '@supabase/supabase-js'

// Configuração do cliente Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Validação das variáveis de ambiente
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Variáveis de ambiente do Supabase não configuradas')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  }
})

// Tipos para o banco de dados
export type Database = {
  public: {
    Tables: {
      companies_v2: {
        Row: {
          id: string
          user_id: string
          name: string
          email: string | null
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          email?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          email?: string | null
          phone?: string | null
          updated_at?: string
        }
      }
      clients: {
        Row: {
          id: string
          company_id: string
          name: string
          email: string | null
          phone: string
          address: string | null
          city: string | null
          state: string | null
          zip_code: string | null
          notes: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          name: string
          email?: string | null
          phone: string
          address?: string | null
          city?: string | null
          state?: string | null
          zip_code?: string | null
          notes?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          name?: string
          email?: string | null
          phone?: string
          address?: string | null
          city?: string | null
          state?: string | null
          zip_code?: string | null
          notes?: string | null
          status?: string
          updated_at?: string
        }
      }
      employees: {
        Row: {
          id: string
          company_id: string
          name: string
          email: string | null
          phone: string
          role: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          name: string
          email?: string | null
          phone: string
          role?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          name?: string
          email?: string | null
          phone?: string
          role?: string
          status?: string
          updated_at?: string
        }
      }
      services: {
        Row: {
          id: string
          company_id: string
          client_id: string
          employee_id: string | null
          title: string
          description: string | null
          scheduled_date: string
          scheduled_time: string
          duration: number
          status: string
          price: number | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          client_id: string
          employee_id?: string | null
          title: string
          description?: string | null
          scheduled_date: string
          scheduled_time: string
          duration?: number
          status?: string
          price?: number | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          client_id?: string
          employee_id?: string | null
          title?: string
          description?: string | null
          scheduled_date?: string
          scheduled_time?: string
          duration?: number
          status?: string
          price?: number | null
          notes?: string | null
          updated_at?: string
        }
      }
      check_ins: {
        Row: {
          id: string
          company_id: string
          service_id: string
          employee_id: string
          check_in_time: string
          check_out_time: string | null
          check_in_latitude: number | null
          check_in_longitude: number | null
          check_out_latitude: number | null
          check_out_longitude: number | null
          notes: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          service_id: string
          employee_id: string
          check_in_time?: string
          check_out_time?: string | null
          check_in_latitude?: number | null
          check_in_longitude?: number | null
          check_out_latitude?: number | null
          check_out_longitude?: number | null
          notes?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          service_id?: string
          employee_id?: string
          check_in_time?: string
          check_out_time?: string | null
          check_in_latitude?: number | null
          check_in_longitude?: number | null
          check_out_latitude?: number | null
          check_out_longitude?: number | null
          notes?: string | null
          status?: string
          updated_at?: string
        }
      }
    }
  }
}

// Helper functions para autenticação com tratamento de erros
export const signUp = async (email: string, password: string, companyName: string) => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          company_name: companyName,
        },
      },
    })

    if (error) {
      return { data: null, error }
    }

    // Criar empresa automaticamente após cadastro
    if (data.user) {
      const { error: companyError } = await supabase
        .from('companies_v2')
        .insert({
          user_id: data.user.id,
          name: companyName,
          email: email,
        })

      if (companyError) {
        console.error('Erro ao criar empresa:', companyError)
      }
    }

    return { data, error: null }
  } catch (err) {
    console.error('Erro ao criar conta:', err)
    return { data: null, error: { message: 'Erro ao conectar com o servidor. Verifique sua conexão.' } }
  }
}

export const signIn = async (email: string, password: string) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  } catch (err) {
    console.error('Erro ao fazer login:', err)
    return { data: null, error: { message: 'Erro ao conectar com o servidor. Verifique sua conexão.' } }
  }
}

export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut()
    return { error }
  } catch (err) {
    console.error('Erro ao sair:', err)
    return { error: { message: 'Erro ao sair da conta.' } }
  }
}

export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) {
      console.error('Erro ao obter usuário:', error)
      return null
    }
    return user
  } catch (err) {
    console.error('Erro ao verificar autenticação:', err)
    return null
  }
}

export const getSession = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error) {
      console.error('Erro ao obter sessão:', error)
      return null
    }
    return session
  } catch (err) {
    console.error('Erro ao verificar sessão:', err)
    return null
  }
}

// Helper para obter ou criar empresa do usuário
export const getOrCreateCompany = async (userId: string, companyName: string, email: string) => {
  try {
    // Tentar buscar empresa existente
    const { data: existingCompany, error: fetchError } = await supabase
      .from('companies_v2')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (existingCompany) {
      return { data: existingCompany, error: null }
    }

    // Se não existir, criar nova empresa
    if (fetchError && fetchError.code === 'PGRST116') {
      const { data: newCompany, error: createError } = await supabase
        .from('companies_v2')
        .insert({
          user_id: userId,
          name: companyName,
          email: email,
        })
        .select()
        .single()

      return { data: newCompany, error: createError }
    }

    return { data: null, error: fetchError }
  } catch (err) {
    console.error('Erro ao obter/criar empresa:', err)
    return { data: null, error: err }
  }
}
