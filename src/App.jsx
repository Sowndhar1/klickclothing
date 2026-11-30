import { SiteProvider } from './context/SiteContext';
import { BagProvider } from './context/BagContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import Header from './components/Header';
import BagDialog from './components/BagDialog';
import LandingPage from './pages/LandingPage';
import RunwayPage from './pages/RunwayPage';
import CustomTeePage from './pages/CustomTeePage';
import AboutPage from './pages/AboutPage';
import AdminPage from './pages/AdminPage';

function PageView() {
  const { pathname } = useRouter();
  return (
    <div className="pg-view" key={pathname}>
      {pathname === '/looks' ? (
        <RunwayPage />
      ) : pathname === '/custom' ? (
        <CustomTeePage />
      ) : pathname === '/about' ? (
        <AboutPage />
      ) : pathname === '/admin' ? (
        <AdminPage />
      ) : (
        <LandingPage />
      )}
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <RouterProvider>
        <BagProvider>
          <Header />
          <main>
            <PageView />
          </main>
          <BagDialog />
        </BagProvider>
      </RouterProvider>
    </SiteProvider>
  );
}
