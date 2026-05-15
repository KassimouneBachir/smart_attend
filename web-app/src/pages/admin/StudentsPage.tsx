import { useState, useRef, useCallback } from 'react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { Users, Plus, Edit, Trash2, Search, CheckCircle2, AlertTriangle, X, Camera, Upload, ImageOff, Eye, EyeOff, KeyRound } from 'lucide-react'
import { type CreateStudentRequest } from '@/api/admin'
import type { Student } from '@/types'
import { MOCK_ALL_STUDENTS, MOCK_FILIERES, MOCK_ADMIN_STATS, mkPage } from '@/data/mock'

const PHOTO_MIN = 3

interface PhotoEntry { id: string; url: string; file: File }

interface FormState {
  nom: string; prenom: string; email: string
  cne: string; filiereId: string
  password: string; confirmPassword: string
}

const empty = (): FormState => ({ nom: '', prenom: '', email: '', cne: '', filiereId: '', password: '', confirmPassword: '' })

// ─── Champ mot de passe avec toggle visibilité ────────────────────────────────

function PasswordField({ label, value, onChange, placeholder }: {
  label: string; value: string
  onChange: (v: string) => void
  placeholder?: string
}) {
  const [show, setShow] = useState(false)
  return (
    <div className="admin-form-group">
      <label className="admin-form-label">{label}</label>
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          className="admin-form-input"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ paddingRight: 38 }}
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          style={{
            position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-3)', padding: 0, display: 'flex',
          }}
          tabIndex={-1}
        >
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
    </div>
  )
}

// ─── Photo upload zone ────────────────────────────────────────────────────────

function PhotoZone({ photos, onChange }: {
  photos: PhotoEntry[]
  onChange: (p: PhotoEntry[]) => void
}) {
  const inputRef  = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState(false)

  const addFiles = useCallback((files: FileList | null) => {
    if (!files) return
    const next = [...photos]
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return
      const url = URL.createObjectURL(file)
      next.push({ id: crypto.randomUUID(), url, file })
    })
    onChange(next)
  }, [photos, onChange])

  const remove = (id: string) => {
    onChange(photos.filter(p => p.id !== id))
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDrag(false)
    addFiles(e.dataTransfer.files)
  }

  const missing = Math.max(0, PHOTO_MIN - photos.length)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <label className="admin-form-label" style={{ margin: 0 }}>
          Photos d'enrollement facial *
          <span style={{
            marginLeft: 8, fontSize: '0.72rem', fontWeight: 600,
            color: missing > 0 ? 'var(--danger)' : 'var(--success)',
          }}>
            {photos.length}/{PHOTO_MIN} min
          </span>
        </label>
        {photos.length > 0 && (
          <span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>
            {photos.length} photo{photos.length > 1 ? 's' : ''} sélectionnée{photos.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        style={{
          border: `2px dashed ${drag ? 'var(--primary)' : missing > 0 ? 'var(--danger)' : 'var(--border-subtle)'}`,
          borderRadius: 10,
          padding: '18px 16px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
          cursor: 'pointer',
          background: drag ? 'rgba(11,31,75,0.04)' : missing > 0 ? 'rgba(220,38,38,0.02)' : 'var(--surface-2)',
          transition: 'all 0.18s',
        }}
      >
        <Upload size={20} color={drag ? 'var(--primary)' : 'var(--text-3)'} />
        <span style={{ fontSize: '0.8rem', color: 'var(--text-2)', fontWeight: 600 }}>
          Glisser-déposer ou cliquer pour choisir
        </span>
        <span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>
          JPG, PNG — minimum {PHOTO_MIN} photos du visage de l'étudiant
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={e => addFiles(e.target.files)}
        />
      </div>

      {/* Thumbnails */}
      {photos.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {photos.map((p, i) => (
            <div key={p.id} style={{ position: 'relative' }}>
              <img
                src={p.url}
                alt={`Photo ${i + 1}`}
                style={{
                  width: 72, height: 72, objectFit: 'cover',
                  borderRadius: 8, border: '2px solid var(--border-subtle)',
                  display: 'block',
                }}
              />
              <button
                type="button"
                onClick={e => { e.stopPropagation(); remove(p.id) }}
                style={{
                  position: 'absolute', top: -6, right: -6,
                  width: 20, height: 20, borderRadius: '50%',
                  background: 'var(--danger)', color: '#fff',
                  border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  padding: 0, fontSize: 12, lineHeight: 1,
                }}
              >
                <X size={11} />
              </button>
              {i < PHOTO_MIN && (
                <span style={{
                  position: 'absolute', bottom: 3, left: 3,
                  background: 'rgba(11,31,75,0.75)', color: '#fff',
                  fontSize: '0.6rem', fontWeight: 700,
                  borderRadius: 4, padding: '1px 4px',
                }}>
                  {i + 1}
                </span>
              )}
            </div>
          ))}
          {/* Ghost slots for missing */}
          {Array.from({ length: missing }).map((_, i) => (
            <div
              key={`ghost-${i}`}
              onClick={() => inputRef.current?.click()}
              style={{
                width: 72, height: 72, borderRadius: 8,
                border: '2px dashed var(--danger)',
                background: 'rgba(220,38,38,0.04)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: 'var(--danger)',
              }}
            >
              <Camera size={18} />
            </div>
          ))}
        </div>
      )}

      {missing > 0 && photos.length > 0 && (
        <p style={{ fontSize: '0.75rem', color: 'var(--danger)', margin: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
          <AlertTriangle size={13} />
          Ajoutez encore {missing} photo{missing > 1 ? 's' : ''} pour valider l'enrollement
        </p>
      )}
    </div>
  )
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default function StudentsPage() {
  const [search, setSearch]      = useState('')
  const [dialogOpen, setDialog]  = useState(false)
  const [mode, setMode]          = useState<'add' | 'edit'>('add')
  const [editId, setEditId]      = useState<string | null>(null)
  const [form, setForm]          = useState(empty())
  const [photos, setPhotos]      = useState<PhotoEntry[]>([])
  const [resetPwd, setResetPwd]  = useState(false)
  const [deleteDialog, setDel]   = useState<{ open: boolean; id: string; name: string }>({ open: false, id: '', name: '' })
  const [toast, setToast]        = useState<{ msg: string; ok: boolean } | null>(null)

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

  const createMut = useMutation({ mutationFn: (_d: CreateStudentRequest) => Promise.resolve({} as Student), onSuccess: () => snack('Étudiant ajouté avec enrollement biométrique') })
  const updateMut = useMutation({ mutationFn: (_p: { id: string; data: Partial<CreateStudentRequest> }) => Promise.resolve({} as Student), onSuccess: () => snack('Étudiant modifié') })
  const deleteMut = useMutation({ mutationFn: (_id: string) => Promise.resolve(), onSuccess: () => snack('Étudiant supprimé') })

  const openAdd  = () => { setMode('add'); setForm(empty()); setPhotos([]); setResetPwd(false); setDialog(true) }
  const openEdit = (s: Student) => {
    setMode('edit'); setEditId(s.id); setResetPwd(false)
    setForm({ nom: s.nom, prenom: s.prenom, email: s.email, cne: s.cne, filiereId: s.filiere?.id || '', password: '', confirmPassword: '' })
    setPhotos([])
    setDialog(true)
  }

  const pwdError = (): string | null => {
    const needPwd = mode === 'add' || resetPwd
    if (!needPwd) return null
    if (!form.password) return 'Le mot de passe est requis'
    if (form.password.length < 8) return 'Minimum 8 caractères'
    if (form.password !== form.confirmPassword) return 'Les mots de passe ne correspondent pas'
    return null
  }

  const canSave = () => {
    if (!form.cne || !form.nom || !form.prenom) return false
    if (mode === 'add' && photos.length < PHOTO_MIN) return false
    if (pwdError() !== null) return false
    return true
  }

  const save = () => {
    if (!canSave()) return
    const payload: CreateStudentRequest = {
      nom: form.nom, prenom: form.prenom, email: form.email,
      cne: form.cne, filiereId: form.filiereId, password: form.password,
    }
    if (mode === 'add') createMut.mutate(payload)
    else if (editId) updateMut.mutate({ id: editId, data: resetPwd ? payload : { nom: form.nom, prenom: form.prenom, email: form.email, cne: form.cne, filiereId: form.filiereId, password: '' } })
    setDialog(false)
  }

  const confirmDelete = () => { deleteMut.mutate(deleteDialog.id); setDel(d => ({ ...d, open: false })) }

  const f = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  const err = pwdError()
  const showPwdFields = mode === 'add' || resetPwd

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
          {/* Action bar */}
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
                        ? (
                          <span className="admin-chip" style={{ background: 'var(--success-bg)', color: 'var(--success)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <CheckCircle2 size={11} /> Enrollé
                          </span>
                        ) : (
                          <span className="admin-chip" style={{ background: 'var(--danger-bg)', color: 'var(--danger)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <ImageOff size={11} /> Non enrollé
                          </span>
                        )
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
          <div className="admin-modal" style={{ maxWidth: 560 }} onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {mode === 'add' ? <><Plus size={16} /> Ajouter un étudiant</> : <><Edit size={16} /> Modifier l'étudiant</>}
              </span>
              <button className="admin-icon-btn" onClick={() => setDialog(false)}><X size={18} /></button>
            </div>

            <div className="admin-modal-body">
              {/* Champs identité */}
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label className="admin-form-label">Prénom *</label>
                  <input className="admin-form-input" value={form.prenom} onChange={f('prenom')} placeholder="ex: Sayouba" />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Nom *</label>
                  <input className="admin-form-input" value={form.nom} onChange={f('nom')} placeholder="ex: Ouedraogo" />
                </div>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">CNE *</label>
                <input className="admin-form-input" value={form.cne} onChange={f('cne')} placeholder="ex: R123456" />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Email</label>
                <input type="email" className="admin-form-input" value={form.email} onChange={f('email')} placeholder="etudiant@fst.ac.ma" />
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

              {/* Séparateur mot de passe */}
              <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />

              {/* En mode édition : bouton optionnel reset */}
              {mode === 'edit' && (
                <button
                  type="button"
                  onClick={() => setResetPwd(v => !v)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: resetPwd ? 'var(--primary)' : 'var(--surface-2)',
                    color: resetPwd ? '#fff' : 'var(--text-2)',
                    border: `1px solid ${resetPwd ? 'var(--primary)' : 'var(--border-subtle)'}`,
                    borderRadius: 8, padding: '7px 14px',
                    fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                    alignSelf: 'flex-start', transition: 'all 0.15s',
                  }}
                >
                  <KeyRound size={13} />
                  {resetPwd ? 'Annuler la réinitialisation' : 'Réinitialiser le mot de passe'}
                </button>
              )}

              {showPwdFields && (
                <>
                  <PasswordField
                    label={mode === 'add' ? 'Mot de passe *' : 'Nouveau mot de passe *'}
                    value={form.password}
                    onChange={v => setForm(p => ({ ...p, password: v }))}
                    placeholder="Minimum 8 caractères"
                  />
                  <PasswordField
                    label="Confirmer le mot de passe *"
                    value={form.confirmPassword}
                    onChange={v => setForm(p => ({ ...p, confirmPassword: v }))}
                    placeholder="Répéter le mot de passe"
                  />
                  {err && (
                    <p style={{ fontSize: '0.75rem', color: 'var(--danger)', margin: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <AlertTriangle size={13} /> {err}
                    </p>
                  )}
                </>
              )}

              {/* Séparateur photos */}
              <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />

              {/* Zone photos */}
              {mode === 'add' ? (
                <PhotoZone photos={photos} onChange={setPhotos} />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <label className="admin-form-label">Mettre à jour les photos d'enrollement</label>
                  <PhotoZone photos={photos} onChange={setPhotos} />
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', margin: 0 }}>
                    Laisser vide pour conserver les photos existantes.
                  </p>
                </div>
              )}
            </div>

            <div className="admin-modal-footer">
              <button className="btn btn-ghost" onClick={() => setDialog(false)}>Annuler</button>
              <button
                className="btn btn-primary"
                onClick={save}
                disabled={!canSave()}
                title={mode === 'add' && photos.length < PHOTO_MIN ? `Ajoutez au moins ${PHOTO_MIN} photos` : ''}
                style={{ opacity: canSave() ? 1 : 0.5, cursor: canSave() ? 'pointer' : 'not-allowed' }}
              >
                {mode === 'add'
                  ? <><Camera size={14} /> Enregistrer & Enroller</>
                  : <><CheckCircle2 size={14} /> Enregistrer</>
                }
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
