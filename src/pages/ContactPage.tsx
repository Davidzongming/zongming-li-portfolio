import { PageHeader } from '../components/PageHeader'

const contactItems = [
  { label: 'Phone', value: '(240) 701-4720', href: 'tel:+12407014720' },
  { label: 'Email', value: 'lzm041201@gmail.com', href: 'mailto:lzm041201@gmail.com' },
  {
    label: 'LinkedIn',
    value: 'linkedin.com/in/zongming-li-a2b382316',
    href: 'https://www.linkedin.com/in/zongming-li-a2b382316/',
  },
  {
    label: 'GitHub',
    value: 'github.com/Davidzongming',
    href: 'https://github.com/Davidzongming',
  },
]

export function ContactPage() {
  return (
    <section>
      <PageHeader
        title="Contact"
        description="For questions or opportunities, please use any of the contact methods below."
      />

      <dl className="divide-y divide-slate-200 rounded-lg border border-slate-200">
        {contactItems.map((item) => (
          <div
            key={item.label}
            className="grid gap-1 px-5 py-4 sm:grid-cols-4 sm:items-center sm:gap-4"
          >
            <dt className="text-sm font-medium text-slate-500">{item.label}</dt>
            <dd className="min-w-0 sm:col-span-3">
              <a
                href={item.href}
                target={item.href.startsWith('http') ? '_blank' : undefined}
                rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                className="break-words text-sm font-medium text-slate-800 underline decoration-slate-300 underline-offset-4 hover:text-slate-950"
              >
                {item.value}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
