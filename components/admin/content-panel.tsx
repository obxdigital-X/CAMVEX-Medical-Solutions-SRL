"use client"

import "flag-icons/css/flag-icons.min.css"
import { useEffect, useMemo, useState } from "react"
import { updateContent, getContentForLang, type ContentMap } from "@/app/admin/actions/content"
import { CONTENT_FIELDS, fieldDefault, type ContentField } from "@/lib/site-content"
import { LANGS, LANG_META, DEFAULT_LANG, type Lang } from "@/lib/i18n"
import { ImageUpload } from "@/components/admin/image-upload"

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()

export function ContentPanel({ initialContent }: { initialContent: ContentMap }) {
  const [lang, setLang] = useState<Lang>(DEFAULT_LANG)
  // Stored values per language (what the admin has typed / saved).
  const [store, setStore] = useState<Partial<Record<Lang, ContentMap>>>({ [DEFAULT_LANG]: initialContent })
  // Last saved snapshot per language, to detect unsaved edits.
  const [saved, setSaved] = useState<Partial<Record<Lang, ContentMap>>>({ [DEFAULT_LANG]: initialContent })
  const [loadingLang, setLoadingLang] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState<{ type: "idle" | "saved" | "error"; text?: string }>({ type: "idle" })
  const [query, setQuery] = useState("")
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})

  const isEs = lang === DEFAULT_LANG
  const current = store[lang] ?? {}
  const esStore = store[DEFAULT_LANG] ?? {}

  // Fields shared by every language (phones, links, images) are edited only in Spanish.
  const visibleFields = useMemo(() => CONTENT_FIELDS.filter((f) => isEs || !f.global), [isEs])

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    if (!q) return visibleFields
    return visibleFields.filter((f) => {
      const value = current[f.key] || fieldDefault(f, lang)
      return normalize(`${f.group} ${f.label} ${value}`).includes(q)
    })
  }, [visibleFields, query, current, lang])

  const groups = useMemo(
    () =>
      filtered.reduce<Record<string, ContentField[]>>((acc, f) => {
        ;(acc[f.group] ||= []).push(f)
        return acc
      }, {}),
    [filtered],
  )

  const dirtyKeys = useMemo(() => {
    const before = saved[lang] ?? {}
    return Object.keys(current).filter((k) => (current[k] ?? "") !== (before[k] ?? ""))
  }, [current, saved, lang])
  const isDirty = dirtyKeys.length > 0

  // Warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!isDirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ""
    }
    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [isDirty])

  async function switchLang(next: Lang) {
    if (next === lang) return
    if (isDirty && !window.confirm("Tienes cambios sin guardar en este idioma. ¿Cambiar de idioma de todos modos?")) return
    setStatus({ type: "idle" })
    if (store[next]) {
      setLang(next)
      return
    }
    setLoadingLang(true)
    try {
      const data = await getContentForLang(next)
      setStore((s) => ({ ...s, [next]: data }))
      setSaved((s) => ({ ...s, [next]: data }))
      setLang(next)
    } catch {
      setStatus({ type: "error", text: "No se pudo cargar ese idioma. Revisa la conexión e inténtalo de nuevo." })
    } finally {
      setLoadingLang(false)
    }
  }

  function set(key: string, val: string) {
    setStore((s) => ({ ...s, [lang]: { ...(s[lang] ?? {}), [key]: val } }))
    setStatus({ type: "idle" })
  }

  async function save() {
    if (!isDirty) return
    setSaving(true)
    setStatus({ type: "idle" })
    try {
      const changes: ContentMap = {}
      for (const k of dirtyKeys) changes[k] = current[k] ?? ""
      const res = await updateContent(lang, changes)
      if (res.ok) {
        setSaved((s) => ({ ...s, [lang]: { ...(s[lang] ?? {}), ...changes } }))
        setStatus({ type: "saved", text: "Cambios guardados. Ya se ven en el sitio." })
      } else {
        setStatus({ type: "error", text: res.error ?? "No se pudieron guardar los cambios." })
      }
    } catch {
      setStatus({ type: "error", text: "No se pudieron guardar los cambios. Revisa la conexión e inténtalo de nuevo." })
    } finally {
      setSaving(false)
    }
  }

  function discard() {
    setStore((s) => ({ ...s, [lang]: { ...(saved[lang] ?? {}) } }))
    setStatus({ type: "idle" })
  }

  const searching = query.trim() !== ""
  const isOpen = (group: string) => searching || !!openGroups[group]
  const toggle = (group: string) => setOpenGroups((g) => ({ ...g, [group]: !g[group] }))
  const allGroupNames = Object.keys(groups)
  const allOpen = allGroupNames.length > 0 && allGroupNames.every((g) => openGroups[g])

  return (
    <div>
      <div className="admin-panel-head">
        <div>
          <h2>Textos del sitio</h2>
          <p>
            Edita cualquier texto, teléfono, enlace o imagen de la página pública, en cada idioma. Al guardar, el
            sitio se actualiza al instante.
          </p>
        </div>
        <div className="admin-content-save">
          {status.type === "saved" ? <span className="admin-save-ok">{status.text}</span> : null}
          {status.type === "error" ? <span className="admin-save-err">{status.text}</span> : null}
          {isDirty && status.type !== "error" ? (
            <span className="admin-save-pending">
              {dirtyKeys.length} cambio{dirtyKeys.length === 1 ? "" : "s"} sin guardar
            </span>
          ) : null}
          {isDirty ? (
            <button className="admin-btn" onClick={discard} disabled={saving}>
              Descartar
            </button>
          ) : null}
          <button className="admin-btn admin-btn-primary" onClick={save} disabled={saving || loadingLang || !isDirty}>
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
        </div>
      </div>

      <div className="admin-lang-tabs" role="tablist" aria-label="Idioma del contenido">
        {LANGS.map((l) => (
          <button
            key={l}
            role="tab"
            aria-selected={l === lang}
            className={`admin-lang-tab${l === lang ? " active" : ""}`}
            onClick={() => switchLang(l)}
            disabled={loadingLang}
          >
            <span className={`fi fi-${LANG_META[l].flag}`} aria-hidden="true" />
            {LANG_META[l].label}
          </button>
        ))}
      </div>

      {!isEs ? (
        <p className="admin-lang-note">
          Deja un campo vacío para usar la traducción incluida (se muestra en gris). Teléfonos, enlaces e imágenes
          se editan en Español y valen para todos los idiomas.
        </p>
      ) : null}

      <div className="admin-content-toolbar">
        <div className="admin-search">
          <svg className="admin-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar un texto: «WhatsApp», «misión», «paso 3»…"
            aria-label="Buscar textos del sitio"
          />
          {searching ? <span className="admin-search-count">{filtered.length}</span> : null}
        </div>
        {!searching ? (
          <button
            type="button"
            className="admin-link-btn"
            onClick={() =>
              setOpenGroups(allOpen ? {} : Object.fromEntries(allGroupNames.map((g) => [g, true])))
            }
          >
            {allOpen ? "Cerrar todas las secciones" : "Abrir todas las secciones"}
          </button>
        ) : null}
      </div>

      {loadingLang ? (
        <p className="admin-lang-loading">Cargando idioma…</p>
      ) : filtered.length === 0 ? (
        <div className="admin-empty">No hay textos que coincidan con «{query}».</div>
      ) : (
        <div className="admin-content-groups">
          {Object.entries(groups).map(([group, fields]) => {
            const open = isOpen(group)
            const changedHere = fields.filter((f) => dirtyKeys.includes(f.key)).length
            return (
              <section className={`admin-content-group${open ? " is-open" : ""}`} key={group}>
                <button
                  type="button"
                  className="admin-content-group-head"
                  aria-expanded={open}
                  onClick={() => toggle(group)}
                  disabled={searching}
                >
                  <h3>{group}</h3>
                  <span className="admin-content-group-meta">
                    {changedHere > 0 ? <em>{changedHere} sin guardar</em> : null}
                    {fields.length} campo{fields.length === 1 ? "" : "s"}
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </span>
                </button>
                {open
                  ? fields.map((f) => {
                      const def = fieldDefault(f, lang)
                      const esValue = esStore[f.key] || f.default
                      const value = current[f.key] ?? ""
                      const changed = dirtyKeys.includes(f.key)
                      return (
                        <div className={`admin-field admin-content-field${changed ? " is-changed" : ""}`} key={f.key}>
                          <div className="admin-content-field-top">
                            <span>{f.label}</span>
                            {value !== "" && value !== def ? (
                              <button
                                type="button"
                                className="admin-link-btn"
                                onClick={() => set(f.key, "")}
                                title="Volver al texto original"
                              >
                                Restaurar original
                              </button>
                            ) : null}
                          </div>
                          {f.type === "image" ? (
                            <ImageUpload value={value || def} onChange={(url) => set(f.key, url)} label={f.label} />
                          ) : f.type === "textarea" ? (
                            <textarea
                              value={value}
                              rows={3}
                              placeholder={def}
                              onChange={(e) => set(f.key, e.target.value)}
                            />
                          ) : (
                            <input
                              type="text"
                              value={value}
                              placeholder={def}
                              onChange={(e) => set(f.key, e.target.value)}
                            />
                          )}
                          {!isEs && f.type !== "image" ? (
                            <small className="admin-field-hint">Español: {esValue}</small>
                          ) : null}
                          {f.hint ? <small className="admin-field-hint">{f.hint}</small> : null}
                        </div>
                      )
                    })
                  : null}
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
