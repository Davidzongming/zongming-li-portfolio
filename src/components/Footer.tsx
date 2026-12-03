import { PageContainer } from './PageContainer'

export function Footer() {
  return (
    <footer className="border-t border-slate-200 py-6">
      <PageContainer>
        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} Zongming Li
        </p>
      </PageContainer>
    </footer>
  )
}
