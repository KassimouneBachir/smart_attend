import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Users, Plus, Edit, Trash2, Search, CheckCircle2, AlertTriangle, X } from 'lucide-react'
import { type CreateStudentRequest } from '@/api/admin'
import type { Student } from '@/types'
import { MOCK_ALL_STUDENTS, MOCK_FILIERES, MOCK_ADMIN_STATS, mkPage } from '@/data/mock'

const empty = (): CreateStudentRequest => ({ nom: '', prenom: '', email: '', cne: '', filiereId: '' })

export default function StudentsPage() {
  const [search, setSearch]     = useState('')
  const [dialogOpen, setDialog] = useState(false)
  const [mode, setMode]         = useState<'add' | 'edit'>('add')
  const [editId, setEditId]     = useState<string | null>(null)
  const [form, setForm]         = useState(empty())
  const [deleteDialog, setDel]  = useState<{ open: boolean; id: string; name: string }>({ open: false, id: '', name: '' })
  const [toast, setToast]       = useState<{ msg: string; ok: boolean } | null>(null)

  const snack = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000) }

  const { data: page } = useQuery({
    queryKey: ['admin', 'students', search],
    queryFn: () => {
      const q = search.toLowerCase()
      const list = q
        ? MOCK_ALL_STUDENTS.filter(s => `${s.prenom} ${s.nom} ${s.cne} ${s.email}`.toLowerCase().includes(q))
        : MOCK_ALL_STUDENTS
      return Promise.resolve(mkPage(list))
    },
    staleTime: Infinity,
  })

  const students = page?.content ?? []

  const createMut = useMutation({ mutationFn: (_d: CreateStudentRequest) => Promise.resolve({} as Student), onSuccess: () => snack('Étudiant ajouté') })
  const updateMut = useMutation({ mutationFn: (_p: { id: string; data: Partial<CreateStudentRequest> }) => Promise.resolve({} as Student), onSuccess: () => snack('Étudiant modifié') })
  const deleteMut = useMutation({ mutationFn: (_id: string) => Promise.resolve(), onSuccess: () => snack('Étudiant supprimé') })

  const openAdd  = () => { setMode('add'); setForm(empty()); setDialog(true) }
  const openEdit = (s: Student) => {
    setMode('edit'); setEditId(s.id)
    setForm({ nom: s.nom, prenom: s.prenom, email: s.email, cne: s.cne, filiereId: s.filiere?.id || '' })
    setDialog(true)
  }
  const save = () => {
    if (!form.cne || !form.nom) return
    if (mode === 'add') createMut.mutate(form)
    else if (editId) updateMut.mutate({ id: editId, data: form })
    setDialog(false)
  }
  const confirmDelete = () => { deleteMut.mutate(deleteDialog.id); setDel(d => ({ ...d, open: false })) }

  const f = (k: keyof CreateStudentRequest) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  const bioEnrolled = students.filter(s => s.biometricEnrolled).length

  return (
    <div className="admin-page">
      {/* Hero */}
      <div className="admin-hero">
        <div className="admin-hero-inner">
          <div className="admin-hero-icon"><Users size={26} /></div>
          <div>
            <h1 className="admin-hero-title">Étudiants</h1>
            <p className="admin-hero-sub">
              {MOCK_ADMIN_STATS.totalEtudiants} étudiants · {bioEnrolled} biométrie enregistrée
            </p>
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
                placeholder="Rechercher par nom, CNE, email…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {search && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                  {students.length} résultat{students.length > 1 ? 's' : ''}
                </span>
              )}
              <button className="btn btn-primary" onClick={openAdd}><Plus size={15} /> Ajouter</button>
            </div>
          </div>

          {/* Table */}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>CNE</th>
                  <th>Nom complet</th>
                  <th>Filière</th>
                  <th>Email</th>
                  <th>Biométrie</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map(s => (
                  <tr key={s.id}>
                    <td>
                      <span className="admin-chip" style={{ background: '#e8edf5', color: '#0B1F4B', fontFamily: 'monospace' }}>
                        {s.cne}
                      </span>
                    </td>
                    <td className="admin-cell-main">{s.prenom} {s.nom}</td>
                    <td>
                      <span className="admin-chip" style={{ background: '#dcfce7', color: '#15803d' }}>
                        {s.filiere?.code || '—'}
                      </span>
                    </td>
                    <td className="admin-cell-sub">{s.email}</td>
                    <td>
                      {s.biometricEnrolled
                        ? <span className="admin-chip" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>Inscrit</span>
                        : <span className="admin-chip" style={{ background: 'var(--danger-bg)', color: 'var(--danger)' }}>Non inscrit</span>
                      }
                    </td>
                    <td>
                      <button className="admin-icon-btn edit" onClick={() => openEdit(s)}><Edit size={15} /></button>
                      <button className="admin-icon-btn delete" onClick={() => setDel({ open: true, id: s.id, name: `${s.prenom} ${s.nom}` })}><Trash2 size={15} /></button>
                    </td>
                  </tr>
                ))}
                {students.length === 0 && (
                  <tr><td colSpan={6} className="admin-empty">Aucun étudiant trouvé</td></tr>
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
              {mode === 'add' ? 'Ajouter un étudiant' : "Modifier l'étudiant"}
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
                <label className="admin-form-label">CNE *</label>
                <input className="admin-form-input" value={form.cne} onChange={f('cne')} />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Email</label>
                <input type="email" className="admin-form-input" value={form.email} onChange={f('email')} />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Filière</label>
                <select className="admin-form-input" value={form.filiereId} onChange={f('filiereId')}>
                  <option value="" disabled>Sélectionner une filière</option>
                  {MOCK_FILIERES.map(fil => (
                    <option key={fil.id} value={fil.id}>{fil.code} — {fil.nom}</option>
                  ))}
                </select>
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
