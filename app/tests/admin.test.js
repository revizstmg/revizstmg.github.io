import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { estAdminProbable, duree } from '../src/admin.js'

describe('menu administrateur', () => {
  it('suit la réponse gardée de la base, pour ce compte et seulement connecté', () => {
    const cache = new Map([['stmg_admin_v1', JSON.stringify({ id: 'u1', oui: true, le: Date.now() })]])
    vi.stubGlobal('localStorage', { getItem: (k) => cache.get(k) ?? null, setItem: (k, v) => cache.set(k, v) })
    const session = (id, token = 'jeton') => ({ token, user: { id } })
    expect(estAdminProbable(session('u1'))).toBe(true)
    expect(estAdminProbable(session('u2'))).toBe(false)
    expect(estAdminProbable(session('u1', ''))).toBe(false)
    expect(estAdminProbable(null)).toBe(false)
    vi.unstubAllGlobals()
  })
  it('aucune adresse d’administrateur dans le site : la liste est une table privée', () => {
    expect(readFileSync(new URL('../src/admin.js', import.meta.url), 'utf8')).not.toMatch(/[\w.]+@[\w.]+\.\w+/)
    const sql = readFileSync(new URL('../../supabase/migrations/20261228175646_revizstmg_admins_signalements_suppression.sql', import.meta.url), 'utf8')
    expect(sql).toContain('revoke all on revizstmg_prive.administrateurs from public, anon, authenticated')
    expect(sql).toContain('u.email_confirmed_at is not null')
  })
  it('la migration réserve les fonctions aux e-mails confirmés et les retire à anon', () => {
    const sql = readFileSync(new URL('../../supabase/migrations/20261123110000_revizstmg_admin_lecture.sql', import.meta.url), 'utf8')
    expect(sql).toContain('email_confirmed_at is not null')
    expect(sql).toMatch(/revoke all on function public\.revizstmg_admin_comptes\(\) from public, anon, authenticated/)
    expect(sql).not.toMatch(/grant execute[^;]*to anon/)
    // les textes personnels ne sortent jamais
    for (const cle of ['notesClasse', 'grandOral', 'etudeGestion', 'fiches']) expect(sql).toContain(`'${cle}'`)
  })
  it('la migration de changement d’offre est gardée, validée et n’annule jamais un vrai abonnement Stripe', () => {
    const sql = readFileSync(new URL('../../supabase/migrations/20261124100000_revizstmg_admin_abonnements.sql', import.meta.url), 'utf8')
    expect(sql).toContain('perform public.revizstmg_admin_garde()')
    expect(sql).toMatch(/revoke all on function public\.revizstmg_admin_abonnement\(uuid, text, integer\) from public, anon, authenticated/)
    expect(sql).not.toMatch(/grant execute[^;]*to anon/)
    expect(sql).toContain("p_offre not in ('gratuit', 'premium', 'ultimate')")
    expect(sql).toContain('abonnement_stripe_actif')
  })
  it('affiche les durées lisiblement', () => {
    expect(duree(201.4)).toBe('3 min 21 s')
    expect(duree(70)).toBe('1 min 10 s')
    expect(duree(9)).toBe('9 s')
  })
})
