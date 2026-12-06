import { Button } from '@/components/ui/button';
import { strings } from '@/strings';

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-slate-50 p-6">
      <section className="w-full max-w-md rounded-xl border bg-card p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-navy">{strings.home.heading}</h1>
        <p className="mt-2 text-muted-foreground">{strings.home.body}</p>
        <Button className="mt-6" disabled aria-label={strings.home.signIn}>
          {strings.home.signIn}
        </Button>
      </section>
    </main>
  );
}
