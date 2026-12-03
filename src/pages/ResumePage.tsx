import { PageHeader } from '../components/PageHeader'

const resumePath = '/resume.pdf'

export function ResumePage() {
  return (
    <section>
      <PageHeader title="Resume" description="View or download the current resume." />

      <div className="mb-6 flex flex-wrap gap-3">
        <a
          href={resumePath}
          target="_blank"
          rel="noreferrer"
          className="rounded-md bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-700"
        >
          View Resume
        </a>
        <a
          href={resumePath}
          download="Zongming-Li-Resume.pdf"
          className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950"
        >
          Download Resume
        </a>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600 md:hidden">
        The embedded preview is available on tablet and desktop. Use the buttons above
        to view or download the PDF on mobile.
      </div>

      <div className="hidden h-screen overflow-hidden rounded-lg border border-slate-200 md:block">
        <iframe src={resumePath} title="Zongming Li resume" className="h-full w-full" />
      </div>
    </section>
  )
}
