import { Settings } from 'lucide-react'

export default function SettingsPage() {
  return (
    <section className="mx-auto max-w-5xl py-10">

      <p className="text-xs uppercase tracking-[0.2em] text-muted">
        Workspace / Settings
      </p>

      <h1 className="mt-5 font-display text-5xl font-semibold tracking-tight">
        Make it yours.
      </h1>

      <p className="mt-4 text-muted">
        Personalize your Nimbus experience.
      </p>

      <div className="mt-10 rounded-[2rem] border border-line bg-surface p-12 text-center">

        <Settings
          size={42}
          className="mx-auto text-muted"
        />

        <h2 className="mt-5 font-display text-xl font-semibold">
          Workspace preferences
        </h2>

        <p className="mt-2 text-sm text-muted">
          Additional preferences are coming soon.
          You can change your theme using the header.
        </p>

      </div>

    </section>
  )
}
