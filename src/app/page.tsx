import Sidebar from '@/components/home/Sidebar';
import Topbar from '@/components/home/Topbar';
import Hero from '@/components/home/Hero';
import ToolCard from '@/components/home/ToolCard';
import LogoRow from '@/components/home/LogoRow';

export default function HomePage() {
  return (
    <div
      className="min-h-screen bg-[#f7f5ff] text-gray-900"
      style={{
        backgroundImage:
          'radial-gradient(circle at 0% 0%, rgba(255, 245, 220, 0.6), transparent 55%), radial-gradient(circle at 100% 10%, rgba(196, 181, 253, 0.6), transparent 55%)',
      }}
    >
      <div className="flex min-h-screen">
        <div className="hidden lg:block w-[280px] xl:w-[300px] border-r border-violet-100/60 bg-white/80 backdrop-blur-sm">
          <Sidebar />
        </div>
        <div className="flex-1 flex flex-col">
          <Topbar />
          <main className="flex-1 px-4 sm:px-6 lg:px-10 py-6 lg:py-10">
            <div className="max-w-5xl mx-auto">
              <Hero />
              <div className="mt-8 lg:mt-10">
                <ToolCard />
              </div>
              <div className="mt-8 lg:mt-10">
                <LogoRow />
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

