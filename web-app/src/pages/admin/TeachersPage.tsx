import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { GraduationCap, Plus, Edit, Trash2, Search, CheckCircle2, AlertTriangle, X } from 'lucide-react'
import { type CreateTeacherRequest } from '@/api/admin'
import type { Teacher } from '@/types'
import { MOCK_TEACHERS, MOCK_ADMIN_STATS, mkPage } from '@/data/mock'

const empty = (): CreateTeacherRequest => ({ nom: '', prenom: '', email: '', grade: '', departement: '' })

export default function TeachersPage() {
  const [search, setSearch]     = useState('')
  const [dialogOpen, setDialog] = useState(false)
  const [mode, setMode]         = useState<'add' | 'edit'>('add')
  const [editId, setEditId]     = useState<string | null>(null)
  const [form, setForm]         = useState(empty())
  const [deleteDialog, setDel]  = useState<{ open: boolean; id: string; name: string }>({ open: false, id: '', name: '' })
  const [toast, setToast]       = useState<{ msg: string; ok: boolean } | null>(null)

  const snack = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000) }

  const { data: page } = useQuery({
    queryKey: ['admin', 'teachers', search],
    queryFn: () => {
      const q = search.toLowerCase()
      const list = q
        ? MOCK_TEACHERS.filter(t => `${t.prenom} ${t.nom} ${t.email} ${t.departement ?? ''}`.toLowerCase().includes(q))
        : MOCK_TEACHERS
      return Promise.resolve(mkPage(list))
    },
    staleTime: Infinity,
  })

  const teachers = page?.content ?? []

  const createMut = useMutation({ mutationFn: (_d: CreateTeacherRequest) => Promise.resolve({} as Teacher), onSuccess: () => snack('Enseignant ajouté') })
  const updateMut = useMutation({ mutationFn: (_p: { id: string; data: Partial<CreateTeacherRequest> }) => Promise.resolve({} as Teacher), onSuccess: () => snack('Enseignant modifié') })
  const deleteMut = useMutation({ mutationFn: (_id: string) => Promise.resolve(), onSuccess: () => snack('Enseignant supprimé') })

  const openAdd  = () => { setMode('add'); setForm(empty()); setDialog(true) }
  const openEdit = (t: Teacher) => {
    setMode('edit'); setEditId(t.id)
    setForm({ nom: t.nom, prenom: t.prenom, email: t.email, grade: t.grade || '', departement: t.departement || '' })
    setDialog(true)
  }
  const save = () => {
    if (!form.nom || !form.email) return
    if (mode === 'add') createMut.mutate(form)
    else if (editId) updateMut.mutate({ id: editId, data: form })
    setDialog(false)
  }
  const confirmDelete = () => { deleteMut.mutate(deleteDialog.id); setDel(d => ({ ...d, open: false })) }

  const f = (k: keyof CreateTeacherRequest) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div className="admin-page">
      {/* Hero */}
      <div className="admin-hero">
        <div className="admin-hero-inner">
          <div className="admin-hero-icon"><GraduationCap size={26} /></div>
          <div>
            <h1 className="admin-hero-title">Enseignants</h1>
            <p className="admin-hero-sub">{MOCK_ADMIN_STATS.totalEnseignants} enseignants enregistrés</p>
          </div>
        </div>
      </div>

      <div className="admin-content">
        <div className="admin-card">
          {/* Action bar sticky */}
          <div className="admin-action-bar">
            <div className="admin-search-wrap">
              <Search className="admin-search-icon" size={15} />
              <input
                className="admin-search-input"
                placeholder="Rechercher un enseignant…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" onClick={openAdd}><Plus size={15} /> Ajouter</button>
          </div>

          {/* Table */}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nom complet</th>
                  <th>Email</th>
                  <th>Département</th>
                  <th>Grade</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {teachers.map(t => (
                  <tr key={t.id}>
                    <td className="admin-cell-main">{t.prenom} {t.nom}</td>
                    <td className="admin-cell-sub">{t.email}</td>
                    <td>
                      <span className="admin-chip" style={{ background: '#dbeafe', color: '#1e40af' }}>
                        {t.departement || '—'}
                      </span>
                    </td>
                    <td className="admin-cell-sub">{t.grade || '—'}</td>
                    <td>
                      <button className="admin-icon-btn edit" onClick={() => openEdit(t)}><Edit size={15} /></button>
                      <button className="admin-icon-btn delete" onClick={() => setDel({ open: true, id: t.id, name: `${t.prenom} ${t.nom}` })}><Trash2 size={15} /></button>
                    </td>
                  </tr>
                ))}
                {teachers.length === 0 && (
                  <tr><td colSpan={5} className="admin-empty">Aucun enseignant trouvé</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit modal */}
      {dialogOpen && (
        <div className="admin-overlay" onClick={() => setDialog(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              {mode === 'add' ? 'Ajouter un enseignant' : 'Modifier l\'enseignant'}
              <button className="admin-icon-btn" onClick={() => setDialog(false)}><X size={18} /></button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Prénom *</label>
                  <input className="admin-form-input" value={form.prenom} onChange={f('prenom')} />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Nom *</label>
                  <input className="admin-form-input" value={form.nom} onChange={f('nom')} />
                </div>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Email *</label>
                <input type="email" className="admin-form-input" value={form.email} onChange={f('email')} />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Département</label>
                <input className="admin-form-input" value={form.departement} onChange={f('departement')} />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Grade</label>
                <input className="admin-form-input" value={form.grade} onChange={f('grade')} />
              </div>
            </div>
            <div className="admin-modal-footer">
              <button className="btn btn-ghost" onClick={() => setDialog(false)}>Annuler</button>
              <button className="btn btn-primary" onClick={save}>
                {mode === 'add' ? <><Plus size={14} /> Ajouter</> : <><CheckCircle2 size={14} /> Enregistrer</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {deleteDialog.open && (
        <div className="admin-overlay" onClick={() => setDel(d => ({ ...d, open: false }))}>
          <div className="admin-modal" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header" style={{ color: 'var(--danger)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><AlertTriangle size={18} /> Suppression</span>
            </div>
            <div className="admin-modal-body">
              Supprimer <strong>{deleteDialog.name}</strong> ? Cette action est irréversible.
            </div>
            <div className="admin-modal-footer">
              <button className="btn btn-ghost" onClick={() => setDel(d => ({ ...d, open: false }))}>Annuler</button>
              <button className="btn btn-danger" onClick={confirmDelete}><Trash2 size={14} /> Supprimer</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast${toast.ok ? '' : ' error'}`}>
          {toast.ok ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
          {toast.msg}
        </div>
      )}
    </div>
  )
}
