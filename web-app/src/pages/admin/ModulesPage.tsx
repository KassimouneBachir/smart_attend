import { useState } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { BookOpen, Plus, Edit, Trash2, Search, CheckCircle2, AlertTriangle, X } from 'lucide-react'
import { type CreateModuleRequest } from '@/api/admin'
import type { AcademicModule } from '@/types'
import { MOCK_ALL_MODULES, MOCK_TEACHERS, MOCK_FILIERES, MOCK_ADMIN_STATS, mkPage } from '@/data/mock'

const empty = (): CreateModuleRequest => ({ code: '', nom: '', volumeHoraire: 0, filiereId: '', enseignantId: '' })

export default function ModulesPage() {
  const [search, setSearch]     = useState('')
  const [dialogOpen, setDialog] = useState(false)
  const [mode, setMode]         = useState<'add' | 'edit'>('add')
  const [editId, setEditId]     = useState<string | null>(null)
  const [form, setForm]         = useState(empty())
  const [deleteDialog, setDel]  = useState<{ open: boolean; id: string; name: string }>({ open: false, id: '', name: '' })
  const [toast, setToast]       = useState<{ msg: string; ok: boolean } | null>(null)

  const snack = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000) }

  const { data: page } = useQuery({
    queryKey: ['admin', 'modules', search],
    queryFn: () => {
      const q = search.toLowerCase()
      const list = q
        ? MOCK_ALL_MODULES.filter(m => `${m.code} ${m.nom}`.toLowerCase().includes(q))
        : MOCK_ALL_MODULES
      return Promise.resolve(mkPage(list))
    },
    staleTime: Infinity,
  })

  const modules = page?.content ?? []

  const createMut = useMutation({ mutationFn: (_d: CreateModuleRequest) => Promise.resolve({} as AcademicModule), onSuccess: () => snack('Module ajouté') })
  const updateMut = useMutation({ mutationFn: (_p: { id: string; data: Partial<CreateModuleRequest> }) => Promise.resolve({} as AcademicModule), onSuccess: () => snack('Module modifié') })
  const deleteMut = useMutation({ mutationFn: (_id: string) => Promise.resolve(), onSuccess: () => snack('Module supprimé') })

  const openAdd  = () => { setMode('add'); setForm(empty()); setDialog(true) }
  const openEdit = (m: AcademicModule) => {
    setMode('edit'); setEditId(m.id)
    setForm({ code: m.code, nom: m.nom, volumeHoraire: m.volumeHoraire, filiereId: m.filiere.id, enseignantId: m.enseignant?.id || '' })
    setDialog(true)
  }
  const save = () => {
    if (!form.code || !form.nom) return
    if (mode === 'add') createMut.mutate(form)
    else if (editId) updateMut.mutate({ id: editId, data: form })
    setDialog(false)
  }
  const confirmDelete = () => { deleteMut.mutate(deleteDialog.id); setDel(d => ({ ...d, open: false })) }

  const totalHeures = MOCK_ALL_MODULES.reduce((acc, m) => acc + m.volumeHoraire, 0)

  return (
    <div className="admin-page">
      {/* Hero */}
      <div className="admin-hero">
        <div className="admin-hero-inner">
          <div className="admin-hero-icon"><BookOpen size={26} /></div>
          <div>
            <h1 className="admin-hero-title">Modules</h1>
            <p className="admin-hero-sub">
              {MOCK_ADMIN_STATS.totalModules} modules · {totalHeures}h de volume horaire total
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
                placeholder="Rechercher par code ou nom…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {search && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-3)', whiteSpace: 'nowrap' }}>
                  {modules.length} résultat{modules.length > 1 ? 's' : ''}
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
                  <th>Code</th>
                  <th>Nom</th>
                  <th>Enseignant</th>
                  <th>Filière</th>
                  <th>Heures</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {modules.map(m => (
                  <tr key={m.id}>
                    <td>
                      <span className="admin-chip" style={{ background: '#f0f9ff', color: '#0369a1', fontFamily: 'monospace', fontSize: '0.78rem' }}>
                        {m.code}
                      </span>
                    </td>
                    <td className="admin-cell-main">{m.nom}</td>
                    <td className="admin-cell-sub">
                      {m.enseignant ? `${m.enseignant.prenom} ${m.enseignant.nom}` : '—'}
                    </td>
                    <td>
                      <span className="admin-chip" style={{ background: '#fef3c7', color: '#92400e' }}>
                        {m.filiere.code}
                      </span>
                    </td>
                    <td className="admin-cell-sub">{m.volumeHoraire}h</td>
                    <td>
                      <button className="admin-icon-btn edit" onClick={() => openEdit(m)}><Edit size={15} /></button>
                      <button className="admin-icon-btn delete" onClick={() => setDel({ open: true, id: m.id, name: m.nom })}><Trash2 size={15} /></button>
                    </td>
                  </tr>
                ))}
                {modules.length === 0 && (
                  <tr><td colSpan={6} className="admin-empty">Aucun module trouvé</td></tr>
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
              {mode === 'add' ? 'Ajouter un module' : 'Modifier le module'}
              <button className="admin-icon-btn" onClick={() => setDialog(false)}><X size={18} /></button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-form-group">
                <label className="admin-form-label">Code *</label>
                <input
                  className="admin-form-input"
                  value={form.code}
                  onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))}
                  style={{ fontFamily: 'monospace' }}
                />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Nom *</label>
                <input className="admin-form-input" value={form.nom} onChange={e => setForm(p => ({ ...p, nom: e.target.value }))} />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Volume horaire (h)</label>
                <input
                  type="number" className="admin-form-input" value={form.volumeHoraire}
                  onChange={e => setForm(p => ({ ...p, volumeHoraire: parseInt(e.target.value) || 0 }))}
                />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Filière</label>
                <select className="admin-form-input" value={form.filiereId} onChange={e => setForm(p => ({ ...p, filiereId: e.target.value }))}>
                  <option value="" disabled>Sélectionner une filière</option>
                  {MOCK_FILIERES.map(f => <option key={f.id} value={f.id}>{f.code} — {f.nom}</option>)}
                </select>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Enseignant</label>
                <select className="admin-form-input" value={form.enseignantId} onChange={e => setForm(p => ({ ...p, enseignantId: e.target.value }))}>
                  <option value="">Aucun</option>
                  {MOCK_TEACHERS.map(t => <option key={t.id} value={t.id}>{t.prenom} {t.nom}</option>)}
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
              Supprimer le module <strong>{deleteDialog.name}</strong> ? Cette action est irréversible.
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
