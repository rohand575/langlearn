import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { RightRail } from './RightRail';

export function AppLayout() {
  return (
    <div className="flex h-full w-full overflow-hidden bg-bg text-ink">
      <Sidebar />
      <main className="flex-1 overflow-y-auto scroll-area">
        <div className="mx-auto w-full max-w-3xl px-8 py-8">
          <Outlet />
        </div>
      </main>
      <RightRail />
    </div>
  );
}
