import { ShowcaseStage } from '@/components/ShowcaseStage';

export default function HomePage() {
  return (
    <main
      id="escena-principal"
      tabIndex={-1}
      className="min-h-dvh w-screen overflow-hidden outline-none"
    >
      <ShowcaseStage />
    </main>
  );
}
